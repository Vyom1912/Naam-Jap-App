import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { dayKey } from './dates';
import { readSaved, writeSaved } from './storage';
import { AppData, Mantra, MantraInput, Settings } from './types';

export const DEFAULT_SETTINGS: Settings = {
  theme: 'dark',
  language: 'en',
  haptics: true,
  keepAwake: true,
  showText: true,
  textSize: 'medium',
  bell: true,
  tapSound: false,
  volumeButtons: false,
  shake: false,
  sort: 'manual',
  reminder: { enabled: false, hour: 6, minute: 0 },
  onboarded: false,
  lastSeenVersion: '',
  lastBackupAt: 0,
  backupNudgeAt: 0,
  reviewAsked: false,
};

/** Fills in settings added in later versions so old saves and backups keep working. */
export function normalize(parsed: Partial<AppData>): AppData {
  return {
    mantras: parsed.mantras ?? [],
    settings: {
      ...DEFAULT_SETTINGS,
      // Saves from before the welcome screen existed belong to people who already use the app.
      onboarded: true,
      ...parsed.settings,
      reminder: { ...DEFAULT_SETTINGS.reminder, ...parsed.settings?.reminder },
    },
  };
}

function newId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function makeMantra(input: MantraInput): Mantra {
  const start = Math.max(0, input.count ?? 0);
  return { ...input, id: newId(), count: start, total: start, history: {}, createdAt: Date.now() };
}

/** Applies an edit; a changed count moves the lifetime total by the same amount. */
function applyEdit(m: Mantra, patch: Partial<MantraInput>): Mantra {
  const next = { ...m, ...patch };
  if (patch.count !== undefined && patch.count !== m.count) {
    const value = Math.max(0, patch.count);
    next.count = value;
    next.total = Math.max(value, m.total + (value - m.count));
  }
  return next;
}

function seed(): Mantra[] {
  return [
    makeMantra({
      name: 'Hare Krishna Mahamantra',
      text: 'हरे कृष्ण हरे कृष्ण कृष्ण कृष्ण हरे हरे।\nहरे राम हरे राम राम राम हरे हरे॥',
      target: 1728,
      malaSize: 108,
      color: '#4F7CC0',
    }),
    makeMantra({
      name: 'Om Namah Shivaya',
      text: 'ॐ नमः शिवाय',
      target: 108,
      malaSize: 108,
      color: '#E8822A',
    }),
    makeMantra({
      name: 'Radhe Radhe',
      text: '',
      target: null,
      malaSize: 108,
      color: '#C0504D',
    }),
  ];
}

function load(): AppData {
  try {
    const raw = readSaved();
    if (raw) {
      return normalize(JSON.parse(raw) as Partial<AppData>);
    }
  } catch {
    // Corrupt data: fall through to a fresh start rather than crash.
  }
  return { mantras: seed(), settings: DEFAULT_SETTINGS };
}

export interface Removed {
  mantra: Mantra;
  index: number;
}

interface Store extends AppData {
  addMantra: (input: MantraInput) => string;
  updateMantra: (id: string, patch: Partial<MantraInput>) => void;
  /** Removes a jaap and returns what is needed to undo it. */
  deleteMantra: (id: string) => Removed | null;
  restoreMantra: (removed: Removed) => void;
  /** delta = +1 for a chant, -1 for undo. */
  count: (id: string, delta: 1 | -1) => void;
  resetRound: (id: string) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  resetAll: () => void;
  replaceData: (data: AppData) => void;
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(load);
  const latest = useRef(data);

  const persist = useCallback(() => {
    try {
      writeSaved(JSON.stringify(latest.current));
    } catch {
      // Storage full or unavailable; keep running with in-memory state.
    }
  }, []);

  // Debounced save so rapid tapping doesn't write on every tap.
  useEffect(() => {
    latest.current = data;
    const t = setTimeout(persist, 400);
    return () => clearTimeout(t);
  }, [data, persist]);

  // Flush immediately when the app goes to the background.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => {
      if (s !== 'active') persist();
    });
    return () => sub.remove();
  }, [persist]);

  const mapMantra = (id: string, fn: (m: Mantra) => Mantra) =>
    setData((d) => ({ ...d, mantras: d.mantras.map((m) => (m.id === id ? fn(m) : m)) }));

  const store = useMemo<Store>(
    () => ({
      ...data,
      addMantra: (input) => {
        const m = makeMantra(input);
        setData((d) => ({ ...d, mantras: [...d.mantras, m] }));
        return m.id;
      },
      updateMantra: (id, patch) => mapMantra(id, (m) => applyEdit(m, patch)),
      deleteMantra: (id) => {
        const index = data.mantras.findIndex((m) => m.id === id);
        if (index < 0) return null;
        setData((d) => ({ ...d, mantras: d.mantras.filter((m) => m.id !== id) }));
        return { mantra: data.mantras[index], index };
      },
      restoreMantra: ({ mantra, index }) =>
        setData((d) => {
          if (d.mantras.some((m) => m.id === mantra.id)) return d;
          const mantras = [...d.mantras];
          mantras.splice(Math.min(index, mantras.length), 0, mantra);
          return { ...d, mantras };
        }),
      count: (id, delta) =>
        mapMantra(id, (m) => {
          if (delta < 0 && m.count === 0) return m;
          const k = dayKey();
          const today = Math.max(0, (m.history[k] ?? 0) + delta);
          return {
            ...m,
            count: m.count + delta,
            total: Math.max(0, m.total + delta),
            history: { ...m.history, [k]: today },
            lastUsed: Date.now(),
          };
        }),
      resetRound: (id) => mapMantra(id, (m) => ({ ...m, count: 0 })),
      updateSettings: (patch) => setData((d) => ({ ...d, settings: { ...d.settings, ...patch } })),
      resetAll: () =>
        setData((d) => ({
          mantras: [],
          settings: { ...DEFAULT_SETTINGS, language: d.settings.language, onboarded: true, lastSeenVersion: d.settings.lastSeenVersion },
        })),
      replaceData: (next) => setData(next),
    }),
    [data],
  );

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore must be used inside StoreProvider');
  return s;
}
