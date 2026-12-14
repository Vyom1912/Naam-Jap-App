import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomSheet, SheetRow } from '@/components/BottomSheet';
import { useDialog } from '@/components/Dialog';
import { RollingNumber } from '@/components/RollingNumber';
import { Header, HeaderIcon } from '@/components/Header';
import { SwipeRow } from '@/components/SwipeRow';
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

export default function Home() {
  const { mantras, settings, updateSettings } = useStore();
  const c = useTheme();
  const t = useT();
  const insets = useSafeAreaInsets();
  const [sortOpen, setSortOpen] = useState(false);
  const daily = combine(mantras.map((m) => m.history));

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <Header
        title="Naam Jap"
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
            <Pressable onPress={() => router.push('/history')} style={styles.summary}>
              <Ionicons name="stats-chart" size={13} color={c.muted} />
              <Text style={{ color: c.muted, fontSize: 12 }}>
                {t('home.summary', { today: fmt(daily[dayKey()] ?? 0), streak: currentStreak(daily) })}
              </Text>
              <Ionicons name="chevron-forward" size={13} color={c.muted} />
            </Pressable>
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
  const { settings, count, resetRound, deleteMantra } = useStore();
  const c = useTheme();
  const t = useT();
  const ask = useDialog();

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
            if (await ask({ message: t('confirm.delete', { name: m.name }) })) deleteMantra(m.id);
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
            <Text style={{ color: c.faint, fontSize: 11 }} numberOfLines={1}>
              {sub}
            </Text>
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
