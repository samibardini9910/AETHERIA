export type StoryGenre = 'Fantasy' | 'Sci-Fi' | 'Horror' | 'Romance' | 'Mystery' | 'Cyberpunk' | 'Eldritch';
export type StoryTone = 'Dark' | 'Poetic' | 'Epic' | 'Emotional' | 'Suspenseful' | 'Whimsical';
export type StoryLength = 'Short' | 'Medium' | 'Long';

export interface StoryParams {
  prompt: string;
  genre: StoryGenre;
  tone: StoryTone;
  length: StoryLength;
}

export interface Story {
  id: string;
  title: string;
  content: string;
  createdAt: number;
  params: StoryParams;
}

export interface Settings {
  provider: 'gemini' | 'openai' | 'anthropic'; // focusing on Gemini implementation
  model: string;
  accentColor: string;
  typingSpeed: number; // ms per char
  soundEnabled: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  provider: 'gemini',
  model: 'gemini-3-flash-preview',
  accentColor: '#8b5cf6', // Violet-500
  typingSpeed: 30,
  soundEnabled: false,
};

export const ACCENT_COLORS = [
  { name: 'Void Violet', value: '#8b5cf6' },
  { name: 'Cyber Blue', value: '#3b82f6' },
  { name: 'Crimson Blood', value: '#ef4444' },
  { name: 'Toxic Green', value: '#22c55e' },
  { name: 'Golden Era', value: '#eab308' },
  { name: 'Spectral White', value: '#f3f4f6' },
];