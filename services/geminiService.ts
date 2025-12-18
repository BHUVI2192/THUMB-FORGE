import { GoogleGenAI } from "@google/genai";
import { MODEL_NAME, PROMPT_SYSTEM_INSTRUCTION } from "../constants";
import { ThumbnailFormData, GeneratedThumbnail, GenerationMode } from "../types";

// Interface for AI Studio Window extension
// We define this independently to avoid conflicts with global Window interface extensions
interface AIStudioWindow {
  aistudio?: {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }
}

// Helper to convert File to Base64
const fileToPart = async (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        // Remove the Data URL prefix (e.g., "data:image/jpeg;base64,")
        const base64Data = reader.result.split(',')[1];
        resolve(base64Data);
      } else {
        reject(new Error("Failed to read file"));
      }
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

const getClient = async (): Promise<GoogleGenAI> => {
  // Check for paid key selection (required for Gemini 3 Pro Image)
  const win = window as unknown as AIStudioWindow;
  if (win.aistudio && win.aistudio.hasSelectedApiKey) {
    const hasKey = await win.aistudio.hasSelectedApiKey();
    if (!hasKey) {
      await win.aistudio.openSelectKey();
    }
  }
  // Create new instance to ensure latest key is used
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

const constructPrompt = (data: ThumbnailFormData, mode: GenerationMode, variationIndex: number): string => {
  const base = `
    Task: Design a YouTube Thumbnail (16:9).
    Video Title: "${data.title}"
    Core Concept: ${data.description}
    Vibe/Style: ${data.vibe}
    ${data.colors ? `Color Palette: ${data.colors}` : ''}
  `;

  let specifics = "";
  
  if (mode === GenerationMode.TEXT_ONLY) {
    specifics = `
      Target Audience: ${data.targetAudience || 'General'}
      Key Emotion: ${data.emotion || 'Excited'}
      Visual Instruction: Create a compelling scene that evokes ${data.emotion}. 
      Ensure the text overlay is punchy and legible.
    `;
  } else {
    specifics = `
      Visual Instruction: Use the provided reference image as the main subject/character. 
      Integrate them seamlessly into a background that matches the '${data.vibe}' style.
      Do not distort the face if a person is present.
    `;
  }

  // To ensure variations are distinct
  const variationInstruction = [
    "Focus on a close-up, intense expression with bold text overlay.",
    "Focus on a wider action shot with high contrast colors and minimal text.",
    "Focus on a clean, symmetrical composition with bright lighting."
  ][variationIndex % 3];

  return `${base}\n${specifics}\n\nDesign Direction: ${variationInstruction}\nMake it pop!`;
};

export const generateThumbnails = async (
  data: ThumbnailFormData, 
  mode: GenerationMode
): Promise<GeneratedThumbnail[]> => {
  const ai = await getClient();
  
  // We want 3 variations. Since generateContent typically returns 1 image,
  // we will fire 3 parallel requests with slightly different instructions/seeds logic via prompt engineering.
  const variationIndices = [0, 1, 2];
  
  const promises = variationIndices.map(async (idx) => {
    const prompt = constructPrompt(data, mode, idx);
    const parts: any[] = [{ text: prompt }];

    // Add image if in Image Mode
    if (mode === GenerationMode.IMAGE_CONCEPT && data.uploadedImage) {
      const base64Data = await fileToPart(data.uploadedImage);
      parts.push({
        inlineData: {
          mimeType: data.uploadedImage.type,
          data: base64Data
        }
      });
    }

    try {
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: { parts },
        config: {
          systemInstruction: PROMPT_SYSTEM_INSTRUCTION,
          imageConfig: {
            aspectRatio: "16:9",
            imageSize: "2K" // Leveraging Pro model capabilities
          }
        }
      });

      // Parse response for image
      // For Gemini 3 Pro Image, it returns parts with inlineData usually
      let imageUrl = "";
      if (response.candidates?.[0]?.content?.parts) {
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData && part.inlineData.data) {
             imageUrl = `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
             break;
          }
        }
      }

      if (!imageUrl) {
        throw new Error("No image data found in response");
      }

      return {
        id: crypto.randomUUID(),
        imageUrl,
        promptUsed: prompt
      } as GeneratedThumbnail;

    } catch (err: any) {
      console.error(`Error generating variation ${idx}:`, err);
      
      // If the error is due to missing project entity (key selection issue), rethrow to be handled globally
      if (err.message && err.message.includes("Requested entity was not found")) {
        throw err;
      }

      // Return null and filter out later to handle partial failures gracefully
      return null;
    }
  });

  try {
    const results = await Promise.all(promises);
    return results.filter((r): r is GeneratedThumbnail => r !== null);
  } catch (error: any) {
    // Check if the error is "Requested entity was not found" and trigger key selection
    if (error.message && error.message.includes("Requested entity was not found")) {
       const win = window as unknown as AIStudioWindow;
       if (win.aistudio && win.aistudio.openSelectKey) {
         await win.aistudio.openSelectKey();
       }
    }
    throw error;
  }
};

export const upscaleThumbnail = async (imageDataUrl: string): Promise<string> => {
  const ai = await getClient();
  
  // Extract base64 and mime type
  const mimeType = imageDataUrl.substring(imageDataUrl.indexOf(':') + 1, imageDataUrl.indexOf(';'));
  const base64Data = imageDataUrl.split(',')[1];

  const parts = [
    {
      inlineData: {
        mimeType,
        data: base64Data
      }
    },
    {
      text: "Upscale this YouTube thumbnail to 4K resolution. Significantly enhance sharpness, text readability, and lighting details while strictly preserving the original composition, text content, and subject likeness. Do not change the design elements."
    }
  ];

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: { parts },
      config: {
        systemInstruction: PROMPT_SYSTEM_INSTRUCTION,
        imageConfig: {
          aspectRatio: "16:9",
          imageSize: "4K" // Requesting 4K upscale
        }
      }
    });

    let imageUrl = "";
    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData && part.inlineData.data) {
           imageUrl = `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
           break;
        }
      }
    }

    if (!imageUrl) {
      throw new Error("Failed to generate upscaled image");
    }

    return imageUrl;

  } catch (err: any) {
    console.error("Upscaling error:", err);
    if (err.message && err.message.includes("Requested entity was not found")) {
      const win = window as unknown as AIStudioWindow;
      if (win.aistudio && win.aistudio.openSelectKey) {
        await win.aistudio.openSelectKey();
      }
    }
    throw err;
  }
};
