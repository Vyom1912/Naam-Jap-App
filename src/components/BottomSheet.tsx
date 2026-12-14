import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { ComponentProps, ReactNode, useEffect, useState } from 'react';
import { Animated, Dimensions, Modal, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/lib/theme';

const SCREEN_H = Dimensions.get('window').height;

/** Slide-up sheet with a grey handle bar on top (tap the bar or outside to close). */
export function BottomSheet({
  visible,
  onClose,
  title,
  children,
}: {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
}) {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const [mounted, setMounted] = useState(visible);
  const [y] = useState(() => new Animated.Value(SCREEN_H));
  // Mount immediately when opened; unmount only after the close animation finishes.
  if (visible && !mounted) setMounted(true);

  useEffect(() => {
    if (visible) {
      Animated.timing(y, { toValue: 0, duration: 220, useNativeDriver: true }).start();
    } else {
      Animated.timing(y, { toValue: SCREEN_H, duration: 200, useNativeDriver: true }).start(() => setMounted(false));
    }
  }, [visible, y]);

  return (
    <Modal visible={mounted} transparent animationType="none" onRequestClose={onClose} statusBarTranslucent>
      <Pressable style={styles.backdrop} onPress={onClose} />
      <Animated.View style={[styles.sheet, { backgroundColor: c.sheet, transform: [{ translateY: y }] }]}>
        <Pressable onPress={onClose} style={[styles.handle, { backgroundColor: c.handle }]} accessibilityLabel="Close">
          <Ionicons name="caret-down" size={16} color={c.text} />
        </Pressable>
        {title && <Text style={[styles.title, { color: c.muted }]}>{title}</Text>}
        <ScrollView style={{ maxHeight: SCREEN_H * 0.7 }} contentContainerStyle={{ paddingBottom: insets.bottom + 8 }}>
          {children}
        </ScrollView>
      </Animated.View>
    </Modal>
  );
}

/** The collapsed grey tab at the bottom of a screen that opens a sheet. */
export function SheetTab({ onPress }: { onPress: () => void }) {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Pressable
      onPress={onPress}
      accessibilityLabel="Open options"
      style={[styles.tab, { backgroundColor: c.handle, paddingBottom: insets.bottom + 10 }]}
    >
      <Ionicons name="caret-up" size={16} color={c.text} />
    </Pressable>
  );
}

type IconSpec =
  | { set?: 'ion'; name: ComponentProps<typeof Ionicons>['name'] }
  | { set: 'mi'; name: ComponentProps<typeof MaterialIcons>['name'] };

/** One row in a sheet or settings list: icon, label, optional switch. */
export function SheetRow({
  icon,
  label,
  detail,
  onPress,
  value,
  onValueChange,
  danger,
  disabled,
  right,
}: {
  icon: IconSpec;
  label: string;
  detail?: string;
  onPress?: () => void;
  value?: boolean;
  onValueChange?: (v: boolean) => void;
  danger?: boolean;
  disabled?: boolean;
  right?: ReactNode;
}) {
  const c = useTheme();
  const color = danger ? c.danger : c.text;
  const toggle = onValueChange && !disabled ? () => onValueChange(!value) : undefined;
  return (
    <Pressable
      onPress={disabled ? undefined : onPress ?? toggle}
      style={({ pressed }) => [styles.row, { opacity: disabled ? 0.45 : pressed ? 0.6 : 1 }]}
    >
      {icon.set === 'mi' ? (
        <MaterialIcons name={icon.name} size={22} color={color} />
      ) : (
        <Ionicons name={icon.name} size={21} color={color} />
      )}
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ color, fontSize: 15 }}>{label}</Text>
        {detail && <Text style={{ color: c.muted, fontSize: 12 }}>{detail}</Text>}
      </View>
      {right}
      {onValueChange && (
        <Switch
          value={!!value}
          disabled={disabled}
          onValueChange={onValueChange}
          thumbColor={value ? '#FFFFFF' : c.dark ? '#9A9A9A' : '#FFFFFF'}
          trackColor={{ true: c.dark ? '#000000' : c.primary, false: c.track }}
          ios_backgroundColor={c.track}
        />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)' },
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, borderTopLeftRadius: 16, borderTopRightRadius: 16, overflow: 'hidden' },
  handle: { height: 40, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 12, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.6, paddingHorizontal: 20, paddingTop: 14, paddingBottom: 4 },
  tab: { alignItems: 'center', paddingTop: 10, borderTopLeftRadius: 16, borderTopRightRadius: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 18, paddingHorizontal: 20, paddingVertical: 13, minHeight: 52 },
});
