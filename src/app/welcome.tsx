import Ionicons from '@expo/vector-icons/Ionicons';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import { ComponentProps } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Logo } from '@/components/Header';
import { LANGUAGES, TKey, useT } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { useTheme } from '@/lib/theme';

const GESTURES: { icon: ComponentProps<typeof Ionicons>['name']; title: TKey; detail: TKey; sign: string }[] = [
  { icon: 'hand-left-outline', title: 'welcome.tap', detail: 'welcome.tapD', sign: '+1' },
  { icon: 'arrow-up', title: 'welcome.up', detail: 'welcome.upD', sign: '+1' },
  { icon: 'arrow-down', title: 'welcome.down', detail: 'welcome.downD', sign: '−1' },
];

/** First launch: pick a language and learn the three gestures. */
export default function Welcome() {
  const { settings, updateSettings } = useStore();
  const c = useTheme();
  const t = useT();
  const insets = useSafeAreaInsets();

  const start = () => {
    updateSettings({ onboarded: true, lastSeenVersion: Constants.expoConfig?.version ?? '' });
    router.replace('/');
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ScrollView
        contentContainerStyle={[styles.body, { paddingTop: insets.top + 36, paddingBottom: insets.bottom + 24 }]}
      >
        <Logo size={96} />
        <Text style={[styles.title, { color: c.text }]} accessibilityRole="header">
          {t('welcome.title')}
        </Text>
        <Text style={{ color: c.muted, fontSize: 14 }}>{t('about.tagline')}</Text>

        <Text style={[styles.section, { color: c.muted }]}>{t('welcome.lang')}</Text>
        <View style={styles.langs}>
          {LANGUAGES.map((l) => {
            const on = settings.language === l.value;
            return (
              <Pressable
                key={l.value}
                onPress={() => updateSettings({ language: l.value })}
                accessibilityRole="radio"
                accessibilityState={{ checked: on }}
                style={[
                  styles.lang,
                  { backgroundColor: on ? c.primary : c.card, borderColor: on ? c.onPrimary : c.border },
                ]}
              >
                <Text style={{ color: on ? c.onPrimary : c.text, fontSize: 17 }}>{l.label}</Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={[styles.section, { color: c.muted }]}>{t('welcome.how')}</Text>
        <View style={[styles.card, { backgroundColor: c.card }]}>
          {GESTURES.map((g) => (
            <View key={g.title} style={styles.gesture}>
              <View style={[styles.gIcon, { backgroundColor: c.raised }]}>
                <Ionicons name={g.icon} size={22} color={c.text} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ color: c.text, fontSize: 15 }}>{t(g.title)}</Text>
                <Text style={{ color: c.muted, fontSize: 13 }}>{t(g.detail)}</Text>
              </View>
              <Text style={[styles.sign, { color: c.text }]}>{g.sign}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      <Pressable
        onPress={start}
        style={({ pressed }) => [
          styles.start,
          { backgroundColor: '#E8822A', marginBottom: insets.bottom + 20, opacity: pressed ? 0.85 : 1 },
        ]}
      >
        <Text style={styles.startText}>{t('welcome.start')}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  body: { alignItems: 'center', paddingHorizontal: 20, gap: 6 },
  title: { fontSize: 24, fontWeight: '600', marginTop: 14, textAlign: 'center' },
  section: { alignSelf: 'flex-start', fontSize: 12, marginTop: 28, marginBottom: 6, letterSpacing: 0.4 },
  langs: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, alignSelf: 'stretch' },
  lang: {
    flexGrow: 1,
    flexBasis: '45%',
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 10,
    borderWidth: 1,
  },
  card: { alignSelf: 'stretch', borderRadius: 10, paddingVertical: 6 },
  gesture: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 14, paddingVertical: 10 },
  gIcon: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  sign: { fontSize: 18, fontWeight: '500' },
  start: { marginHorizontal: 20, borderRadius: 28, paddingVertical: 16, alignItems: 'center' },
  startText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
});
