import { Ionicons } from '@expo/vector-icons';
import { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/lib/theme';

/** Flat top bar: left action, centred small title, right action. */
export function Header({ title, left, right }: { title?: string; left?: ReactNode; right?: ReactNode }) {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingTop: insets.top, backgroundColor: c.bg }]}>
      <View style={styles.inner}>
        <View style={[styles.side, { alignItems: 'flex-start' }]}>{left}</View>
        <Text style={[styles.title, { color: c.text }]} numberOfLines={1}>
          {title}
        </Text>
        <View style={[styles.side, { alignItems: 'flex-end' }]}>{right}</View>
      </View>
    </View>
  );
}

export function HeaderIcon({
  name,
  onPress,
  label,
  text,
}: {
  name: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  label: string;
  text?: string;
}) {
  const c = useTheme();
  return (
    <Pressable
      onPress={onPress}
      hitSlop={10}
      accessibilityLabel={label}
      style={({ pressed }) => [styles.icon, { opacity: pressed ? 0.5 : 1 }]}
    >
      <Ionicons name={name} size={text ? 16 : 22} color={c.text} />
      {text && <Text style={{ color: c.text, fontSize: 13 }}>{text}</Text>}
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
  icon: { flexDirection: 'row', alignItems: 'center', gap: 4, padding: 6 },
});
