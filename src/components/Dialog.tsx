import { createContext, ReactNode, useCallback, useContext, useRef, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useT } from '@/lib/i18n';
import { useTheme } from '@/lib/theme';

interface DialogOptions {
  title?: string;
  message: string;
  okText?: string;
  /** Pass null to show only the OK button. */
  cancelText?: string | null;
}

type Ask = (o: DialogOptions) => Promise<boolean>;

const Ctx = createContext<Ask | null>(null);

/** Material-style confirmation dialog, the same on Android and iOS. */
export function DialogProvider({ children }: { children: ReactNode }) {
  const c = useTheme();
  const t = useT();
  const [opts, setOpts] = useState<DialogOptions | null>(null);
  const resolver = useRef<((v: boolean) => void) | null>(null);

  const ask = useCallback<Ask>(
    (o) =>
      new Promise<boolean>((resolve) => {
        resolver.current = resolve;
        setOpts(o);
      }),
    [],
  );

  const close = (v: boolean) => {
    resolver.current?.(v);
    resolver.current = null;
    setOpts(null);
  };

  const cancelText = opts?.cancelText === undefined ? t('common.cancel') : opts.cancelText;

  return (
    <Ctx.Provider value={ask}>
      {children}
      <Modal visible={!!opts} transparent animationType="fade" onRequestClose={() => close(false)} statusBarTranslucent>
        <Pressable style={styles.backdrop} onPress={() => close(false)}>
          <Pressable style={[styles.card, { backgroundColor: c.dialog }]} onPress={() => {}}>
            <Text style={[styles.title, { color: c.dialogText }]}>{opts?.title ?? t('confirm.title')}</Text>
            <Text style={[styles.message, { color: c.dialogText }]}>{opts?.message}</Text>
            <View style={styles.actions}>
              {cancelText !== null && (
                <Pressable onPress={() => close(false)} hitSlop={8} style={styles.btn}>
                  <Text style={[styles.btnText, { color: c.dialogAccent }]}>{cancelText.toUpperCase()}</Text>
                </Pressable>
              )}
              <Pressable onPress={() => close(true)} hitSlop={8} style={styles.btn}>
                <Text style={[styles.btnText, { color: c.dialogAccent }]}>
                  {(opts?.okText ?? t('common.ok')).toUpperCase()}
                </Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </Ctx.Provider>
  );
}

export function useDialog(): Ask {
  const ask = useContext(Ctx);
  if (!ask) throw new Error('useDialog must be used inside DialogProvider');
  return ask;
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', alignItems: 'center', justifyContent: 'center', padding: 32 },
  card: { width: '100%', maxWidth: 340, borderRadius: 24, paddingTop: 22, paddingHorizontal: 22, paddingBottom: 12 },
  title: { fontSize: 22, marginBottom: 14 },
  message: { fontSize: 14, lineHeight: 20, opacity: 0.85 },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8, marginTop: 18 },
  btn: { paddingHorizontal: 14, paddingVertical: 10 },
  btnText: { fontSize: 14, fontWeight: '600', letterSpacing: 0.6 },
});
