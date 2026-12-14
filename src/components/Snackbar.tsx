import { createContext, ReactNode, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/lib/theme';

interface SnackOptions {
  message: string;
  action?: { label: string; onPress: () => void };
  /** ms before it hides itself. */
  duration?: number;
}

type Show = (o: SnackOptions) => void;

const Ctx = createContext<Show | null>(null);

/** Material-style snackbar at the bottom of the screen (used for "Undo"). */
export function SnackbarProvider({ children }: { children: ReactNode }) {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const [snack, setSnack] = useState<(SnackOptions & { key: number }) | null>(null);
  const [anim] = useState(() => new Animated.Value(0));
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const hide = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    Animated.timing(anim, { toValue: 0, duration: 180, useNativeDriver: true }).start(({ finished }) => {
      if (finished) setSnack(null);
    });
  }, [anim]);

  const show = useCallback<Show>(
    (o) => {
      if (timer.current) clearTimeout(timer.current);
      setSnack({ ...o, key: Date.now() });
      anim.setValue(0);
      Animated.timing(anim, { toValue: 1, duration: 220, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
      timer.current = setTimeout(hide, o.duration ?? 5000);
    },
    [anim, hide],
  );

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  return (
    <Ctx.Provider value={show}>
      {children}
      {snack && (
        <Animated.View
          key={snack.key}
          accessibilityLiveRegion="polite"
          style={[
            styles.bar,
            {
              backgroundColor: c.dark ? '#E6E1E5' : '#313033',
              bottom: insets.bottom + 24,
              opacity: anim,
              transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }],
            },
          ]}
        >
          <Text style={[styles.text, { color: c.dark ? '#1C1B1F' : '#F4EFF4' }]} numberOfLines={2}>
            {snack.message}
          </Text>
          {snack.action && (
            <Pressable
              hitSlop={8}
              onPress={() => {
                snack.action?.onPress();
                hide();
              }}
              style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1, paddingHorizontal: 8, paddingVertical: 6 })}
            >
              <Text style={[styles.action, { color: c.dark ? c.dialogAccent : '#D0BCFF' }]}>
                {snack.action.label.toUpperCase()}
              </Text>
            </Pressable>
          )}
        </Animated.View>
      )}
    </Ctx.Provider>
  );
}

export function useSnackbar(): Show {
  const s = useContext(Ctx);
  if (!s) throw new Error('useSnackbar must be used inside SnackbarProvider');
  return s;
}

const styles = StyleSheet.create({
  // Leaves room on the right for the home screen's add button.
  bar: {
    position: 'absolute',
    left: 12,
    right: 88,
    minHeight: 48,
    borderRadius: 4,
    paddingLeft: 16,
    paddingRight: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  text: { flex: 1, fontSize: 14, paddingVertical: 12 },
  action: { fontSize: 14, fontWeight: '600', letterSpacing: 0.5 },
});
