
import { GoogleGenAI, Type } from "@google/genai";
import { EditorType, Scenario, Language } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// === HELPER FUNCTIONS ===

const fileToBase64 = async (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      const base64Data = result.split(',')[1];
      resolve(base64Data);
    };
    reader.onerror = (error) => reject(error);
  });
};

// === MAIN SERVICES ===

export const generateTranscript = async (file: File): Promise<string> => {
  const model = "gemini-2.5-flash";
  const mimeType = file.type || "video/mp4";
  
  try {
    // Simple Base64 strategy for small files (Limit 50MB handled in UI)
    const base64Data = await fileToBase64(file);
    const contentPart = { 
      inlineData: { 
        mimeType: mimeType, 
        data: base64Data 
      } 
    };

    const prompt = `Listen to this audio/video and create a detailed transcription.
    
    REQUIREMENTS:
    1. Format: Add timecodes [MM:SS] before every speaker change or semantic block.
    2. Language: Write in the original language spoken in the audio.
    3. Accuracy: Transcribe verbatim.
    
    If no speech is detected, write "No speech detected".`;

    const response = await ai.models.generateContent({
      model,
      contents: {
        parts: [
          contentPart,
          { text: prompt }
        ]
      }
    });

    return response.text || "Failed to create transcript.";
  } catch (error) {
    console.error("Transcription error:", error);
    throw new Error("Error processing file. Ensure file is within limits and is a supported media format.");
  }
};

export const generateScenario = async (
  transcript: string,
  editorType: EditorType,
  targetDuration: string,
  language: Language
): Promise<Scenario> => {
  const model = "gemini-2.5-flash";
  
  let styleDescription = "";
  if (editorType === EditorType.DOCUMENTARY) {
    styleDescription = "Documentary (Facts, logic, remove fluff)";
  } else if (editorType === EditorType.ARTISTIC) {
    styleDescription = "Artistic (Emotions, rhythm, B-roll, atmosphere)";
  } else if (editorType === EditorType.ADVERTISING) {
    styleDescription = "Advertising (High dynamic, clip edit, sales structure, call to action, fast cuts)";
  }

  // Map language code to full English name for the prompt
  const langMap: Record<Language, string> = {
    en: "English",
    ru: "Russian",
    uk: "Ukrainian",
    fr: "French",
    de: "German",
    es: "Spanish",
    it: "Italian",
    pt: "Portuguese"
  };

  const targetLangName = langMap[language];

  const systemInstruction = `You are a professional video editor. Analyze the transcript and create an edit decision list (scenario) based on user constraints.
  
  Target Duration: ${targetDuration}
  Style: ${styleDescription}
  
  LANGUAGE REQUIREMENTS:
  App Interface Language: ${targetLangName}
  1. Fields 'summary', 'reason', and 'enhancements' MUST be in ${targetLangName}.
  2. Field 'text' (the quote) MUST remain in the ORIGINAL audio language (as in the transcript).
  
  FOR ADVERTISING STYLE:
  - Select only the most punchy, impactful phrases.
  - Avoid long intros.
  - Suggest dynamic music and graphics in 'enhancements'.

  Output MUST be valid JSON. Calculate fragment durations accurately.
  `;

  const safeTranscript = transcript.length > 100000 ? transcript.substring(0, 100000) + "... [truncated]" : transcript;

  const prompt = `Analyze this transcript and create a scenario of length ${targetDuration} in style ${editorType}.
  
  TRANSCRIPT:
  ${safeTranscript}
  `;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      systemInstruction: systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          originalDuration: { type: Type.STRING, description: "Estimated original duration based on last timestamp" },
          targetDuration: { type: Type.STRING },
          editorType: { type: Type.STRING, enum: [EditorType.DOCUMENTARY, EditorType.ARTISTIC, EditorType.ADVERTISING] },
          summary: { type: Type.STRING },
          fragments: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.INTEGER },
                startTime: { type: Type.STRING, description: "Format MM:SS" },
                endTime: { type: Type.STRING, description: "Format MM:SS" },
                duration: { type: Type.STRING, description: "Format MM:SS" },
                text: { type: Type.STRING },
                reason: { type: Type.STRING },
                type: { type: Type.STRING, enum: ["speech", "b-roll", "music"] }
              },
              required: ["id", "startTime", "endTime", "duration", "text", "reason"]
            }
          },
          enhancements: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                type: { type: Type.STRING, enum: ["b-roll", "music", "graphics"] },
                position: { type: Type.STRING },
                description: { type: Type.STRING },
                keywords: { type: Type.ARRAY, items: { type: Type.STRING } }
              }
            }
          }
        },
        required: ["fragments", "summary", "originalDuration"]
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("No response from AI");

  try {
    const data = JSON.parse(text);
    return { ...data, editorType, targetDuration, language } as Scenario;
  } catch (e) {
    console.error("JSON Parse Error", e);
    throw new Error("Error parsing data");
  }
};
