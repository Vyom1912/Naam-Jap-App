import Constants from 'expo-constants';
import { router } from 'expo-router';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BackButton, Header, Logo } from '@/components/Header';
import { PRIVACY_URL, SUPPORT_EMAIL } from '@/lib/config';
import { useT } from '@/lib/i18n';
import { useTheme } from '@/lib/theme';

export default function About() {
  const c = useTheme();
  const t = useT();
  const version = Constants.expoConfig?.version ?? '1.0.0';

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <Header title={t('about.title')} left={<BackButton onPress={() => router.back()} />} />
      <ScrollView contentContainerStyle={styles.body}>
        <Logo size={112} />
        <Text style={[styles.name, { color: c.text }]}>Naam Jap</Text>
        <Text style={[styles.tagline, { color: c.muted }]}>{t('about.tagline')}</Text>
        <Text style={[styles.version, { color: c.faint }]}>{t('about.version', { v: version })}</Text>

        <Text style={[styles.text, { color: c.text }]}>{t('about.body')}</Text>
        {SUPPORT_EMAIL ? (
          <Pressable onPress={() => Linking.openURL(`mailto:${SUPPORT_EMAIL}?subject=Naam%20Jap%20${version}`)}>
            <Text style={[styles.email, { color: c.text }]}>{SUPPORT_EMAIL}</Text>
          </Pressable>
        ) : null}
        <Text style={[styles.small, { color: c.muted }]}>{t('about.offline')}</Text>
        {PRIVACY_URL ? (
          <Pressable onPress={() => Linking.openURL(PRIVACY_URL)} hitSlop={8}>
            <Text style={[styles.link, { color: c.muted }]}>{t('about.privacy')}</Text>
          </Pressable>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  body: { alignItems: 'center', paddingHorizontal: 36, paddingTop: 28, paddingBottom: 40, gap: 6 },
  name: { fontSize: 22, fontWeight: '600', marginTop: 10, letterSpacing: 0.3 },
  tagline: { fontSize: 14 },
  version: { fontSize: 12, marginTop: 2 },
  text: { fontSize: 14, lineHeight: 21, textAlign: 'center', marginTop: 40 },
  email: { fontSize: 15, fontWeight: '700', textDecorationLine: 'underline', marginTop: 6 },
  small: { fontSize: 12, textAlign: 'center', marginTop: 24 },
  link: { fontSize: 12, textDecorationLine: 'underline', marginTop: 8 },
});
