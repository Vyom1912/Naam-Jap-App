import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { ReactNode } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SheetRow } from '@/components/BottomSheet';
import { useDialog } from '@/components/Dialog';
import { BackButton, Header } from '@/components/Header';
import { exportBackup, pickBackup } from '@/lib/backup';
import { LANGUAGES, translate, useT } from '@/lib/i18n';
import { cancelReminders, scheduleDailyReminder } from '@/lib/reminders';
import { useStore } from '@/lib/store';
import { Palette, useTheme } from '@/lib/theme';
import { Lang, Reminder, TextSize, ThemePref } from '@/lib/types';
import { volumeButtonsSupported } from '@/lib/volumeButtons';

function formatTime(h: number, m: number) {
  const ampm = h < 12 ? 'AM' : 'PM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${ampm}`;
}

export default function Settings() {
  const { mantras, settings, updateSettings, resetAll, replaceData } = useStore();
  const c = useTheme();
  const t = useT();
  const ask = useDialog();
  const insets = useSafeAreaInsets();

  /** Schedules (or cancels) the OS reminder to match `r`, using the wording for `lang`. */
  const applyReminder = async (r: Reminder, lang: Lang) => {
    if (!r.enabled) {
      await cancelReminders();
      return true;
    }
    const tr = translate(lang);
    return scheduleDailyReminder(r.hour, r.minute, tr('notif.title'), tr('notif.body'));
  };

  const setReminder = async (patch: Partial<Reminder>) => {
    const next = { ...settings.reminder, ...patch };
    const ok = await applyReminder(next, settings.language).catch(() => false);
    if (!ok) {
      updateSettings({ reminder: { ...next, enabled: false } });
      ask({ title: t('settings.reminder'), message: t('settings.reminderDenied'), cancelText: null });
      return;
    }
    updateSettings({ reminder: next });
  };

  const setLanguage = (language: Lang) => {
    updateSettings({ language });
    if (settings.reminder.enabled) applyReminder(settings.reminder, language).catch(() => {});
  };

  const stepTime = (dh: number, dm: number) => {
    let total = settings.reminder.hour * 60 + settings.reminder.minute + dh * 60 + dm;
    total = ((total % 1440) + 1440) % 1440;
    setReminder({ hour: Math.floor(total / 60), minute: total % 60 });
  };

  const onExport = async () => {
    try {
      await exportBackup({ mantras, settings }, t('settings.export'));
      updateSettings({ lastBackupAt: Date.now() });
    } catch (e) {
      ask({ title: t('settings.export'), message: String(e), cancelText: null });
    }
  };

  const onImport = async () => {
    const res = await pickBackup();
    if (res.kind === 'cancelled') return;
    if (res.kind === 'invalid') {
      ask({ title: t('settings.import'), message: t('settings.importBad'), cancelText: null });
      return;
    }
    const ok = await ask({
      title: t('settings.importTitle'),
      message: t('settings.importBody', { n: res.data.mantras.length, date: res.exportedAt.toLocaleDateString('en-IN') }),
      okText: t('settings.restore'),
    });
    if (!ok) return;
    replaceData(res.data);
    applyReminder(res.data.settings.reminder, res.data.settings.language).catch(() => {});
    ask({ title: t('settings.import'), message: t('settings.importDone'), cancelText: null });
  };

  const onErase = async () => {
    if (await ask({ title: t('settings.eraseTitle'), message: t('settings.eraseBody'), okText: t('common.erase') })) {
      resetAll();
      cancelReminders().catch(() => {});
    }
  };

  const themes: { value: ThemePref; label: string }[] = [
    { value: 'system', label: t('settings.system') },
    { value: 'light', label: t('settings.light') },
    { value: 'dark', label: t('settings.dark') },
  ];
  const sizes: { value: TextSize; label: string }[] = [
    { value: 'small', label: t('settings.small') },
    { value: 'medium', label: t('settings.medium') },
    { value: 'large', label: t('settings.large') },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <Header title={t('settings.title')} left={<BackButton onPress={() => router.back()} />} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 6, gap: 18, paddingBottom: insets.bottom + 40 }}>
        <Section title={t('settings.appearance')} c={c}>
          <View style={styles.pad}>
            <Segment c={c} options={themes} value={settings.theme} onChange={(theme) => updateSettings({ theme })} />
          </View>
        </Section>

        <Section title={t('settings.language')} c={c}>
          <View style={styles.pad}>
            <Segment c={c} options={LANGUAGES} value={settings.language} onChange={setLanguage} />
          </View>
        </Section>

        <Section title={t('settings.chanting')} c={c}>
          <SheetRow
            icon={{ set: 'mi', name: 'vibration' }}
            label={t('settings.haptics')}
            detail={t('settings.hapticsD')}
            value={settings.haptics}
            onValueChange={(v) => updateSettings({ haptics: v })}
          />
          <SheetRow
            icon={{ set: 'mi', name: 'screen-rotation' }}
            label={t('settings.shake')}
            detail={t('settings.shakeD')}
            value={settings.shake}
            onValueChange={(v) => updateSettings({ shake: v })}
          />
          <SheetRow
            icon={{ name: 'volume-high-outline' }}
            label={t('settings.volume')}
            detail={volumeButtonsSupported ? t('settings.volumeD') : t('settings.volumeNA')}
            value={settings.volumeButtons && volumeButtonsSupported}
            disabled={!volumeButtonsSupported}
            onValueChange={(v) => updateSettings({ volumeButtons: v })}
          />
          <SheetRow
            icon={{ name: 'sunny-outline' }}
            label={t('settings.keepAwake')}
            detail={t('settings.keepAwakeD')}
            value={settings.keepAwake}
            onValueChange={(v) => updateSettings({ keepAwake: v })}
          />
          <SheetRow
            icon={{ name: 'document-text-outline' }}
            label={t('settings.showText')}
            detail={t('settings.showTextD')}
            value={settings.showText}
            onValueChange={(v) => updateSettings({ showText: v })}
          />
          <View style={[styles.pad, { gap: 8 }]}>
            <Text style={{ color: c.muted, fontSize: 12 }}>{t('settings.textSize')}</Text>
            <Segment c={c} options={sizes} value={settings.textSize} onChange={(textSize) => updateSettings({ textSize })} />
          </View>
        </Section>

        <Section title={t('settings.sound')} c={c}>
          <SheetRow
            icon={{ name: 'notifications-outline' }}
            label={t('settings.bell')}
            detail={t('settings.bellD')}
            value={settings.bell}
            onValueChange={(v) => updateSettings({ bell: v })}
          />
          <SheetRow
            icon={{ name: 'musical-note-outline' }}
            label={t('settings.tapSound')}
            detail={t('settings.tapSoundD')}
            value={settings.tapSound}
            onValueChange={(v) => updateSettings({ tapSound: v })}
          />
        </Section>

        {Platform.OS !== 'web' && (
          <Section title={t('settings.reminder')} c={c}>
            <SheetRow
              icon={{ name: 'alarm-outline' }}
              label={t('settings.reminder')}
              detail={t('settings.reminderD')}
              value={settings.reminder.enabled}
              onValueChange={(v) => setReminder({ enabled: v })}
            />
            {settings.reminder.enabled && (
              <View style={styles.timeRow}>
                <Text style={{ color: c.text, fontSize: 15, flex: 1 }}>{t('settings.reminderTime')}</Text>
                <Stepper c={c} onMinus={() => stepTime(-1, 0)} onPlus={() => stepTime(1, 0)} />
                <Text style={[styles.time, { color: c.text }]}>
                  {formatTime(settings.reminder.hour, settings.reminder.minute)}
                </Text>
                <Stepper c={c} onMinus={() => stepTime(0, -5)} onPlus={() => stepTime(0, 5)} />
              </View>
            )}
          </Section>
        )}

        <Section title={t('settings.data')} c={c}>
          <Text style={{ color: c.muted, fontSize: 12, paddingHorizontal: 20, paddingTop: 12, paddingBottom: 4 }}>
            {t('settings.privacy')}
          </Text>
          {Platform.OS !== 'web' && (
            <>
              <SheetRow icon={{ name: 'share-outline' }} label={t('settings.export')} detail={t('settings.exportD')} onPress={onExport} />
              <SheetRow icon={{ name: 'download-outline' }} label={t('settings.import')} detail={t('settings.importD')} onPress={onImport} />
            </>
          )}
          <SheetRow icon={{ name: 'trash' }} label={t('settings.eraseAll')} danger onPress={onErase} />
        </Section>

        <Section title={t('settings.about')} c={c}>
          <SheetRow
            icon={{ name: 'stats-chart-outline' }}
            label={t('history.title')}
            onPress={() => router.push('/history')}
            right={<Ionicons name="chevron-forward" size={18} color={c.muted} />}
          />
          <SheetRow
            icon={{ name: 'information-circle-outline' }}
            label={t('settings.about')}
            onPress={() => router.push('/about')}
            right={<Ionicons name="chevron-forward" size={18} color={c.muted} />}
          />
        </Section>
      </ScrollView>
    </View>
  );
}

function Section({ title, c, children }: { title: string; c: Palette; children: ReactNode }) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={[styles.heading, { color: c.muted }]}>{title}</Text>
      <View style={[styles.section, { backgroundColor: c.card }]}>{children}</View>
    </View>
  );
}

function Segment<T extends string>({
  c,
  options,
  value,
  onChange,
}: {
  c: Palette;
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <View style={[styles.segment, { backgroundColor: c.bg }]}>
      {options.map((o) => {
        const on = value === o.value;
        return (
          <Pressable key={o.value} onPress={() => onChange(o.value)} style={[styles.segBtn, on && { backgroundColor: c.raised }]}>
            <Text style={{ color: on ? c.text : c.muted, fontSize: 13, fontWeight: on ? '600' : '400' }} numberOfLines={1}>
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function Stepper({ c, onMinus, onPlus }: { c: Palette; onMinus: () => void; onPlus: () => void }) {
  return (
    <View style={{ gap: 4 }}>
      <Pressable onPress={onPlus} hitSlop={6} style={[styles.stepBtn, { backgroundColor: c.raised }]}>
        <Ionicons name="chevron-up" size={16} color={c.text} />
      </Pressable>
      <Pressable onPress={onMinus} hitSlop={6} style={[styles.stepBtn, { backgroundColor: c.raised }]}>
        <Ionicons name="chevron-down" size={16} color={c.text} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  heading: { fontSize: 11, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.6, marginLeft: 14, marginTop: 6 },
  section: { borderRadius: 4, overflow: 'hidden' },
  pad: { padding: 12 },
  segment: { flexDirection: 'row', borderRadius: 6, padding: 3 },
  segBtn: { flex: 1, alignItems: 'center', paddingVertical: 9, borderRadius: 5 },
  timeRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20, paddingVertical: 12 },
  time: { fontSize: 17, fontWeight: '500', minWidth: 86, textAlign: 'center', fontVariant: ['tabular-nums'] },
  stepBtn: { width: 34, height: 26, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
});
