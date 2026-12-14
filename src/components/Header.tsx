import Ionicons from '@expo/vector-icons/Ionicons';
import { ReactNode } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/lib/theme';

const LOGO = require('../../assets/logo.png');

/** The app's round logo badge. */
export function Logo({ size = 28 }: { size?: number }) {
  return <Image source={LOGO} style={{ width: size, height: size }} accessibilityIgnoresInvertColors />;
}

/**
 * Flat top bar: left action, centred small title, right action.
 * With `brand`, the title shows the logo next to it (tap opens `onBrandPress`).
 */
export function Header({
  title,
  left,
  right,
  brand,
  onBrandPress,
}: {
  title?: string;
  left?: ReactNode;
  right?: ReactNode;
  brand?: boolean;
  onBrandPress?: () => void;
}) {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingTop: insets.top, backgroundColor: c.bg }]}>
      <View style={styles.inner}>
        <View style={[styles.side, { alignItems: 'flex-start' }]}>{left}</View>
        {brand ? (
          <Pressable
            onPress={onBrandPress}
            disabled={!onBrandPress}
            accessibilityRole="header"
            accessibilityLabel={title}
            style={({ pressed }) => [styles.brand, { opacity: pressed ? 0.6 : 1 }]}
          >
            <Logo size={28} />
            <Text style={[styles.brandText, { color: c.text }]} numberOfLines={1} maxFontSizeMultiplier={1.3}>
              {title}
            </Text>
          </Pressable>
        ) : (
          <Text style={[styles.title, { color: c.text }]} numberOfLines={1} accessibilityRole="header" maxFontSizeMultiplier={1.3}>
            {title}
          </Text>
        )}
        <View style={[styles.side, { alignItems: 'flex-end' }]}>{right}</View>
      </View>
    </View>
  );
}

export function HeaderIcon({
  name,
  onPress,
  onLongPress,
  label,
  text,
}: {
  name: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  onLongPress?: () => void;
  label: string;
  text?: string;
}) {
  const c = useTheme();
  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      delayLongPress={600}
      hitSlop={10}
      accessibilityLabel={label}
      style={({ pressed }) => [styles.icon, { opacity: pressed ? 0.5 : 1 }]}
    >
      <Ionicons name={name} size={text ? 16 : 22} color={c.text} />
      {text && (
        <Text style={{ color: c.text, fontSize: 13 }} maxFontSizeMultiplier={1.3}>
          {text}
        </Text>
      )}
    </Pressable>
  );
}

export function BackButton({ onPress }: { onPress: () => void }) {
  return <HeaderIcon name="arrow-back" onPress={onPress} label="Back" />;
}

const styles = StyleSheet.create({
  bar: {},
  inner: { height: 56, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12 },
  side: { width: 88 },
  title: { flex: 1, textAlign: 'center', fontSize: 15, fontWeight: '500' },
  brand: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  brandText: { fontSize: 17, fontWeight: '600', letterSpacing: 0.3 },
  icon: { flexDirection: 'row', alignItems: 'center', gap: 4, padding: 6 },
});
