// Using OpenAI integration blueprint
import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function interpretRouteDescription(description: string, location: { lat: number; lng: number }) {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: `You are a scenic route interpreter. Analyze the user's description and provide route preferences. Respond with JSON in this format:
{
  "interpretation": "A clear interpretation of what the user wants",
  "roadTypes": ["backroads", "coastal", "mountain", "urban", "highway"],
  "sceneryPreferences": ["ocean views", "forests", "city lights", "mountain vistas"],
  "characteristics": ["winding", "straight", "hilly", "flat", "secluded", "popular"]
}`,
        },
        {
          role: "user",
          content: `User is at coordinates ${location.lat}, ${location.lng}. They describe their ideal drive as: "${description}"`,
        },
      ],
      response_format: { type: "json_object" },
      max_completion_tokens: 500,
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    return result;
  } catch (error: any) {
    console.error('OpenAI interpretation error:', error?.message || error);
    
    // Fallback interpretation based on keywords in description
    const lowercaseDesc = description.toLowerCase();
    return {
      interpretation: `Scenic ${description}`,
      roadTypes: lowercaseDesc.includes('highway') ? ['highway'] : ['backroads', 'scenic'],
      sceneryPreferences: [
        lowercaseDesc.includes('ocean') || lowercaseDesc.includes('coastal') ? 'ocean views' : null,
        lowercaseDesc.includes('mountain') ? 'mountain vistas' : null,
        lowercaseDesc.includes('forest') ? 'forests' : null,
      ].filter(Boolean),
      characteristics: ['winding', 'scenic'],
    };
  }
}

export async function generateQuestStory(location: { lat: number; lng: number; address?: string }, duration: number) {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: `You are a storyteller who creates immersive narratives based on real local history, legends, and landmarks. Create a compelling quest-style story for a late night drive. Include authentic local lore, historical facts, and urban legends from the area. The story should present choices at key points.

Respond with JSON in this format:
{
  "title": "Quest title",
  "chapter": "Chapter 1 - The Beginning",
  "narrative": "The main story text (2-3 paragraphs)",
  "localLore": "A specific piece of local history or legend",
  "choices": [
    {"direction": "Turn left", "consequence": "What happens if they choose this"},
    {"direction": "Turn right", "consequence": "What happens if they choose this"}
  ]
}`,
        },
        {
          role: "user",
          content: `Create a ${duration}-minute quest story starting from ${location.address || `coordinates ${location.lat}, ${location.lng}`}. Research real local history, legends, and landmarks from this area to make it authentic and immersive.`,
        },
      ],
      response_format: { type: "json_object" },
      max_completion_tokens: 1500,
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    return JSON.stringify(result); // Return as string for storage
  } catch (error: any) {
    console.error('OpenAI quest generation error:', error?.message || error);
    
    // Fallback quest story
    const fallbackStory = {
      title: "The Midnight Explorer",
      chapter: "Chapter 1 - The Journey Begins",
      narrative: `As the city lights fade behind you, the road ahead beckons with mystery and possibility. The night air is cool and crisp, carrying whispers of stories untold. Your ${duration}-minute journey starts here, where ordinary streets transform into paths of adventure under the cover of darkness.`,
      localLore: "Local legends speak of travelers who found unexpected wonders on late night drives, discovering hidden gems that only reveal themselves to those willing to explore.",
      choices: [
        {direction: "Continue straight", consequence: "Follow the main route through scenic overlooks"},
        {direction: "Take the scenic detour", consequence: "Discover hidden paths and unexpected views"}
      ]
    };
    
    return JSON.stringify(fallbackStory);
  }
}

export async function generateRouteWithAI(
  description: string,
  startLocation: { lat: number; lng: number },
  mode: string,
  bpm?: number,
  endLocation?: { lat: number; lng: number },
  duration: number = 60, // default to 60 minutes
  roadPreference: string = 'balanced' // 'highways', 'balanced', 'backroads'
) {
  const interpretation = await interpretRouteDescription(description, startLocation);
  
  // Use Mapbox Directions API to generate real driving routes
  const accessToken = process.env.VITE_MAPBOX_TOKEN || '';
  
  // Build exclude parameter based on road preference
  // Note: Mapbox routing defaults to fastest routes (highways preferred when faster)
  let excludeParam = '';
  let radiusMultiplier = 1.0; // For backroads, we'll use a larger radius to get out of city
  
  if (roadPreference === 'backroads') {
    // Exclude motorways (highways) AND trunk roads (major arterial roads)
    // This forces the route onto smaller, more scenic roads
    excludeParam = '&exclude=motorway,trunk';
    radiusMultiplier = 1.3; // Larger radius to quickly escape urban areas
  }
  // 'balanced' and other preferences use default Mapbox routing (fastest route)
  
  let coordinates: number[][] = [];
  let distance = 0;
  let durationSeconds = 0;
  let steps: any[] = [];
  
  try {
    if (endLocation) {
      // Point-to-point route: just go from start to end
      // Include steps for turn-by-turn navigation and banner_instructions for better UI
      const url = `https://api.mapbox.com/directions/v5/mapbox/driving/${startLocation.lng},${startLocation.lat};${endLocation.lng},${endLocation.lat}?geometries=geojson&overview=full&steps=true&banner_instructions=true&voice_instructions=true${excludeParam}&access_token=${accessToken}`;
      
      const response = await fetch(url);
      const data = await response.json();
      
      if (data.routes && data.routes.length > 0) {
        coordinates = data.routes[0].geometry.coordinates;
        distance = data.routes[0].distance; // in meters
        durationSeconds = data.routes[0].duration; // in seconds
        // Extract steps from all legs
        steps = data.routes[0].legs.flatMap((leg: any) => leg.steps || []);
      }
    } else {
      // Loop route: Create a proper circular loop with multiple waypoints
      // to avoid doubling back on the same roads
      const avgSpeedKmh = 96.56; // 60 mph in km/h
      const targetTotalDistanceMeters = (avgSpeedKmh * 1000 * duration) / 60;
      const targetDistanceKm = targetTotalDistanceMeters / 1000;
      
      // Calculate radius for a roughly circular route
      // Circumference = 2πr, so r = circumference / 2π
      const baseRadiusKm = targetDistanceKm / (2 * Math.PI);
      const radiusKm = baseRadiusKm * radiusMultiplier; // Apply backroads multiplier if needed
      
      let bestRoute: any = null;
      let bestDistance = 0;
      
      // Pick a random starting angle
      const startAngle = Math.random() * 2 * Math.PI;
      const kmPerDegree = 111;
      
      // For backroads mode, use larger multipliers to favor longer routes on scenic roads
      // For balanced mode, use tighter multipliers for efficient routing
      const multipliers = roadPreference === 'backroads' 
        ? [1.0, 1.2, 1.4, 1.6, 1.8] 
        : [0.8, 1.0, 1.2, 1.4, 1.6];
      
      for (let attempt = 0; attempt < multipliers.length; attempt++) {
        const multiplier = multipliers[attempt];
        const adjustedRadiusKm = radiusKm * multiplier;
        
        // Generate 4 waypoints around a circle to create a proper loop
        // More waypoints = better chance of avoiding the same roads
        const waypoints = [];
        const numWaypoints = 4;
        
        for (let i = 0; i < numWaypoints; i++) {
          const angle = startAngle + (i * 2 * Math.PI / numWaypoints);
          const latOffset = (adjustedRadiusKm / kmPerDegree) * Math.cos(angle);
          const lngOffset = (adjustedRadiusKm / (kmPerDegree * Math.cos(startLocation.lat * Math.PI / 180))) * Math.sin(angle);
          
          waypoints.push({
            lat: startLocation.lat + latOffset,
            lng: startLocation.lng + lngOffset,
          });
        }
        
        // Build URL with all waypoints: start -> wp1 -> wp2 -> wp3 -> wp4 -> start
        const coordinates_str = [
          `${startLocation.lng},${startLocation.lat}`,
          ...waypoints.map(wp => `${wp.lng},${wp.lat}`),
          `${startLocation.lng},${startLocation.lat}`
        ].join(';');
        
        const url = `https://api.mapbox.com/directions/v5/mapbox/driving/${coordinates_str}?geometries=geojson&overview=full&steps=true&banner_instructions=true&voice_instructions=true${excludeParam}&access_token=${accessToken}`;
        
        const response = await fetch(url);
        const data = await response.json();
        
        if (data.routes && data.routes.length > 0) {
          const routeDistance = data.routes[0].distance;
          
          if (!bestRoute || Math.abs(routeDistance - targetTotalDistanceMeters) < Math.abs(bestDistance - targetTotalDistanceMeters)) {
            bestRoute = data.routes[0];
            bestDistance = routeDistance;
          }
          
          const tolerance = 0.15; // Slightly more tolerant for loop routes
          if (routeDistance >= targetTotalDistanceMeters * (1 - tolerance) && 
              routeDistance <= targetTotalDistanceMeters * (1 + tolerance)) {
            coordinates = bestRoute.geometry.coordinates;
            distance = bestDistance;
            durationSeconds = bestRoute.duration;
            steps = bestRoute.legs.flatMap((leg: any) => leg.steps || []);
            break;
          }
        }
      }
      
      // Use the best route we found
      if (bestRoute) {
        coordinates = bestRoute.geometry.coordinates;
        distance = bestDistance;
        durationSeconds = bestRoute.duration;
        steps = bestRoute.legs.flatMap((leg: any) => leg.steps || []);
      }
    }
    
    // If we got valid coordinates, create GeoJSON
    if (coordinates.length > 0) {
      const routeData = {
        type: 'FeatureCollection',
        features: [{
          type: 'Feature',
          geometry: {
            type: 'LineString',
            coordinates,
          },
          properties: {
            name: 'AI Generated Route',
            mode,
          },
        }],
      };

      return {
        interpretation: interpretation.interpretation,
        routeData,
        distance: Math.round(distance),
        duration: Math.round(durationSeconds), // Mapbox's estimated duration in seconds
        steps, // Turn-by-turn navigation steps
      };
    }
  } catch (error: any) {
    console.error('Mapbox Directions API error:', error?.message || error);
  }
  
  // Fallback to simple route if API fails
  const fallbackCoords = endLocation ? [
    [startLocation.lng, startLocation.lat],
    [endLocation.lng, endLocation.lat],
  ] : [
    [startLocation.lng, startLocation.lat],
    [startLocation.lng + 0.01, startLocation.lat + 0.01],
    [startLocation.lng, startLocation.lat],
  ];
  
  const fallbackRoute = {
    type: 'FeatureCollection',
    features: [{
      type: 'Feature',
      geometry: {
        type: 'LineString',
        coordinates: fallbackCoords,
      },
      properties: {
        name: 'Fallback Route',
        mode,
      },
    }],
  };

  return {
    interpretation: interpretation.interpretation,
    routeData: fallbackRoute,
    distance: endLocation ? 10000 : 5000, // Mock distance in meters
    duration: endLocation ? 600 : 300, // Mock duration in seconds
    steps: [], // No navigation steps for fallback
  };
}
