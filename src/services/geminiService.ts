import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function getDailyGuidance(mood: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `The user is feeling "${mood}" today. Provide a short, compassionate, and actionable daily guidance (2-3 sentences) to help them navigate this emotion. Be supportive and empathetic.`,
      config: {
        systemInstruction: "You are a wise and empathetic life coach. Your goal is to provide brief, meaningful daily guidance based on a user's current mood.",
      }
    });
    return response.text || "Take a deep breath and be kind to yourself today.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Focus on your breathing and find one small thing to be grateful for today.";
  }
}
