
export type AppView = 'home' | 'lyrics' | 'dictionary' | 'presets' | 'about' | 'instrumentals';

export interface Lyric {
  id: string;
  title: string;
  content: string;
  updatedAt: number;
}

export interface Suggestion {
  type: 'rhyme' | 'wordplay' | 'punchline' | 'flow';
  content: string;
}

export interface RhymeResult {
  direct: string[];
  phonetic: string[];
  multis: string[];
  wordplay: string[];
}

export interface InstrumentalParams {
  genre: string;
  bpm: number;
  mood: string;
}

export interface InstrumentalResult {
  chords: string[];
  melodyDescription: string;
  energy: string;
}

export interface PresetChain {
  name: string;
  description: string;
  effects: string[];
  tips?: string[];
}

export interface VoiceAnalysis {
  tone: 'grave' | 'médio' | 'agudo';
  intensity: string;
  issues: string[];
  suggestedPreset: PresetChain;
  recordingTips: string[];
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}
