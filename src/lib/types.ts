export type ThemePref = 'system' | 'light' | 'dark';
export type Lang = 'en' | 'hi' | 'gu' | 'mr';
export type TextSize = 'small' | 'medium' | 'large';

export interface Mantra {
  id: string;
  name: string;
  /** Optional full mantra / shloka / stotra text shown while chanting. */
  text: string;
  /** Goal for the current round. null = unlimited. */
  target: number | null;
  /** Beads per mala (usually 108). */
  malaSize: number;
  color: string;
  /** Current round count (can be reset). */
  count: number;
  /** Lifetime count, never reset by "Reset round". */
  total: number;
  /** Chants per day, keyed by local date YYYY-MM-DD. */
  history: Record<string, number>;
  createdAt: number;
  /** Last time this jaap was counted (ms). */
  lastUsed?: number;
}

export type SortMode = 'manual' | 'recent' | 'name' | 'count';

export interface Reminder {
  enabled: boolean;
  hour: number;
  minute: number;
}

export interface Settings {
  theme: ThemePref;
  language: Lang;
  haptics: boolean;
  keepAwake: boolean;
  showText: boolean;
  textSize: TextSize;
  bell: boolean;
  tapSound: boolean;
  volumeButtons: boolean;
  shake: boolean;
  sort: SortMode;
  reminder: Reminder;
}

export interface AppData {
  mantras: Mantra[];
  settings: Settings;
}

export type MantraInput = Pick<Mantra, 'name' | 'text' | 'target' | 'malaSize' | 'color'> & {
  /** Starting / corrected value of the current round. */
  count?: number;
};
