
import { Lyric } from '../types';

const STORAGE_KEY = 'flowpad_lyrics';

export const storageService = {
  getLyrics: (): Lyric[] => {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  },

  saveLyric: (lyric: Lyric): void => {
    const lyrics = storageService.getLyrics();
    const index = lyrics.findIndex(l => l.id === lyric.id);
    
    if (index >= 0) {
      lyrics[index] = { ...lyric, updatedAt: Date.now() };
    } else {
      lyrics.push({ ...lyric, updatedAt: Date.now() });
    }
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lyrics));
  },

  getLyricById: (id: string): Lyric | undefined => {
    return storageService.getLyrics().find(l => l.id === id);
  },

  deleteLyric: (id: string): void => {
    const lyrics = storageService.getLyrics().filter(l => l.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lyrics));
  }
};
