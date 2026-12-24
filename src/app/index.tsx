import { router } from 'expo-router';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EyeButton, EyeIcon } from '../components/Eye';
import { ACID, Button, DIM, INK, LINE, PANEL, T } from '../components/ui';
import { LESSONS } from '../content/lessons.ts';
import { useStore } from '../state';

export default function Home() {
  const { started } = useStore();
  return <SafeAreaView style={{ flex: 1, backgroundColor: INK }}>{started ? <Lessons /> : <Promise />}</SafeAreaView>;
}

function Promise() {
  const { dispatch } = useStore();
  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 24, gap: 20, justifyContent: 'space-between' }}>
      <EyeIcon size={120} />
      <View style={{ gap: 14 }}>
        <T bold size="huge" accessibilityRole="header">This app tracks you.</T>
        <T size="mid">Not really. It shows what other apps can work out about you from almost nothing.</T>
        <T size="mid">Everything stays on this phone. Nothing is saved. Close the app and it forgets you.</T>
      </View>
      <Button title="Go on, watch me" onPress={() => dispatch({ type: 'start' })} />
    </ScrollView>
  );
}

function Lessons() {
  const { done, allDone } = useStore();
  const next = LESSONS.find((l) => !done.includes(l.id));
  return (
    <ScrollView contentContainerStyle={{ padding: 20, gap: 12 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
        <T bold size="big" accessibilityRole="header" style={{ flex: 1 }}>{allDone ? 'We have enough.' : 'Six harmless apps'}</T>
        <EyeButton />
      </View>
      {LESSONS.map((l) => {
        const finished = done.includes(l.id);
        const open = l === next;
        return (
          <Pressable
            key={l.id}
            disabled={!open}
            accessibilityRole="button"
            accessibilityState={{ disabled: !open }}
            accessibilityLabel={`${l.app}, ${l.kind}. ${finished ? `Done. ${l.teaches}` : open ? 'Open' : 'Locked'}`}
            onPress={() => router.push({ pathname: '/lesson/[id]', params: { id: l.id } })}
            style={({ pressed }) => ({
              flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, minHeight: 76, borderRadius: 18,
              backgroundColor: open ? l.color : PANEL, borderWidth: 1, borderColor: open ? l.color : LINE, opacity: pressed ? 0.8 : 1,
            })}>
            <T size="big" maxFontSizeMultiplier={1.3}>{open || finished ? l.emoji : '🔒'}</T>
            <View style={{ flex: 1 }}>
              <T bold color={open ? '#FFF' : undefined}>{l.app}</T>
              <T size="small" color={open ? '#FFF' : DIM}>{finished ? l.teaches : l.kind}</T>
            </View>
            {finished && <T bold color={ACID}>✓</T>}
            {open && <T bold color="#FFF">Open</T>}
          </Pressable>
        );
      })}
      {allDone && <Button title="Meet you" onPress={() => router.push('/finale')} />}
    </ScrollView>
  );
}
