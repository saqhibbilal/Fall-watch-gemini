import { GoogleGenAI, Type } from "@google/genai";

export interface FallAnalysis {
  fallDetected: boolean;
  confidence: number;
  explanation: string;
}

async function delay(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export async function analyzeVideoForFall(videoBase64: string, mimeType: string, retries = 2): Promise<FallAnalysis> {
  const apiKey = process.env.GEMINI_API_KEY || "";
  const ai = new GoogleGenAI({ apiKey });
  const model = "gemini-3-flash-preview";
  
  const prompt = `Analyze this video to determine if a person has accidentally fallen down. 
  Provide your response in JSON format with the following fields:
  - fallDetected: boolean
  - confidence: number (0-100)
  - explanation: a short, clear explanation of what you observed.`;

  for (let i = 0; i <= retries; i++) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: [
          {
            parts: [
              { text: prompt },
              {
                inlineData: {
                  mimeType,
                  data: videoBase64,
                },
              },
            ],
          },
        ],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              fallDetected: { type: Type.BOOLEAN },
              confidence: { type: Type.NUMBER },
              explanation: { type: Type.STRING },
            },
            required: ["fallDetected", "confidence", "explanation"],
          },
        },
      });

      const text = response.text;
      if (!text) throw new Error("No response from Gemini");
      
      return JSON.parse(text) as FallAnalysis;
    } catch (error: any) {
      console.error(`Attempt ${i + 1} failed:`, error);
      
      // If it's the last retry, throw the error
      if (i === retries) {
        if (error?.message?.includes("xhr error") || error?.message?.includes("Rpc failed")) {
          throw new Error("Network connection issue. Please check your internet or try a shorter video.");
        }
        throw error;
      }
      
      // Exponential backoff
      await delay(Math.pow(2, i) * 1000);
    }
  }
  
  throw new Error("Analysis failed after multiple attempts.");
}
