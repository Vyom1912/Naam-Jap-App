import Ionicons from '@expo/vector-icons/Ionicons';
import { ReactNode, useState } from 'react';
import { Animated, PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';

export interface SwipeAction {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  color: string;
  background: string;
  onPress: () => void;
}

const ACTION_W = 66;

/** Swipe left to reveal actions behind the row (Reset / Edit / Delete). */
export function SwipeRow({ actions, children }: { actions: SwipeAction[]; children: ReactNode }) {
  const width = actions.length * ACTION_W;
  const [x] = useState(() => new Animated.Value(0));
  const [open, setOpen] = useState(false);

  // Gesture state lives outside React state; it is only read inside gesture handlers.
  const [pan] = useState(() => {
    const g = { offset: 0, width };
    const snap = (toOpen: boolean) => {
      g.offset = toOpen ? -g.width : 0;
      setOpen(toOpen);
      Animated.spring(x, { toValue: g.offset, useNativeDriver: true, bounciness: 0, speed: 20 }).start();
    };
    const responder = PanResponder.create({
      // Claim only clearly horizontal drags so vertical list scrolling still works.
      onMoveShouldSetPanResponderCapture: (_, s) => Math.abs(s.dx) > 12 && Math.abs(s.dx) > Math.abs(s.dy) * 1.5,
      onPanResponderMove: (_, s) => x.setValue(Math.max(-g.width, Math.min(0, g.offset + s.dx))),
      onPanResponderRelease: (_, s) => {
        const v = g.offset + s.dx;
        snap(s.vx < -0.4 || (s.vx <= 0.4 && v < -g.width / 2));
      },
      onPanResponderTerminate: () => snap(g.offset < 0),
      onPanResponderTerminationRequest: () => false,
    });
    return { responder, snap };
  });
  const snap = pan.snap;

  return (
    <View style={styles.wrap}>
      <Animated.View
        style={[
          styles.actions,
          { width, opacity: x.interpolate({ inputRange: [-width, -1, 0], outputRange: [1, 1, 0] }) },
        ]}
      >
        {actions.map((a) => (
          <Pressable
            key={a.label}
            onPress={() => {
              snap(false);
              a.onPress();
            }}
            style={[styles.action, { backgroundColor: a.background }]}
            accessibilityLabel={a.label}
          >
            <Ionicons name={a.icon} size={20} color={a.color} />
            <Text style={{ color: a.color, fontSize: 12 }}>{a.label}</Text>
          </Pressable>
        ))}
      </Animated.View>
      <Animated.View style={{ transform: [{ translateX: x }] }} {...pan.responder.panHandlers}>
        {children}
        {open && <Pressable style={StyleSheet.absoluteFill} onPress={() => snap(false)} />}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { overflow: 'hidden' },
  actions: { position: 'absolute', right: 0, top: 0, bottom: 0, flexDirection: 'row' },
  action: { width: ACTION_W, alignItems: 'center', justifyContent: 'center', gap: 6 },
});
