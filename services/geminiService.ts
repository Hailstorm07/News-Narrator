
import { GoogleGenAI, Modality } from "@google/genai";

const API_KEY = process.env.API_KEY;
if (!API_KEY) {
  throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

interface SummaryAndAudio {
  summary: string;
  audioBase64: string;
}

export async function generateVoicePreview(voiceName: string): Promise<string> {
  const ttsModel = 'gemini-2.5-flash-preview-tts';
  const previewText = 'Hello! This is a preview of my voice.';

  const ttsResponse = await ai.models.generateContent({
    model: ttsModel,
    contents: [{ parts: [{ text: `Say cheerfully: "${previewText}"` }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: voiceName },
        },
      },
    },
  });

  const audioBase64 = ttsResponse.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

  if (!audioBase64) {
    throw new Error("Failed to generate audio preview.");
  }

  return audioBase64;
}

export async function generateSummaryAndAudio(
  articleText: string,
  personalization: string,
  voiceName: string
): Promise<SummaryAndAudio> {
  // Step 1: Generate a text summary
  const summaryPrompt = `
    Summarize the following news article.
    ${personalization ? `Follow this specific instruction: "${personalization}".` : ''}
    
    Keep the summary concise and easy to understand.
    
    Article:
    ---
    ${articleText}
    ---
  `;

  const summaryModel = 'gemini-2.5-flash';
  const summaryResponse = await ai.models.generateContent({
    model: summaryModel,
    contents: [{ parts: [{ text: summaryPrompt }] }],
  });
  
  const summary = summaryResponse.text;

  if (!summary) {
    throw new Error("Failed to generate text summary.");
  }

  // Step 2: Convert the summary to speech
  const ttsModel = 'gemini-2.5-flash-preview-tts';
  const ttsResponse = await ai.models.generateContent({
    model: ttsModel,
    contents: [{ parts: [{ text: summary }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: voiceName },
        },
      },
    },
  });

  const audioBase64 = ttsResponse.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  
  if (!audioBase64) {
    throw new Error("Failed to generate audio from summary.");
  }

  return { summary, audioBase64 };
}
