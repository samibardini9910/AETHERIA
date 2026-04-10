import { GoogleGenAI } from "@google/genai";
import { StoryParams } from "../types";

// Helper to estimate token count based on "length" parameter
const getLengthInstruction = (length: 'Short' | 'Medium' | 'Long'): string => {
  switch (length) {
    case 'Short': return "around 300-500 words";
    case 'Medium': return "around 800-1200 words";
    case 'Long': return "around 1500-2000 words";
    default: return "around 500 words";
  }
};

export const generateStoryContent = async (
  params: StoryParams,
  modelName: string = 'gemini-3-flash-preview'
): Promise<{ title: string; content: string }> => {
  
  // Initialize client with process.env.API_KEY as per guidelines
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const systemPrompt = `
    You are a master storyteller with a distinct style. 
    Your prose is immersive, atmospheric, and cinematic. 
    You focus on sensory details, emotional depth, and "show, don't tell".
    
    The user wants a story with the following traits:
    - Genre: ${params.genre}
    - Tone: ${params.tone}
    - Length: ${getLengthInstruction(params.length)}
    
    FORMATTING RULES:
    1. Return the output in JSON format.
    2. The JSON object must have exactly two keys: "title" and "content".
    3. "title" is a creative title for the story.
    4. "content" is the full story text. Use markdown for formatting (bold, italics). Use double line breaks for paragraphs.
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: params.prompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json"
      }
    });

    const responseText = response.text;
    if (!responseText) {
      throw new Error("Empty response from AI");
    }

    const json = JSON.parse(responseText);
    return {
      title: json.title || "Untitled",
      content: json.content || responseText
    };

  } catch (error) {
    console.error("Gemini Generation Error:", error);
    throw error;
  }
};