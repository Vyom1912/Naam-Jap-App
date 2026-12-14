import { File, Paths } from 'expo-file-system';

/**
 * Saves the app data as one JSON file in the app's private documents folder.
 * Writes go to a temp file first and are then moved over the real one, so a crash
 * mid-write can never leave a half-written (corrupt) save.
 */
const NAME = 'naam-jap-data.json';

export function readSaved(): string | null {
  try {
    const file = new File(Paths.document, NAME);
    return file.exists ? file.textSync() : null;
  } catch {
    return null;
  }
}

export function writeSaved(json: string): void {
  const tmp = new File(Paths.document, NAME + '.tmp');
  if (tmp.exists) tmp.delete();
  tmp.create();
  tmp.writeSync(json);
  tmp.moveSync(new File(Paths.document, NAME), { overwrite: true });
}
