import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EyeCount, EyeIcon } from '../components/Eye';
import { KeepToggle } from '../components/KeepToggle';
import { PrivacyLink } from '../components/PrivacyLink';
import { readPhone } from '../components/lessons/Joinish';
import { ACID, Button, DIM, INK, LINE, PANEL, PAPER, T } from '../components/ui';
import { LESSONS } from '../content/lessons.ts';
import { cityOf, clock, knownFrom } from '../content/signals.ts';
import { useStore } from '../state';

export default function Home() {
  const { started } = useStore();
  return <SafeAreaView style={{ flex: 1, backgroundColor: INK }}>{started ? <Lessons /> : <Promise />}</SafeAreaView>;
}

type Dispatch = ReturnType<typeof useStore>['dispatch'];
const openQuick = (dispatch: Dispatch) => {
  dispatch({ type: 'enter' });
  router.push('/quick');
};

function Promise() {
  const { dispatch } = useStore();
  return (
    <>
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 24, paddingVertical: 12, gap: 12, justifyContent: 'space-between' }}>
        <EyeIcon size={96} />
        <View style={{ gap: 14 }}>
          <T bold size="huge" accessibilityRole="header">This app tracks you.</T>
          <T size="mid">Not really. It shows what other apps can guess about you.</T>
          <Noticed />
          <T>Nothing leaves this phone.</T>
          <PrivacyLink />
        </View>
      </ScrollView>
      <View style={{ paddingHorizontal: 24, paddingVertical: 16, gap: 10 }}>
        <Button title="Try all seven apps" quiet fg={PAPER} onPress={() => dispatch({ type: 'start' })} />
        <Button title="Watch me for a minute" onPress={() => { dispatch({ type: 'start' }); openQuick(dispatch); }} />
      </View>
    </>
  );
}

/** The first surprise, before anything is tapped. */
function Noticed() {
  const [text] = useState(() => {
    const { phoneModel, timeZone } = readPhone();
    const time = `${clock(new Date().getHours())}${timeZone ? ` ${cityOf(timeZone)} time` : ''}`;
    return `Already noticed: ${phoneModel ? `${phoneModel}, ` : ''}${time}.`;
  });
  return <T bold size="mid" color={ACID}>{text}</T>;
}

function Lessons() {
  const { done, allDone, hasProfile, signals, dispatch } = useStore();
  const next = LESSONS.find((l) => !done.includes(l.id));
  return (
    <>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 12 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
          <T bold size="big" accessibilityRole="header" style={{ flex: 1 }}>{allDone ? 'We have enough.' : 'Seven harmless apps'}</T>
          <EyeCount />
        </View>
        {[...LESSONS].sort((a, b) => Number(done.includes(a.id)) - Number(done.includes(b.id))).map((l) => {
          const finished = done.includes(l.id);
          const open = !finished;
          const partly = !finished && knownFrom(l.id, signals); // from the one-minute version
          const up = l === next; // any app can be opened, but this one stands out
          return (
            <Pressable
              key={l.id}
              disabled={!open}
              accessibilityRole="button"
              accessibilityState={{ disabled: !open }}
              accessibilityLabel={`${l.app}, ${l.kind}. ${finished ? `Done. ${l.teaches}` : partly ? 'It knows a little. Open' : 'Open'}`}
              onPress={() => {
                dispatch({ type: 'enter', lesson: l.id });
                router.push({ pathname: '/lesson/[id]', params: { id: l.id } });
              }}
              style={({ pressed }) => ({
                flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, minHeight: 76, borderRadius: 18,
                backgroundColor: up ? l.color : PANEL, borderWidth: 1, borderColor: open ? l.color : LINE, opacity: pressed ? 0.8 : 1,
              })}>
              <T size="big" maxFontSizeMultiplier={1.3}>{l.emoji}</T>
              <View style={{ flex: 1 }}>
                <T bold color={up ? '#FFF' : undefined}>{l.app}</T>
                <T size="small" color={up ? '#FFF' : DIM}>{finished ? l.teaches : partly ? `${l.kind} · knows a little` : l.kind}</T>
              </View>
              {finished && <T bold color={ACID}>✓</T>}
              {up && <T bold color="#FFF">Open</T>}
            </Pressable>
          );
        })}
        <KeepToggle />
        <PrivacyLink />
      </ScrollView>
      <View style={{ paddingHorizontal: 20, paddingVertical: 12 }}>
        {hasProfile
          ? <Button title={allDone ? 'Meet you' : 'See my profile so far'} onPress={() => router.push('/finale')} />
          : <Button title="Short on time? One minute version" quiet fg={PAPER} onPress={() => openQuick(dispatch)} />}
      </View>
    </>
  );
}
