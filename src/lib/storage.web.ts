// Web preview only: keep the save in localStorage.
const KEY = 'naamjap:data:v1';

export function readSaved(): string | null {
  try {
    return globalThis.localStorage?.getItem(KEY) ?? null;
  } catch {
    return null;
  }
}

export function writeSaved(json: string): void {
  globalThis.localStorage?.setItem(KEY, json);
}
