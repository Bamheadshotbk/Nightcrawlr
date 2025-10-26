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
  } catch (error) {
    console.error('OpenAI interpretation error:', error);
    throw new Error('Failed to interpret route description');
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
  } catch (error) {
    console.error('OpenAI quest generation error:', error);
    throw new Error('Failed to generate quest story');
  }
}

export async function generateRouteWithAI(
  description: string,
  location: { lat: number; lng: number },
  mode: string,
  bpm?: number
) {
  // This would integrate with a routing service in production
  // For MVP, we'll create a mock route based on AI interpretation
  
  const interpretation = await interpretRouteDescription(description, location);
  
  // Mock route generation based on interpretation
  const mockRoute = {
    type: 'FeatureCollection',
    features: [{
      type: 'Feature',
      geometry: {
        type: 'LineString',
        coordinates: [
          [location.lng, location.lat],
          [location.lng + 0.01, location.lat + 0.01],
          [location.lng + 0.02, location.lat - 0.01],
          [location.lng, location.lat], // Loop back
        ],
      },
      properties: {
        name: 'AI Generated Route',
      },
    }],
  };

  return {
    interpretation: interpretation.interpretation,
    routeData: mockRoute,
    distance: 5000, // meters (mock)
  };
}
