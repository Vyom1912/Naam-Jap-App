import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, Text, TextStyle, View } from 'react-native';
import { fmt } from '@/lib/dates';

type Dir = 1 | -1;

/** easeOutQuint-like curve. */
const EASE = Easing.bezier(0.22, 1, 0.36, 1);
const DURATION = 320;

interface Props {
  value: number;
  fontSize: number;
  color: string;
  fontWeight?: TextStyle['fontWeight'];
}

/**
 * Odometer-style number. Each character sits in its own clipped window; when a
 * character changes, the old one rolls out and the new one springs in.
 * Counting up rolls upward, counting down rolls downward, and when several
 * digits change at once they cascade from right to left.
 */
export function RollingNumber({ value, fontSize, color, fontWeight = '300' }: Props) {
  // Derived state: remember the previous text so each slot knows what it is replacing.
  const [s, setS] = useState({ value, text: fmt(value), prevText: fmt(value), dir: 1 as Dir });
  if (s.value !== value) {
    setS({ value, text: fmt(value), prevText: s.text, dir: value > s.value ? 1 : -1 });
  }

  const chars = s.text.split('');
  const n = chars.length;
  const grew = s.prevText !== s.text ? s.prevText.length : n;
  const height = Math.round(fontSize * 1.18);

  // Slots are keyed by position from the right, so the units digit is always the same slot.
  const slots = [];
  for (let i = n - 1; i >= 0; i--) {
    slots.push(
      <Slot
        key={`p${i}`}
        char={chars[n - 1 - i]}
        enter={i >= grew}
        dir={s.dir}
        delay={i * 35}
        fontSize={fontSize}
        height={height}
        color={color}
        fontWeight={fontWeight}
      />,
    );
  }

  return (
    <View
      style={styles.row}
      accessible
      accessibilityRole="text"
      accessibilityLabel={String(value)}
      accessibilityLiveRegion="polite"
    >
      {slots}
    </View>
  );
}

function Slot({
  char,
  enter,
  dir,
  delay,
  fontSize,
  height,
  color,
  fontWeight,
}: {
  char: string;
  /** True when this slot is new (e.g. 9 → 10): roll the character in on mount. */
  enter: boolean;
  dir: Dir;
  delay: number;
  fontSize: number;
  height: number;
  color: string;
  fontWeight: TextStyle['fontWeight'];
}) {
  const [s, setS] = useState({ char, prev: enter ? '' : (null as string | null), dir, n: enter ? 1 : 0 });
  if (s.char !== char) setS({ char, prev: s.char, dir, n: s.n + 1 });

  // p drives one roll from 0 to 1. The other values set where each glyph starts and ends,
  // so an interrupted roll (fast tapping) continues smoothly instead of snapping.
  const [p] = useState(() => new Animated.Value(enter ? 0 : 1));
  const [fromY] = useState(() => new Animated.Value(0)); // outgoing glyph start offset
  const [fromO] = useState(() => new Animated.Value(1)); // outgoing glyph start opacity
  const [outEnd] = useState(() => new Animated.Value(0)); // outgoing glyph end offset
  const [inStart] = useState(() => new Animated.Value(enter ? dir * height * 0.75 : 0)); // incoming start offset
  const [inO0] = useState(() => new Animated.Value(0)); // incoming start opacity
  const [inORest] = useState(() => new Animated.Value(1)); // 1 - inO0
  const run = useRef({ start: 0, duration: DURATION, inStart: 0, inO0: 0, running: false });
  const travel = height * 0.75;

  useEffect(() => {
    if (s.n === 0) return;
    const r = run.current;
    // Fast tapping: the previous roll hasn't landed yet. Use a shorter, quicker roll and keep
    // the new digit mostly visible so the number always stays readable.
    const fast = r.running;
    if (fast) {
      const v = EASE(Math.min(1, Math.max(0, (Date.now() - r.start) / r.duration)));
      fromY.setValue(r.inStart * (1 - v));
      fromO.setValue(r.inO0 + (1 - r.inO0) * Math.min(1, v / 0.7));
    } else {
      fromY.setValue(0);
      fromO.setValue(1);
    }
    const k = fast ? 0.4 : 1;
    r.inStart = s.dir * travel * k;
    r.inO0 = fast ? 0.5 : 0;
    r.duration = fast ? 180 : DURATION;
    inStart.setValue(r.inStart);
    inO0.setValue(r.inO0);
    inORest.setValue(1 - r.inO0);
    outEnd.setValue(-s.dir * travel * k);

    p.stopAnimation();
    p.setValue(0);
    const wait = fast ? 0 : delay;
    r.start = Date.now() + wait;
    r.running = true;
    Animated.sequence([
      Animated.delay(wait),
      // Smooth ease-out glide: fast start, soft landing, no overshoot.
      Animated.timing(p, { toValue: 1, duration: r.duration, easing: EASE, useNativeDriver: true }),
    ]).start(({ finished }) => {
      if (finished) r.running = false;
    });
  }, [s.n, s.dir, delay, p, fromY, fromO, outEnd, inStart, inO0, inORest, travel]);
  const textStyle: TextStyle = {
    fontSize,
    lineHeight: height,
    color,
    fontWeight,
    fontVariant: ['tabular-nums'],
    includeFontPadding: false,
    textAlign: 'center',
  };

  const remaining = p.interpolate({ inputRange: [0, 1], outputRange: [1, 0], extrapolate: 'clamp' });
  const incoming = {
    opacity: Animated.add(
      inO0,
      Animated.multiply(inORest, p.interpolate({ inputRange: [0, 0.7], outputRange: [0, 1], extrapolate: 'clamp' })),
    ),
    transform: [{ translateY: Animated.multiply(inStart, remaining) }],
  };
  const outgoing = {
    opacity: Animated.multiply(fromO, p.interpolate({ inputRange: [0, 0.6], outputRange: [1, 0], extrapolate: 'clamp' })),
    transform: [{ translateY: Animated.add(Animated.multiply(fromY, remaining), Animated.multiply(outEnd, p)) }],
  };

  // Invisible sizer keeps every digit slot the same width (tabular digits).
  const sizer = /\d/.test(char) ? '0' : char;

  return (
    <View style={{ height, overflow: 'hidden', justifyContent: 'center' }}>
      <Text allowFontScaling={false} style={[textStyle, { opacity: 0 }]}>{sizer}</Text>
      {s.prev !== null && s.n > 0 && (
        <Animated.Text allowFontScaling={false} style={[textStyle, styles.abs, outgoing]}>{s.prev}</Animated.Text>
      )}
      <Animated.Text allowFontScaling={false} style={[textStyle, styles.abs, s.n > 0 ? incoming : null]}>{s.char}</Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', ...(Platform.OS === 'web' ? { userSelect: 'none' as const } : null) },
  abs: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    ...(Platform.OS === 'android' ? { textAlignVertical: 'center' as const } : null),
  },
});
