import Constants from 'expo-constants';
import { router } from 'expo-router';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { BackButton, Header } from '@/components/Header';
import { SUPPORT_EMAIL } from '@/lib/config';
import { useT } from '@/lib/i18n';
import { useTheme } from '@/lib/theme';

export default function About() {
  const c = useTheme();
  const t = useT();
  const version = Constants.expoConfig?.version ?? '1.0.0';

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <Header title={t('about.title')} left={<BackButton onPress={() => router.back()} />} />
      <View style={styles.body}>
        <View style={styles.logo}>
          <View style={styles.logoInner}>
            <Text style={styles.om}>ॐ</Text>
          </View>
        </View>
        <Text style={[styles.name, { color: c.text }]}>Naam Jap</Text>
        <Text style={{ color: c.text, fontSize: 13 }}>{version}</Text>

        <Text style={[styles.text, { color: c.text }]}>{t('about.body')}</Text>
        {SUPPORT_EMAIL ? (
          <Pressable onPress={() => Linking.openURL(`mailto:${SUPPORT_EMAIL}`)}>
            <Text style={[styles.email, { color: c.text }]}>{SUPPORT_EMAIL}</Text>
          </Pressable>
        ) : null}
        <Text style={[styles.small, { color: c.muted }]}>{t('about.offline')}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  body: { alignItems: 'center', paddingHorizontal: 36, paddingTop: 24, gap: 6 },
  logo: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#C2571A',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  logoInner: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: '#E8822A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  om: { color: '#FFF6E8', fontSize: 50, lineHeight: 64 },
  name: { fontSize: 14, marginTop: 2 },
  text: { fontSize: 14, lineHeight: 21, textAlign: 'center', marginTop: 48 },
  email: { fontSize: 15, fontWeight: '700', textDecorationLine: 'underline', marginTop: 6 },
  small: { fontSize: 12, textAlign: 'center', marginTop: 24 },
});
