import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { dayKey } from './dates';
import { normalize } from './store';
import { AppData } from './types';

const APP_ID = 'naam-jap';

interface BackupFile {
  app: typeof APP_ID;
  version: 1;
  exportedAt: string;
  data: AppData;
}

/** Writes a JSON backup to the cache folder and opens the share sheet. */
export async function exportBackup(data: AppData, dialogTitle: string) {
  const payload: BackupFile = { app: APP_ID, version: 1, exportedAt: new Date().toISOString(), data };
  const file = new File(Paths.cache, `naam-jap-backup-${dayKey()}.json`);
  if (file.exists) file.delete();
  file.create();
  file.writeSync(JSON.stringify(payload, null, 2));
  await Sharing.shareAsync(file.uri, { mimeType: 'application/json', UTI: 'public.json', dialogTitle });
}

export type PickResult =
  | { kind: 'cancelled' }
  | { kind: 'invalid' }
  | { kind: 'ok'; data: AppData; exportedAt: Date };

/** Lets the user choose a backup file and validates it. Does not apply it. */
export async function pickBackup(): Promise<PickResult> {
  const res = await DocumentPicker.getDocumentAsync({ type: '*/*', copyToCacheDirectory: true });
  if (res.canceled) return { kind: 'cancelled' };
  try {
    const parsed = JSON.parse(await new File(res.assets[0].uri).text()) as Partial<BackupFile>;
    if (parsed.app !== APP_ID || !parsed.data || !Array.isArray(parsed.data.mantras)) return { kind: 'invalid' };
    const valid = parsed.data.mantras.every(
      (m) => typeof m.id === 'string' && typeof m.name === 'string' && typeof m.count === 'number',
    );
    if (!valid) return { kind: 'invalid' };
    return { kind: 'ok', data: normalize(parsed.data), exportedAt: new Date(parsed.exportedAt ?? Date.now()) };
  } catch {
    return { kind: 'invalid' };
  }
}
