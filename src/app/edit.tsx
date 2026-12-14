import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDialog } from '@/components/Dialog';
import { BackButton, Header, HeaderIcon } from '@/components/Header';
import { useT } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { MANTRA_COLORS, useTheme } from '@/lib/theme';

const MALA_PRESETS = [27, 54, 108];

export default function Edit() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { mantras, addMantra, updateMantra } = useStore();
  const c = useTheme();
  const t = useT();
  const ask = useDialog();
  const insets = useSafeAreaInsets();
  const existing = id ? mantras.find((m) => m.id === id) : undefined;

  const [name, setName] = useState(existing?.name ?? '');
  const [value, setValue] = useState(String(existing?.count ?? 0));
  const [target, setTarget] = useState(String(existing?.target ?? 0));
  const [malaSize, setMalaSize] = useState(String(existing?.malaSize ?? 108));
  const [dailyGoal, setDailyGoal] = useState(String(existing?.dailyGoal ?? 0));
  const [text, setText] = useState(existing?.text ?? '');
  const [color, setColor] = useState(existing?.color ?? MANTRA_COLORS[mantras.length % MANTRA_COLORS.length]);

  const num = (s: string) => {
    const n = parseInt(s, 10);
    return Number.isFinite(n) && n > 0 ? n : 0;
  };

  const save = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      ask({ title: t('edit.nameNeeded'), message: t('edit.nameNeededBody'), cancelText: null });
      return;
    }
    const input = {
      name: trimmed,
      text: text.trim(),
      count: num(value),
      target: num(target) || null,
      malaSize: num(malaSize) || 108,
      dailyGoal: num(dailyGoal) || null,
      color,
    };
    if (existing) {
      updateMantra(existing.id, input);
      router.back();
    } else {
      const newId = addMantra(input);
      router.replace(`/jaap/${newId}`);
    }
  };

  const digits = (set: (s: string) => void) => (v: string) => set(v.replace(/[^0-9]/g, ''));

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <Header
        title={existing ? t('edit.editTitle') : t('edit.newTitle')}
        left={<BackButton onPress={() => router.back()} />}
        right={<HeaderIcon name="save" label={t('common.save')} onPress={save} />}
      />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 18, paddingTop: 8, gap: 22, paddingBottom: insets.bottom + 40 }}
          keyboardShouldPersistTaps="handled"
        >
          {!existing && (
            <Pressable
              onPress={() => router.push('/library')}
              style={({ pressed }) => [styles.libraryRow, { backgroundColor: c.card, opacity: pressed ? 0.7 : 1 }]}
            >
              <Ionicons name="book-outline" size={20} color={c.text} />
              <Text style={{ color: c.text, fontSize: 15, flex: 1 }}>{t('edit.fromLibrary')}</Text>
              <Ionicons name="chevron-forward" size={18} color={c.muted} />
            </Pressable>
          )}

          <Field label={t('edit.title')} value={name} onChangeText={setName} placeholder={t('edit.namePh')} />
          <Field label={t('edit.value')} value={value} onChangeText={digits(setValue)} keyboardType="number-pad" />

          <Text style={[styles.section, { color: c.text }]}>{t('edit.advanced')}</Text>

          <View style={{ gap: 6 }}>
            <Field label={t('edit.targetOpt')} value={target} onChangeText={digits(setTarget)} keyboardType="number-pad" />
            <Text style={[styles.help, { color: c.muted }]}>{t('edit.targetHelp')}</Text>
            <Presets values={[108, 1008, 1728, 11000]} selected={target} onSelect={setTarget} />
          </View>

          <View style={{ gap: 6 }}>
            <Field label={t('edit.dailyGoal')} value={dailyGoal} onChangeText={digits(setDailyGoal)} keyboardType="number-pad" />
            <Text style={[styles.help, { color: c.muted }]}>{t('edit.dailyGoalHelp')}</Text>
            <Presets values={[108, 1080, 1728, 10000]} selected={dailyGoal} onSelect={setDailyGoal} />
          </View>

          <View style={{ gap: 6 }}>
            <Field label={t('edit.mala')} value={malaSize} onChangeText={digits(setMalaSize)} keyboardType="number-pad" />
            <Presets values={MALA_PRESETS} selected={malaSize} onSelect={setMalaSize} />
          </View>

          <Field
            label={t('edit.description')}
            value={text}
            onChangeText={setText}
            placeholder={t('edit.textPh')}
            multiline
            style={{ minHeight: 90, textAlignVertical: 'top' }}
          />

          <View style={{ gap: 10 }}>
            <Text style={[styles.label, { color: c.muted }]}>{t('edit.colour')}</Text>
            <View style={styles.swatches}>
              {MANTRA_COLORS.map((col) => (
                <Pressable
                  key={col}
                  onPress={() => setColor(col)}
                  accessibilityLabel={`Colour ${col}`}
                  style={[styles.swatch, { backgroundColor: col, borderColor: color === col ? c.text : 'transparent' }]}
                >
                  {color === col && <Ionicons name="checkmark" size={16} color="#fff" />}
                </Pressable>
              ))}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

/** Label above, text below, single underline — like a Material "standard" text field. */
function Field({ label, style, ...props }: TextInputProps & { label: string }) {
  const c = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <View>
      <Text style={[styles.label, { color: focused ? c.text : c.muted }]}>{label}</Text>
      <TextInput
        {...props}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholderTextColor={c.faint}
        style={[
          styles.input,
          { color: c.text, borderBottomColor: focused ? c.text : c.faint, borderBottomWidth: focused ? 2 : 1 },
          style,
        ]}
      />
    </View>
  );
}

function Presets({ values, selected, onSelect }: { values: number[]; selected: string; onSelect: (v: string) => void }) {
  const c = useTheme();
  return (
    <View style={styles.presets}>
      {values.map((v) => {
        const on = String(v) === selected;
        return (
          <Pressable
            key={v}
            onPress={() => onSelect(String(v))}
            style={[styles.preset, { backgroundColor: on ? c.text : c.raised }]}
          >
            <Text style={{ color: on ? c.bg : c.text, fontSize: 13 }}>{v.toLocaleString('en-IN')}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  libraryRow: { flexDirection: 'row', alignItems: 'center', gap: 14, borderRadius: 6, padding: 14 },
  label: { fontSize: 11 },
  input: { fontSize: 16, paddingVertical: 6, paddingHorizontal: 0 },
  section: { fontSize: 20, marginTop: 10 },
  help: { fontSize: 11, fontStyle: 'italic', lineHeight: 15 },
  presets: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  preset: { borderRadius: 6, paddingHorizontal: 12, paddingVertical: 6 },
  swatches: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  swatch: { width: 34, height: 34, borderRadius: 17, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
});
