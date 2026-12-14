import Constants, { ExecutionEnvironment } from 'expo-constants';
import { useEffect, useRef } from 'react';
import { Platform } from 'react-native';
import type { VolumeManager as VM } from 'react-native-volume-manager';

/** Volume-button counting needs native code, so it is unavailable in Expo Go and on web. */
export const volumeButtonsSupported =
  Platform.OS !== 'web' && Constants.executionEnvironment !== ExecutionEnvironment.StoreClient;

let manager: typeof VM | null = null;
if (volumeButtonsSupported) {
  try {
    // Loaded lazily so Expo Go never touches the missing native module.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    manager = (require('react-native-volume-manager') as { VolumeManager: typeof VM }).VolumeManager;
  } catch {
    manager = null;
  }
}

/**
 * Calls onPress whenever a hardware volume button is pressed while `enabled`.
 * After each press the volume is put back, so the phone's volume never drifts
 * and the buttons never get stuck at min or max.
 */
export function useVolumeButtons(enabled: boolean, onPress: () => void) {
  const cb = useRef(onPress);
  useEffect(() => {
    cb.current = onPress;
  });

  useEffect(() => {
    const vm = manager;
    if (!enabled || !vm) return;
    let cancelled = false;
    let sub: { remove: () => void } | null = null;
    let base = 0.5;

    (async () => {
      try {
        if (Platform.OS === 'ios') {
          await vm.enable(true);
          await vm.setActive(true);
        }
        await vm.showNativeVolumeUI({ enabled: false });
        const { volume } = await vm.getVolume();
        // Keep away from the ends so both buttons always register a change.
        base = volume <= 0.1 || volume >= 0.9 ? 0.5 : volume;
        if (base !== volume) await vm.setVolume(base, { showUI: false });
        if (cancelled) return;
        sub = vm.addVolumeListener(({ volume: v }) => {
          // Our own reset fires the listener too; ignore it.
          if (Math.abs(v - base) < 0.02) return;
          cb.current();
          vm.setVolume(base, { showUI: false }).catch(() => {});
        });
      } catch {
        // Native module missing or OS refused; tap counting still works.
      }
    })();

    return () => {
      cancelled = true;
      sub?.remove();
      vm.showNativeVolumeUI({ enabled: true }).catch(() => {});
    };
  }, [enabled]);
}
