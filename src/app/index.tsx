import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import Constants from 'expo-constants';
import * as Haptics from 'expo-haptics';
import { Redirect, router, useFocusEffect } from 'expo-router';
import * as StoreReview from 'expo-store-review';
import { useCallback, useState } from 'react';
import { FlatList, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomSheet, SheetRow } from '@/components/BottomSheet';
import { useDialog } from '@/components/Dialog';
import { RollingNumber } from '@/components/RollingNumber';
import { Header, HeaderIcon } from '@/components/Header';
import { useSnackbar } from '@/components/Snackbar';
import { SwipeRow } from '@/components/SwipeRow';
import { exportBackup } from '@/lib/backup';
import { dayKey, fmt } from '@/lib/dates';
import { TKey, useT } from '@/lib/i18n';
import { combine, currentStreak } from '@/lib/stats';
import { useStore } from '@/lib/store';
import { useTheme } from '@/lib/theme';
import { Mantra, SortMode } from '@/lib/types';

const SORTS: { value: SortMode; key: TKey }[] = [
  { value: 'manual', key: 'sort.manual' },
  { value: 'recent', key: 'sort.recent' },
  { value: 'name', key: 'sort.name' },
  { value: 'count', key: 'sort.count' },
];

function sorted(list: Mantra[], mode: SortMode): Mantra[] {
  const out = [...list];
  if (mode === 'recent') out.sort((a, b) => (b.lastUsed ?? 0) - (a.lastUsed ?? 0));
  else if (mode === 'name') out.sort((a, b) => a.name.localeCompare(b.name));
  else if (mode === 'count') out.sort((a, b) => b.count - a.count);
  return out;
}

const DAY = 24 * 60 * 60 * 1000;
/** Only one gentle prompt (what's new or rating) per app launch. */
let promptedThisLaunch = false;

export default function Home() {
  const { mantras, settings, updateSettings } = useStore();
  const c = useTheme();
  const t = useT();
  const ask = useDialog();
  const insets = useSafeAreaInsets();
  const [sortOpen, setSortOpen] = useState(false);
  const [now] = useState(() => Date.now());
  const daily = combine(mantras.map((m) => m.history));
  const practiceDays = Object.values(daily).filter((v) => v > 0).length;

  // Coming back to the list (never while chanting): what's new after an update, else maybe a rating request.
  useFocusEffect(
    useCallback(() => {
      if (!settings.onboarded || promptedThisLaunch) return;
      const version = Constants.expoConfig?.version ?? '';
      if (version && settings.lastSeenVersion !== version) {
        promptedThisLaunch = true;
        updateSettings({ lastSeenVersion: version });
        ask({ title: t('whatsNew.title'), message: t('whatsNew.body'), cancelText: null });
      } else if (!settings.reviewAsked && practiceDays >= 7 && Platform.OS !== 'web') {
        promptedThisLaunch = true;
        updateSettings({ reviewAsked: true });
        StoreReview.isAvailableAsync()
          .then((ok) => (ok ? StoreReview.requestReview() : undefined))
          .catch(() => {});
      }
    }, [settings.onboarded, settings.lastSeenVersion, settings.reviewAsked, practiceDays, updateSettings, ask, t]),
  );

  if (!settings.onboarded) return <Redirect href="/welcome" />;

  // Remind about backups once a month after counting has started (all data lives on this phone only).
  const firstUse = Math.min(now, ...mantras.map((m) => m.createdAt));
  const lastTouch = Math.max(settings.lastBackupAt, settings.backupNudgeAt, firstUse);
  const showBackupNudge = mantras.some((m) => m.total > 0) && now - lastTouch > 30 * DAY;
  const onBackup = async () => {
    try {
      await exportBackup({ mantras, settings }, t('settings.export'));
      updateSettings({ lastBackupAt: Date.now() });
    } catch (e) {
      ask({ title: t('settings.export'), message: String(e), cancelText: null });
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <Header
        title="Naam Jap"
        brand
        onBrandPress={() => router.push('/about')}
        left={<HeaderIcon name="settings-outline" label="Settings" onPress={() => router.push('/settings')} />}
        right={
          <HeaderIcon name="swap-vertical" label={t('home.sort')} text={t('home.sort')} onPress={() => setSortOpen(true)} />
        }
      />

      <FlatList
        data={sorted(mantras, settings.sort)}
        keyExtractor={(m) => m.id}
        contentContainerStyle={{ paddingHorizontal: 6, paddingBottom: insets.bottom + 100, gap: 6 }}
        ListHeaderComponent={
          mantras.length > 0 ? (
            <View>
              {showBackupNudge && (
                <View style={[styles.nudge, { backgroundColor: c.card, borderColor: c.border }]}>
                  <View style={{ flexDirection: 'row', gap: 10 }}>
                    <Ionicons name="cloud-download-outline" size={22} color={c.text} />
                    <View style={{ flex: 1, gap: 3 }}>
                      <Text style={{ color: c.text, fontSize: 15, fontWeight: '500' }}>{t('backup.nudgeTitle')}</Text>
                      <Text style={{ color: c.muted, fontSize: 13, lineHeight: 18 }}>{t('backup.nudgeBody')}</Text>
                    </View>
                  </View>
                  <View style={styles.nudgeActions}>
                    <Pressable hitSlop={6} onPress={() => updateSettings({ backupNudgeAt: Date.now() })}>
                      <Text style={[styles.nudgeBtn, { color: c.muted }]}>{t('common.later').toUpperCase()}</Text>
                    </Pressable>
                    <Pressable hitSlop={6} onPress={onBackup}>
                      <Text style={[styles.nudgeBtn, { color: c.text }]}>{t('backup.now').toUpperCase()}</Text>
                    </Pressable>
                  </View>
                </View>
              )}
              <Pressable onPress={() => router.push('/history')} style={styles.summary}>
                <Ionicons name="stats-chart" size={13} color={c.muted} />
                <Text style={{ color: c.muted, fontSize: 12 }}>
                  {t('home.summary', { today: fmt(daily[dayKey()] ?? 0), streak: currentStreak(daily) })}
                </Text>
                <Ionicons name="chevron-forward" size={13} color={c.muted} />
              </Pressable>
            </View>
          ) : undefined
        }
        renderItem={({ item }) => <CounterCard m={item} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={{ fontSize: 44 }}>🙏</Text>
            <Text style={[styles.emptyText, { color: c.muted }]}>{t('home.empty')}</Text>
            <Pressable onPress={() => router.push('/library')} style={[styles.emptyBtn, { backgroundColor: c.raised }]}>
              <Ionicons name="book-outline" size={18} color={c.text} />
              <Text style={{ color: c.text, fontSize: 14 }}>{t('home.browse')}</Text>
            </Pressable>
          </View>
        }
      />

      <Pressable
        onPress={() => router.push('/edit')}
        accessibilityLabel="Add counter"
        style={({ pressed }) => [
          styles.fab,
          { backgroundColor: c.primary, bottom: insets.bottom + 24, opacity: pressed ? 0.85 : 1 },
        ]}
      >
        <MaterialIcons name="post-add" size={26} color={c.onPrimary} />
      </Pressable>

      <BottomSheet visible={sortOpen} onClose={() => setSortOpen(false)} title={t('sort.title')}>
        {SORTS.map((s) => (
          <SheetRow
            key={s.value}
            icon={{ name: settings.sort === s.value ? 'radio-button-on' : 'radio-button-off' }}
            label={t(s.key)}
            onPress={() => {
              updateSettings({ sort: s.value });
              setSortOpen(false);
            }}
          />
        ))}
      </BottomSheet>
    </View>
  );
}

function CounterCard({ m }: { m: Mantra }) {
  const { settings, count, resetRound, deleteMantra, restoreMantra } = useStore();
  const c = useTheme();
  const t = useT();
  const ask = useDialog();
  const snack = useSnackbar();
  const today = m.history[dayKey()] ?? 0;
  const goalDone = !!m.dailyGoal && today >= m.dailyGoal;

  const step = (delta: 1 | -1) => {
    if (delta < 0 && m.count === 0) return;
    count(m.id, delta);
    if (settings.haptics && Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const sub =
    m.target !== null
      ? `${t('counter.of', { target: fmt(m.target) })} · ${t('home.malas', { n: Math.floor(m.count / m.malaSize), total: fmt(m.total) })}`
      : t('home.malas', { n: Math.floor(m.count / m.malaSize), total: fmt(m.total) });

  return (
    <SwipeRow
      actions={[
        {
          icon: 'refresh',
          label: t('common.reset'),
          color: c.text,
          background: c.raised,
          onPress: async () => {
            if (await ask({ message: t('confirm.reset') })) resetRound(m.id);
          },
        },
        {
          icon: 'pencil',
          label: t('common.edit'),
          color: c.text,
          background: c.dark ? '#262626' : '#DADADA',
          onPress: () => router.push({ pathname: '/edit', params: { id: m.id } }),
        },
        {
          icon: 'trash',
          label: t('common.delete'),
          color: '#FFFFFF',
          background: c.danger,
          onPress: async () => {
            if (!(await ask({ message: t('confirm.delete', { name: m.name }) }))) return;
            const removed = deleteMantra(m.id);
            if (removed) {
              snack({
                message: t('undo.deleted', { name: m.name }),
                action: { label: t('common.undo'), onPress: () => restoreMantra(removed) },
              });
            }
          },
        },
      ]}
    >
      <Pressable
        onPress={() => router.push(`/jaap/${m.id}`)}
        style={[styles.card, { backgroundColor: c.card }]}
        accessibilityLabel={`${m.name}, ${m.count}. Open full screen`}
      >
        <Text style={[styles.cardTitle, { color: c.text }]} numberOfLines={1}>
          {m.name}
        </Text>
        <View style={styles.cardRow}>
          <StepButton label="−1" onPress={() => step(-1)} />
          <View style={styles.cardCenter}>
            <RollingNumber value={m.count} fontSize={32} color={c.text} fontWeight="400" />
            <Text style={{ color: c.faint, fontSize: 11 }} numberOfLines={1} maxFontSizeMultiplier={1.4}>
              {sub}
            </Text>
            {!!m.dailyGoal && (
              <Text
                style={{ color: goalDone ? m.color : c.muted, fontSize: 11, marginTop: 1 }}
                numberOfLines={1}
                maxFontSizeMultiplier={1.4}
              >
                {goalDone ? '✓ ' : ''}
                {t('home.today', { n: fmt(today), goal: fmt(m.dailyGoal) })}
              </Text>
            )}
          </View>
          <StepButton label="+1" onPress={() => step(1)} />
        </View>
        <View style={styles.caption}>
          <Ionicons name="scan-outline" size={11} color={c.muted} />
          <Text style={{ color: c.muted, fontSize: 11 }}>{t('home.tapFull')}</Text>
        </View>
        {m.target !== null && (
          <View style={[styles.progressTrack, { backgroundColor: c.border }]}>
            <View
              style={{
                width: `${Math.min(1, m.count / m.target) * 100}%`,
                height: '100%',
                backgroundColor: m.color,
              }}
            />
          </View>
        )}
      </Pressable>
    </SwipeRow>
  );
}

function StepButton({ label, onPress }: { label: string; onPress: () => void }) {
  const c = useTheme();
  return (
    <Pressable
      onPress={onPress}
      hitSlop={4}
      accessibilityLabel={label === '+1' ? 'Add one' : 'Subtract one'}
      style={({ pressed }) => [styles.step, { backgroundColor: c.raised, opacity: pressed ? 0.6 : 1 }]}
    >
      <Text style={{ color: c.text, fontSize: 13 }}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  summary: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 8 },
  nudge: { borderRadius: 6, borderWidth: StyleSheet.hairlineWidth, padding: 14, marginTop: 6, gap: 8 },
  nudgeActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 22, paddingTop: 2 },
  nudgeBtn: { fontSize: 13, fontWeight: '600', letterSpacing: 0.5 },
  card: { paddingTop: 10, paddingBottom: 8, paddingHorizontal: 8, borderRadius: 4, overflow: 'hidden' },
  cardTitle: { textAlign: 'center', fontSize: 13, marginBottom: 6, opacity: 0.9 },
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cardCenter: { flex: 1, alignItems: 'center' },
  step: { width: 62, height: 62, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  caption: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, marginTop: 6 },
  progressTrack: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 2 },
  empty: { alignItems: 'center', paddingTop: 100, gap: 16 },
  emptyText: { fontSize: 15, textAlign: 'center', maxWidth: 260 },
  emptyBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 8, paddingHorizontal: 18, paddingVertical: 11 },
  fab: {
    position: 'absolute',
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
});
