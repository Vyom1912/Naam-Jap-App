import { useColorScheme } from 'react-native';
import { useStore } from './store';

export interface Palette {
  dark: boolean;
  /** Screen background. */
  bg: string;
  /** Cards / list rows. */
  card: string;
  /** Square buttons on cards (−1 / +1), inputs. */
  raised: string;
  /** Bottom sheet surface and its handle bar. */
  sheet: string;
  handle: string;
  text: string;
  muted: string;
  faint: string;
  border: string;
  /** Floating action button / accents. */
  primary: string;
  onPrimary: string;
  track: string;
  danger: string;
  /** Material-style confirmation dialog (light in both themes, like Android). */
  dialog: string;
  dialogText: string;
  dialogAccent: string;
}

const dark: Palette = {
  dark: true,
  bg: '#000000',
  card: '#1C1C1C',
  raised: '#2E2E2E',
  sheet: '#232323',
  handle: '#5A5A5A',
  text: '#ECECEC',
  muted: '#9A9A9A',
  faint: '#4A4A4A',
  border: '#2A2A2A',
  primary: '#33427A',
  onPrimary: '#DCE1FF',
  track: '#333333',
  danger: '#F44336',
  dialog: '#ECE6F0',
  dialogText: '#1D1B20',
  dialogAccent: '#6750A4',
};

const light: Palette = {
  dark: false,
  bg: '#F2F2F2',
  card: '#FFFFFF',
  raised: '#ECECEC',
  sheet: '#FFFFFF',
  handle: '#D6D6D6',
  text: '#1A1A1A',
  muted: '#6B6B6B',
  faint: '#C4C4C4',
  border: '#E4E4E4',
  primary: '#3F51B5',
  onPrimary: '#FFFFFF',
  track: '#E2E2E2',
  danger: '#E53935',
  dialog: '#ECE6F0',
  dialogText: '#1D1B20',
  dialogAccent: '#6750A4',
};

export const MANTRA_COLORS = [
  '#E8822A', // saffron
  '#C0504D', // kumkum
  '#4F7CC0', // Krishna blue
  '#4E9A69', // tulsi green
  '#8E63B8', // purple
  '#C9A227', // gold
  '#3A9E9E', // teal
];

export function useTheme(): Palette {
  const system = useColorScheme();
  const { settings } = useStore();
  const pref = settings.theme === 'system' ? system ?? 'dark' : settings.theme;
  return pref === 'dark' ? dark : light;
}
