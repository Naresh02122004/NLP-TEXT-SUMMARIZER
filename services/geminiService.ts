
import { GoogleGenAI, Type } from "@google/genai";
import { SummaryOptions, SummaryResult } from "../types";

export const summarizeText = async (
  text: string,
  options: SummaryOptions
): Promise<SummaryResult> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const prompt = `
    Summarize the following text. 
    Requested Length: ${options.length}
    Requested Format: ${options.format}
    Tone: ${options.tone}

    Source Text:
    """
    ${text}
    """
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: {
            type: Type.STRING,
            description: "The summarized text according to the length and format requested.",
          },
          keyPoints: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "A list of the 3-5 most important points or takeaways.",
          },
          sentiment: {
            type: Type.STRING,
            description: "A brief description of the overall sentiment (e.g., Positive, Neutral, Critical).",
          }
        },
        required: ["summary", "keyPoints", "sentiment"],
      },
    },
  });

  const rawJson = response.text;
  const data = JSON.parse(rawJson);

  return {
    id: crypto.randomUUID(),
    originalText: text,
    summary: data.summary,
    keyPoints: data.keyPoints,
    sentiment: data.sentiment,
    timestamp: Date.now(),
    wordCountOriginal: text.split(/\s+/).filter(Boolean).length,
    wordCountSummary: data.summary.split(/\s+/).filter(Boolean).length,
  };
};
