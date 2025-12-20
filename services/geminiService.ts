
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { FoodAnalysisResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

const FOOD_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    foodName: { type: Type.STRING, description: "Common name of the food item identified." },
    confidence: { type: Type.NUMBER, description: "Confidence score between 0 and 1." },
    description: { type: Type.STRING, description: "Brief culinary description of the dish." },
    nutritionalInfo: {
      type: Type.OBJECT,
      properties: {
        calories: { type: Type.NUMBER, description: "Estimated total calories for the portion shown." },
        protein: { type: Type.STRING, description: "Grams of protein (e.g., '15g')." },
        carbs: { type: Type.STRING, description: "Grams of carbohydrates (e.g., '30g')." },
        fats: { type: Type.STRING, description: "Grams of fat (e.g., '10g')." }
      },
      required: ["calories", "protein", "carbs", "fats"]
    },
    healthScore: { type: Type.NUMBER, description: "Health score from 1-10 based on nutritional quality." },
    tips: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Health tips or dietary advice related to this food."
    }
  },
  required: ["foodName", "confidence", "description", "nutritionalInfo", "healthScore", "tips"]
};

export async function analyzeFoodImage(base64Image: string): Promise<FoodAnalysisResult> {
  const model = 'gemini-3-flash-preview';
  
  const imagePart = {
    inlineData: {
      mimeType: 'image/jpeg',
      data: base64Image.split(',')[1] // Extract just the base64 part
    }
  };

  const prompt = "Identify the food items in this image. Provide nutritional estimates for the standard portion sizes visible. Focus on accuracy for calorie counting and health advice.";

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: model,
      contents: { parts: [imagePart, { text: prompt }] },
      config: {
        responseMimeType: "application/json",
        responseSchema: FOOD_SCHEMA,
      }
    });

    const result = JSON.parse(response.text || '{}');
    
    return {
      ...result,
      id: crypto.randomUUID(),
      imageUrl: base64Image,
      timestamp: Date.now()
    };
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw new Error("Failed to analyze image. Please try again.");
  }
}
