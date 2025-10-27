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
  endLocation?: { lat: number; lng: number }
) {
  // This would integrate with a routing service in production
  // For MVP, we'll create a mock route based on AI interpretation
  
  const interpretation = await interpretRouteDescription(description, startLocation);
  
  // Generate route based on whether we have an end location
  let coordinates;
  let distance;
  
  if (endLocation) {
    // Point-to-point route with scenic waypoints
    const latDiff = (endLocation.lat - startLocation.lat) / 3;
    const lngDiff = (endLocation.lng - startLocation.lng) / 3;
    
    coordinates = [
      [startLocation.lng, startLocation.lat],
      [startLocation.lng + lngDiff, startLocation.lat + latDiff + 0.005],
      [startLocation.lng + lngDiff * 2, startLocation.lat + latDiff * 2 - 0.005],
      [endLocation.lng, endLocation.lat],
    ];
    
    // Calculate approximate distance (rough estimate)
    const latDelta = Math.abs(endLocation.lat - startLocation.lat);
    const lngDelta = Math.abs(endLocation.lng - startLocation.lng);
    distance = Math.sqrt(latDelta * latDelta + lngDelta * lngDelta) * 111000 * 1.3; // ~1.3x for scenic routes
  } else {
    // Loop route starting and ending at the same location
    coordinates = [
      [startLocation.lng, startLocation.lat],
      [startLocation.lng + 0.01, startLocation.lat + 0.01],
      [startLocation.lng + 0.02, startLocation.lat - 0.01],
      [startLocation.lng, startLocation.lat],
    ];
    distance = 5000; // meters (mock)
  }
  
  const mockRoute = {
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
    routeData: mockRoute,
    distance: Math.round(distance),
  };
}
