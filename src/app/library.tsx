import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BackButton, Header } from '@/components/Header';
import { useT } from '@/lib/i18n';
import { LIBRARY, LibraryItem } from '@/lib/library';
import { useStore } from '@/lib/store';
import { useTheme } from '@/lib/theme';

export default function Library() {
  const { mantras, addMantra } = useStore();
  const c = useTheme();
  const t = useT();
  const insets = useSafeAreaInsets();
  const added = new Set(mantras.map((m) => m.name));

  const add = (item: LibraryItem) => {
    const { about: _about, ...input } = item;
    addMantra(input);
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <Header title={t('library.title')} left={<BackButton onPress={() => router.back()} />} />
      <FlatList
        data={LIBRARY}
        keyExtractor={(i) => i.name}
        contentContainerStyle={{ paddingHorizontal: 6, gap: 6, paddingBottom: insets.bottom + 24 }}
        ListHeaderComponent={
          <Text style={{ color: c.muted, fontSize: 12, textAlign: 'center', paddingVertical: 8 }}>{t('library.sub')}</Text>
        }
        renderItem={({ item }) => {
          const isAdded = added.has(item.name);
          return (
            <Pressable
              onPress={() => !isAdded && add(item)}
              style={({ pressed }) => [styles.card, { backgroundColor: c.card, opacity: pressed && !isAdded ? 0.7 : 1 }]}
            >
              <View style={[styles.dot, { backgroundColor: item.color }]} />
              <View style={{ flex: 1, gap: 3 }}>
                <Text style={{ color: c.text, fontSize: 15 }}>{item.name}</Text>
                <Text style={{ color: c.muted, fontSize: 13 }} numberOfLines={1}>
                  {item.text.split('\n').find((l) => l && !l.startsWith('॥')) ?? item.about}
                </Text>
                <Text style={{ color: c.faint, fontSize: 11 }}>{item.about}</Text>
              </View>
              <View style={[styles.addBtn, { backgroundColor: c.raised }]}>
                <Ionicons name={isAdded ? 'checkmark' : 'add'} size={22} color={isAdded ? item.color : c.text} />
              </View>
            </Pressable>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 4 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  addBtn: { width: 44, height: 44, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
});
