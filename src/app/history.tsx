import { router } from 'expo-router';
import { useState } from 'react';
import { BackButton, Header } from '@/components/Header';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fmt } from '@/lib/dates';
import { useT } from '@/lib/i18n';
import { bestDay, calendarGrid, combine, currentStreak, lastDays, longestStreak, sumAll, sumLast } from '@/lib/stats';
import { useStore } from '@/lib/store';
import { useTheme } from '@/lib/theme';

const WEEKS = 20;
const GAP = 3;

/** Appends a two-digit hex alpha to a #RRGGBB colour. */
function alpha(hex: string, a: number) {
  return hex + Math.round(a * 255).toString(16).padStart(2, '0');
}

export default function History() {
  const { mantras, settings } = useStore();
  const c = useTheme();
  const t = useT();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [filter, setFilter] = useState<string | null>(null);

  const selected = filter ? mantras.filter((m) => m.id === filter) : mantras;
  const accent = filter ? selected[0]?.color ?? c.primary : c.primary;
  const daily = combine(selected.map((m) => m.history));
  const best = bestDay(daily);
  const week = lastDays(daily, 7);
  const weekMax = Math.max(1, ...week.map((d) => d.value));
  const grid = calendarGrid(daily, WEEKS);
  const gridMax = Math.max(1, ...grid.flat().map((d) => d?.value ?? 0));
  const cell = Math.floor((Math.min(width, 600) - 24 - 32 - GAP * (WEEKS - 1)) / WEEKS);
  const locale = { en: 'en-IN', hi: 'hi-IN', gu: 'gu-IN', mr: 'mr-IN' }[settings.language];

  const level = (v: number) => {
    if (v === 0) return c.track;
    const r = v / gridMax;
    return alpha(accent, r > 0.75 ? 1 : r > 0.5 ? 0.75 : r > 0.25 ? 0.5 : 0.28);
  };

  const tiles: [string, string][] = [
    [t('history.today'), fmt(week[6].value)],
    [t('history.week'), fmt(sumLast(daily, 7))],
    [t('history.month'), fmt(sumLast(daily, 30))],
    [t('history.all'), fmt(sumAll(daily))],
    [t('history.streak'), t('history.days', { n: currentStreak(daily) })],
    [t('history.longest'), t('history.days', { n: longestStreak(daily) })],
  ];

  const card = [styles.card, { backgroundColor: c.card, borderColor: c.border }];

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
    <Header title={t('history.title')} left={<BackButton onPress={() => router.back()} />} />
    <ScrollView contentContainerStyle={{ paddingHorizontal: 12, paddingTop: 4, gap: 12, paddingBottom: insets.bottom + 40 }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {[{ id: null as string | null, name: t('history.allJaaps'), color: c.primary }, ...mantras].map((m) => {
          const on = filter === m.id;
          return (
            <Pressable
              key={m.id ?? 'all'}
              onPress={() => setFilter(m.id)}
              style={[styles.chip, { borderColor: on ? m.color : c.border, backgroundColor: on ? m.color : c.card }]}
            >
              <Text style={{ color: on ? '#fff' : c.text, fontSize: 14 }} numberOfLines={1}>
                {m.name}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={styles.tiles}>
        {tiles.map(([label, value]) => (
          <View key={label} style={[styles.tile, { backgroundColor: c.card, borderColor: c.border }]}>
            <Text style={{ color: c.muted, fontSize: 12 }}>{label}</Text>
            <Text style={{ color: c.text, fontSize: 20, fontWeight: '700' }}>{value}</Text>
          </View>
        ))}
      </View>

      {best && (
        <Text style={{ color: c.muted, fontSize: 13, textAlign: 'center' }}>
          {t('history.best')}: {fmt(best.value)} ·{' '}
          {new Date(best.key + 'T12:00:00').toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' })}
        </Text>
      )}

      <View style={card}>
        <Text style={[styles.cardTitle, { color: c.text }]}>{t('history.last7')}</Text>
        <View style={styles.bars}>
          {week.map((d) => (
            <View key={d.date.toISOString()} style={styles.barCol}>
              <Text style={{ color: c.muted, fontSize: 10 }} numberOfLines={1}>
                {d.value > 0 ? fmt(d.value) : ''}
              </Text>
              <View style={[styles.barTrack, { backgroundColor: c.track }]}>
                <View
                  style={{
                    height: `${(d.value / weekMax) * 100}%`,
                    backgroundColor: accent,
                    borderRadius: 6,
                  }}
                />
              </View>
              <Text style={{ color: c.muted, fontSize: 11 }}>
                {d.date.toLocaleDateString(locale, { weekday: 'narrow' })}
              </Text>
            </View>
          ))}
        </View>
      </View>

      <View style={card}>
        <Text style={[styles.cardTitle, { color: c.text }]}>{t('history.calendar')}</Text>
        <View style={{ flexDirection: 'row', gap: GAP }}>
          {grid.map((col, i) => (
            <View key={i} style={{ gap: GAP }}>
              {col.map((d, j) => (
                <View
                  key={j}
                  style={{
                    width: cell,
                    height: cell,
                    borderRadius: 3,
                    backgroundColor: d ? level(d.value) : 'transparent',
                  }}
                />
              ))}
            </View>
          ))}
        </View>
        <View style={styles.legend}>
          <Text style={{ color: c.muted, fontSize: 11 }}>{t('history.less')}</Text>
          {[0, 0.2, 0.4, 0.6, 0.9].map((r) => (
            <View key={r} style={{ width: 11, height: 11, borderRadius: 2, backgroundColor: level(r * gridMax) }} />
          ))}
          <Text style={{ color: c.muted, fontSize: 11 }}>{t('history.more')}</Text>
        </View>
      </View>
    </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: { borderWidth: 1, borderRadius: 6, paddingHorizontal: 14, paddingVertical: 7, maxWidth: 200 },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tile: { flexGrow: 1, flexBasis: '30%', borderWidth: 0, borderRadius: 4, padding: 12, gap: 4 },
  card: { borderWidth: 0, borderRadius: 4, padding: 16, gap: 14 },
  cardTitle: { fontSize: 15, fontWeight: '600' },
  bars: { flexDirection: 'row', gap: 8, height: 150 },
  barCol: { flex: 1, alignItems: 'center', gap: 4 },
  barTrack: { flex: 1, width: '100%', borderRadius: 6, justifyContent: 'flex-end', overflow: 'hidden' },
  legend: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-end' },
});
