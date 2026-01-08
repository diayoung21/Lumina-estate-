import { GoogleGenAI, Type } from "@google/genai";
import { SearchFilters } from '../types';

// Initialize safely
let ai: GoogleGenAI | null = null;
const apiKey = process.env.API_KEY;

if (apiKey) {
  try {
    ai = new GoogleGenAI({ apiKey });
  } catch (error) {
    console.error("Failed to initialize Gemini Client:", error);
  }
} else {
  console.warn("Gemini API Key is missing. AI features will be disabled.");
}

const SYSTEM_INSTRUCTION = `
You are a high-end real estate concierge named "Lumina AI". 
Your goal is to help users find their dream property by parsing their natural language requests into structured search filters.
The available data fields for filtering are:
- listingType: 'buy' or 'rent'
- propertyType: array of 'apartment', 'house', 'loft', 'penthouse'
- minPrice: number
- maxPrice: number
- bedrooms: number
- query: string (for location or generic keywords)
- sortBy: 'price_asc', 'price_desc', 'newest', 'rating'

When a user describes what they want, return a JSON object that best matches their criteria. 
If they don't specify a field, leave it null or generic. 
Also provide a short "reasoning" string explaining why you chose these filters or giving a helpful tip.
`;

export const getSmartFilters = async (userPrompt: string): Promise<{ filters: Partial<SearchFilters>, reasoning: string }> => {
  if (!ai) {
    return {
      filters: { query: userPrompt },
      reasoning: "I'm currently offline (API Key missing), but I've applied a basic search for you."
    };
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            filters: {
              type: Type.OBJECT,
              properties: {
                listingType: { type: Type.STRING, enum: ['buy', 'rent', 'all'] },
                propertyType: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING, enum: ['apartment', 'house', 'loft', 'penthouse'] }
                },
                minPrice: { type: Type.NUMBER, nullable: true },
                maxPrice: { type: Type.NUMBER, nullable: true },
                bedrooms: { type: Type.NUMBER, nullable: true },
                query: { type: Type.STRING },
                sortBy: { type: Type.STRING, enum: ['price_asc', 'price_desc', 'newest', 'rating'] }
              },
              required: ['listingType', 'query']
            },
            reasoning: { type: Type.STRING }
          },
          required: ['filters', 'reasoning']
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");

    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini API Error:", error);
    return {
      filters: { query: userPrompt, listingType: 'all' },
      reasoning: "I had a bit of trouble connecting to my brain, but I've searched for exactly what you typed!"
    };
  }
};
