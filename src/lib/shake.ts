import { Accelerometer } from 'expo-sensors';
import { useEffect, useRef } from 'react';
import { Platform } from 'react-native';

const THRESHOLD = 1.9; // in g; resting is ~1.0
const COOLDOWN_MS = 700;

/** Calls onShake on a firm shake while `enabled`. */
export function useShake(enabled: boolean, onShake: () => void) {
  const cb = useRef(onShake);
  useEffect(() => {
    cb.current = onShake;
  });

  useEffect(() => {
    if (!enabled || Platform.OS === 'web') return;
    let last = 0;
    Accelerometer.setUpdateInterval(80);
    const sub = Accelerometer.addListener(({ x, y, z }) => {
      const g = Math.sqrt(x * x + y * y + z * z);
      const now = Date.now();
      if (g > THRESHOLD && now - last > COOLDOWN_MS) {
        last = now;
        cb.current();
      }
    });
    return () => sub.remove();
  }, [enabled]);
}
