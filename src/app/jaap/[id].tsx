import { AudioPlayer, useAudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { useKeepAwake } from 'expo-keep-awake';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  PanResponder,
  Platform,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { BottomSheet, SheetRow, SheetTab } from '@/components/BottomSheet';
import { useDialog } from '@/components/Dialog';
import { BackButton, Header, HeaderIcon } from '@/components/Header';
import { RollingNumber } from '@/components/RollingNumber';
import { fmt } from '@/lib/dates';
import { useT } from '@/lib/i18n';
import { useShake } from '@/lib/shake';
import { useStore } from '@/lib/store';
import { useTheme } from '@/lib/theme';
import { TextSize } from '@/lib/types';
import { useVolumeButtons, volumeButtonsSupported } from '@/lib/volumeButtons';

const TEXT_SIZES: Record<TextSize, number> = { small: 16, medium: 20, large: 26 };
/** Vertical distance (px) a swipe must travel to count. */
const SWIPE = 45;

function KeepAwake() {
  useKeepAwake();
  return null;
}

function play(p: AudioPlayer) {
  p.seekTo(0).catch(() => {});
  p.play();
}

export default function Jaap() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { mantras, settings, count, resetRound, deleteMantra, updateSettings } = useStore();
  const c = useTheme();
  const t = useT();
  const ask = useDialog();
  const { width } = useWindowDimensions();
  const m = mantras.find((x) => x.id === id);

  const bell = useAudioPlayer(require('../../../assets/sounds/bell.wav'));
  const tick = useAudioPlayer(require('../../../assets/sounds/tap.wav'));

  const [sheet, setSheet] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);
  const bannerTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Animation drivers.
  const [drag] = useState(() => new Animated.Value(0)); // live finger offset while swiping
  const [fullText, setFullText] = useState(false);
  const [ripple] = useState(() => new Animated.Value(1)); // ring at mala / target
  const [rippleBig, setRippleBig] = useState(false);

  // Tracks the count between re-renders so very fast taps never read a stale value.
  const countRef = useRef(m?.count ?? 0);
  useEffect(() => {
    countRef.current = m?.count ?? 0;
  }, [m?.count]);
  useEffect(
    () => () => {
      if (bannerTimer.current) clearTimeout(bannerTimer.current);
    },
    [],
  );

  // Gesture handlers call through this ref so they always see the latest closures.
  const handlers = useRef({ inc: () => {}, dec: () => {} });
  useEffect(() => {
    handlers.current = { inc: onInc, dec: onDec };
  });

  const [pan] = useState(() => {
    // Glide the number back to centre after a drag (no bounce).
    const settle = () =>
      Animated.timing(drag, { toValue: 0, duration: 260, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderMove: (_, g) => drag.setValue(g.dy),
      onPanResponderRelease: (_, g) => {
        const ady = Math.abs(g.dy);
        const adx = Math.abs(g.dx);
        if (ady < 10 && adx < 10) handlers.current.inc();
        else if (ady > adx && (ady > SWIPE || (ady > 20 && Math.abs(g.vy) > 0.5))) {
          if (g.dy < 0) handlers.current.inc();
          else handlers.current.dec();
        }
        settle();
      },
      onPanResponderTerminate: () => settle(),
    });
  });

  const active = !!m && !sheet;
  const volumeOn = settings.volumeButtons && volumeButtonsSupported && active;
  useVolumeButtons(volumeOn, () => onInc());
  useShake(settings.shake && active, () => onInc());

  if (!m) return <Redirect href="/" />;

  const haptic = (kind: 'tap' | 'undo' | 'mala' | 'goal') => {
    if (!settings.haptics || Platform.OS === 'web') return;
    if (kind === 'tap') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    else if (kind === 'undo') Haptics.selectionAsync();
    else if (kind === 'mala') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    else Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const showBanner = (msg: string) => {
    setBanner(msg);
    if (bannerTimer.current) clearTimeout(bannerTimer.current);
    bannerTimer.current = setTimeout(() => setBanner(null), 2200);
  };

  const fireRipple = (big: boolean) => {
    setRippleBig(big);
    ripple.stopAnimation();
    ripple.setValue(0);
    Animated.timing(ripple, { toValue: 1, duration: big ? 1100 : 800, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
  };

  function onInc() {
    if (!m) return;
    const next = countRef.current + 1;
    countRef.current = next;
    count(m.id, 1);

    const goal = m.target !== null && next === m.target;
    const mala = next % m.malaSize === 0;
    if (goal) {
      haptic('goal');
      fireRipple(true);
      showBanner(t('counter.targetDone', { n: fmt(m.target!) }));
    } else if (mala) {
      haptic('mala');
      fireRipple(false);
      showBanner(t('counter.malaDone', { n: next / m.malaSize }));
    } else {
      haptic('tap');
    }
    if ((goal || mala) && settings.bell) play(bell);
    else if (settings.tapSound) play(tick);
  }

  function onDec() {
    if (!m || countRef.current === 0) return;
    countRef.current -= 1;
    count(m.id, -1);
    haptic('undo');
  }

  /** Close the sheet first: two modals at once don't stack reliably (iOS especially). */
  const closeSheetThen = async (fn: () => void) => {
    setSheet(false);
    await new Promise((r) => setTimeout(r, 260));
    fn();
  };

  const onClear = () =>
    closeSheetThen(async () => {
      if (await ask({ message: t('confirm.reset') })) {
        countRef.current = 0;
        resetRound(m.id);
      }
    });

  const onDelete = () =>
    closeSheetThen(async () => {
      if (await ask({ message: t('confirm.delete', { name: m.name }) })) {
        deleteMantra(m.id);
        router.back();
      }
    });

  const inMala = m.count % m.malaSize;
  const malas = Math.floor(m.count / m.malaSize);
  const reached = m.target !== null && m.count >= m.target;
  const textSize = TEXT_SIZES[settings.textSize];
  const showText = settings.showText && !!m.text;
  const numberSize = Math.min(190, Math.floor((width - 32) / (fmt(m.count).length * 0.64)));
  // Long texts show their first lines here; the full text opens from the header.
  const maxLines = { small: 6, medium: 5, large: 4 }[settings.textSize];
  const longText = m.text.split('\n').length > maxLines || m.text.length > maxLines * 32;

  // The number follows the finger a little while dragging.
  const follow = drag.interpolate({ inputRange: [-300, 0, 300], outputRange: [-34, 0, 34], extrapolate: 'clamp' });
  const ringSize = Math.max(numberSize * 1.5, 180);

  return (
    <View style={[styles.root, { backgroundColor: c.bg }]}>
      {settings.keepAwake && <KeepAwake />}

      <Header
        title={m.name}
        left={<BackButton onPress={() => router.back()} />}
        right={
          sheet ? (
            <HeaderIcon name="close" label="Close options" onPress={() => setSheet(false)} />
          ) : (
            <View style={{ flexDirection: 'row' }}>
              {showText && longText && (
                <HeaderIcon name="document-text-outline" label={t('sheet.fullText')} onPress={() => setFullText(true)} />
              )}
              <HeaderIcon name="ellipsis-vertical" label="Options" onPress={() => setSheet(true)} />
            </View>
          )
        }
      />

      {/* Gesture area (everything, including the mantra text): tap or swipe up = +1, swipe down = −1. */}
      <View
        style={styles.tapArea}
        {...pan.panHandlers}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={`${m.name}: ${m.count}`}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }, { name: 'activate' }]}
        onAccessibilityAction={(e) => {
          if (e.nativeEvent.actionName === 'decrement') onDec();
          else onInc();
        }}
      >
        {showText && (
          <Text
            numberOfLines={maxLines}
            style={[styles.mantraText, { color: c.muted, fontSize: textSize, lineHeight: textSize * 1.6 }]}
          >
            {m.text}
          </Text>
        )}

        <View style={styles.center}>
          <Animated.View
            pointerEvents="none"
            style={[
              styles.ring,
              {
                width: ringSize,
                height: ringSize,
                borderRadius: ringSize / 2,
                borderColor: m.color,
                borderWidth: rippleBig ? 4 : 2,
                opacity: ripple.interpolate({ inputRange: [0, 0.15, 1], outputRange: [0, 0.7, 0] }),
                transform: [
                  { scale: ripple.interpolate({ inputRange: [0, 1], outputRange: [0.55, rippleBig ? 2.1 : 1.6] }) },
                ],
              },
            ]}
          />

          <Animated.View style={{ transform: [{ translateY: follow }] }}>
            <RollingNumber value={m.count} fontSize={numberSize} color={c.text} fontWeight="500" />
          </Animated.View>

          {m.target !== null && (
            <Text style={[styles.meta, { color: c.muted }]}>
              {t('counter.of', { target: fmt(m.target) })} ·{' '}
              {reached ? t('counter.complete') : t('counter.toGo', { n: fmt(m.target - m.count) })}
            </Text>
          )}
        </View>

        <View style={styles.footer}>
          <View style={styles.footerRow}>
            <Text style={{ color: c.muted, fontSize: 12 }}>
              📿 {t('counter.malaBead', { mala: malas + 1, bead: inMala, size: m.malaSize })}
            </Text>
            <Text style={{ color: c.muted, fontSize: 12 }}>
              {t('counter.doneLifetime', { n: malas, total: fmt(m.total) })}
            </Text>
          </View>
          <View style={[styles.track, { backgroundColor: c.border }]}>
            <View style={{ width: `${(inMala / m.malaSize) * 100}%`, height: '100%', backgroundColor: m.color }} />
          </View>
          <Text style={[styles.hint, { color: c.faint }]}>
            {volumeOn ? t('counter.volumeHint') : t('counter.tapHint')}
          </Text>
        </View>
      </View>

      {banner && (
        <View pointerEvents="none" style={[styles.banner, { backgroundColor: c.raised }]}>
          <Text style={[styles.bannerText, { color: c.text }]}>{banner}</Text>
        </View>
      )}

      <SheetTab onPress={() => setSheet(true)} />

      <BottomSheet visible={sheet} onClose={() => setSheet(false)}>
        <SheetRow icon={{ name: 'refresh' }} label={t('sheet.clear')} onPress={onClear} />
        <SheetRow icon={{ set: 'mci', name: 'numeric-negative-1' }} label={t('sheet.decrement')} onPress={() => onDec()} />
        <SheetRow
          icon={{ set: 'mci', name: settings.haptics ? 'vibrate' : 'vibrate-off' }}
          label={t('sheet.vibration')}
          value={settings.haptics}
          onValueChange={(v) => updateSettings({ haptics: v })}
        />
        <SheetRow
          icon={{ set: 'mci', name: 'screen-rotation' }}
          label={t('sheet.shake')}
          value={settings.shake}
          onValueChange={(v) => updateSettings({ shake: v })}
        />
        <SheetRow
          icon={{ name: 'notifications-outline' }}
          label={t('sheet.bell')}
          value={settings.bell}
          onValueChange={(v) => updateSettings({ bell: v })}
        />
        <SheetRow
          icon={{ name: 'musical-note-outline' }}
          label={t('sheet.tapSound')}
          value={settings.tapSound}
          onValueChange={(v) => updateSettings({ tapSound: v })}
        />
        {volumeButtonsSupported && (
          <SheetRow
            icon={{ name: 'volume-high-outline' }}
            label={t('sheet.volume')}
            value={settings.volumeButtons}
            onValueChange={(v) => updateSettings({ volumeButtons: v })}
          />
        )}
        {!!m.text && (
          <SheetRow
            icon={{ name: 'document-text-outline' }}
            label={t('sheet.text')}
            value={settings.showText}
            onValueChange={(v) => updateSettings({ showText: v })}
          />
        )}
        <SheetRow
          icon={{ name: 'sunny-outline' }}
          label={t('sheet.keepAwake')}
          value={settings.keepAwake}
          onValueChange={(v) => updateSettings({ keepAwake: v })}
        />
        <SheetRow
          icon={{ name: 'pencil-outline' }}
          label={t('sheet.edit')}
          onPress={() => {
            setSheet(false);
            router.push({ pathname: '/edit', params: { id: m.id } });
          }}
        />
        <SheetRow icon={{ name: 'trash' }} label={t('sheet.delete')} danger onPress={onDelete} />
      </BottomSheet>

      <BottomSheet visible={fullText} onClose={() => setFullText(false)} title={m.name}>
        <View style={[styles.fullTextBox, { width }]}>
          <Text selectable style={[styles.fullText, { color: c.text, fontSize: textSize, lineHeight: textSize * 1.7 }]}>
            {m.text}
          </Text>
        </View>
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  // touchAction stops the browser (web build) from hijacking vertical swipes as page scrolls.
  tapArea: { flex: 1, ...(Platform.OS === 'web' ? ({ touchAction: 'none', userSelect: 'none' } as object) : null) },
  mantraText: { textAlign: 'center', paddingHorizontal: 24, paddingTop: 8 },
  fullTextBox: { paddingHorizontal: 24, paddingVertical: 12 },
  fullText: { textAlign: 'center' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  ring: { position: 'absolute' },
  meta: { fontSize: 15, marginTop: 4 },
  footer: { paddingHorizontal: 20, gap: 8, paddingBottom: 12 },
  footerRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  track: { height: 3, borderRadius: 2, overflow: 'hidden' },
  hint: { textAlign: 'center', fontSize: 11 },
  banner: {
    position: 'absolute',
    top: 120,
    alignSelf: 'center',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 8,
  },
  bannerText: { fontSize: 14, fontWeight: '500' },
});
