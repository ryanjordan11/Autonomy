
import { GoogleGenAI, Type } from "@google/genai";
import { BrandTruthLayer, Winner, StrategicObjective, PostType, ImageSize, ContentTheme, PostTone } from "../types";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

const safeJsonParse = (text: string | undefined) => {
  if (!text) throw new Error("Empty AI response");
  let cleaned = text.trim();
  if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```(?:json)?/, "").replace(/```$/, "").trim();
  }
  return JSON.parse(cleaned);
};

export const extractBrandIdentity = async (samplePosts: string[]): Promise<BrandTruthLayer> => {
  const ai = getAI();
  const sample = samplePosts.slice(0, 15).join("\n---\n");
  
  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: `Act as a Deep Brand Analyst. Analyze these top-performing Facebook posts (from 'title' column) and extract the "Brand Truth Layer". 
    Determine the specific voice architecture, tone, and viral triggers used.
    
    DATA:
    ${sample}
    
    Return JSON:
    {
      "tone": "...", "style": "...", "voice": "...", "brandIdentity": "...",
      "dos": ["specific engagement tip 1", "vocabulary tip 2"],
      "donts": ["tonal mistake to avoid 1", "formatting error 2"]
    }`,
    config: { responseMimeType: "application/json" }
  });

  return safeJsonParse(response.text);
};

export const generateViralPosts = async (
  objective: StrategicObjective, 
  truthLayer: BrandTruthLayer, 
  winningInspiration: string[],
  count: number = 2
) => {
  const ai = getAI();
  const inspiration = winningInspiration.join("\n---\n");
  
  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: `Act as a Viral Content Architect for Facebook. 
    Objective: ${objective}.
    Brand DNA: ${truthLayer.brandIdentity}.
    Voice: ${truthLayer.voice}.
    
    INSPIRATION FROM HIGHEST DISTRIBUTION POSTS:
    ${inspiration}
    
    Generate ${count} new posts that emulate the specific "High Distribution DNA" of the inspiration. 
    Focus on creating high impressions and monetization potential.
    Include one 'ColoredBackground' post (short, high-impact).
    
    Return JSON array:
    [{ "type": "Standard" | "ColoredBackground" | "InsightCard", "hook": "...", "body": "...", "callToAction": "...", "bgColor": "css-gradient" }]`,
    config: { responseMimeType: "application/json" }
  });

  return safeJsonParse(response.text);
};

export const generateDayMediaPrompt = async (post: string, style: string) => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Create a photorealistic image prompt for a viral Facebook post: "${post}". Style: ${style}. Just the prompt text.`,
  });
  return response.text || "Professional branding photography, cinematic lighting";
};

export const generateHighQualityImage = async (prompt: string, style: string) => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [{ text: `High-fidelity commercial photography. ${prompt}. Style: ${style}. 8k, ultra-realistic.` }],
    },
    config: { imageConfig: { aspectRatio: "1:1" } }
  });

  const part = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
  return part?.inlineData ? `data:image/png;base64,${part.inlineData.data}` : null;
};

export const refinePostText = async (text: string, instruction: string) => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Optimize this Facebook post for higher reach. Instruction: ${instruction}. Current text: "${text}"`,
  });
  return response.text || text;
};
