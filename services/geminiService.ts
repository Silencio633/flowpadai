
import { GoogleGenAI, Type } from "@google/genai";
import { Suggestion, RhymeResult, PresetChain, ChatMessage, InstrumentalParams, InstrumentalResult, VoiceAnalysis } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `
You are FlowPad AI, a precise, minimalist tool for urban music artists (rappers, singers).
Persona: Silent, technical, functional. No motivational quotes. No fluff.
Focus: Rhymes (internal/multi-syllabic), wordplay, and flow continuation.
Language: Portuguese (PT-PT/PT-BR) and English.
Guidelines:
- Suggestions must be technical and immediate.
- For chat (Destravar): Be extremely brief. Suggest first, then ask a short clarifying question.
- For presets: Only use BandLab-native effects: AutoPitch, Equalizer, Compressor, De-esser, Reverb, Delay, Saturation, Limiter, Noise Gate.
- For Voice Analysis: Analyze tone, intensity, and common mobile recording issues (sibilance, noise). Suggest a BandLab chain and 2 short recording tips.
`;

export const getLyricsSuggestions = async (currentText: string): Promise<Suggestion[]> => {
  if (!currentText || currentText.length < 3) return [];
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Suggest 3 rhymes/flows for: "${currentText}"`,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            type: { type: Type.STRING, enum: ['rhyme', 'wordplay', 'punchline', 'flow'] },
            content: { type: Type.STRING },
          },
          required: ['type', 'content']
        }
      }
    }
  });
  try { return JSON.parse(response.text || '[]'); } catch { return []; }
};

export const getRhymeDictionary = async (word: string): Promise<RhymeResult> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Provide rhymes for the word: "${word}"`,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          direct: { type: Type.ARRAY, items: { type: Type.STRING } },
          phonetic: { type: Type.ARRAY, items: { type: Type.STRING } },
          multis: { type: Type.ARRAY, items: { type: Type.STRING } },
          wordplay: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ['direct', 'phonetic', 'multis', 'wordplay']
      }
    }
  });
  try { return JSON.parse(response.text || '{}'); } catch { return { direct: [], phonetic: [], multis: [], wordplay: [] }; }
};

export const getPresetChain = async (voiceType: string, style: string): Promise<PresetChain> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `BandLab preset for ${voiceType} voice in ${style} style. Use only BandLab effects.`,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          description: { type: Type.STRING },
          effects: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ['name', 'description', 'effects']
      }
    }
  });
  try { return JSON.parse(response.text || '{}'); } catch { return { name: 'Vocal Default', description: '', effects: ['Equalizer', 'Compressor'] }; }
};

export const analyzeVoice = async (audioBase64: string): Promise<VoiceAnalysis> => {
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-native-audio-preview-12-2025',
    contents: [
      {
        inlineData: {
          mimeType: 'audio/webm',
          data: audioBase64,
        },
      },
      { text: "Analyze this vocal performance for a mobile studio profile. Return a technical analysis in JSON format." }
    ],
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          tone: { type: Type.STRING, enum: ['grave', 'médio', 'agudo'] },
          intensity: { type: Type.STRING },
          issues: { type: Type.ARRAY, items: { type: Type.STRING } },
          recordingTips: { type: Type.ARRAY, items: { type: Type.STRING } },
          suggestedPreset: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              description: { type: Type.STRING },
              effects: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ['name', 'effects']
          }
        },
        required: ['tone', 'intensity', 'issues', 'recordingTips', 'suggestedPreset']
      }
    }
  });
  try { return JSON.parse(response.text || '{}'); } catch { 
    throw new Error("Falha na análise vocal.");
  }
};

export const getChatHelp = async (history: ChatMessage[]): Promise<string> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: history.map(h => `${h.role === 'user' ? 'User' : 'Assistant'}: ${h.text}`).join('\n'),
    config: {
      systemInstruction: SYSTEM_INSTRUCTION + "\nIn chat: Provide 1-2 direct bars/suggestions immediately, then ask a short follow-up question. Max 30 words total."
    }
  });
  return response.text || "Tenta mudar o rimo. Queres sugestões de rima?";
};

export const generateInstrumentalIdea = async (params: InstrumentalParams): Promise<InstrumentalResult> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Instrumental idea for ${params.genre}, ${params.bpm} BPM, ${params.mood} mood.`,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          chords: { type: Type.ARRAY, items: { type: Type.STRING } },
          melodyDescription: { type: Type.STRING },
          energy: { type: Type.STRING }
        },
        required: ['chords', 'melodyDescription', 'energy']
      }
    }
  });
  try { return JSON.parse(response.text || '{}'); } catch { return { chords: ['Am', 'F', 'C', 'G'], melodyDescription: 'Melodia atmosférica.', energy: 'Medium' }; }
};
