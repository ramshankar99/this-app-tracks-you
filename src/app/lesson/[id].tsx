import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GuessRow, TopBar } from '../../components/Eye';
import { NotedChip } from '../../components/NotedChip';
import { Askish } from '../../components/lessons/Askish';
import { Buyish } from '../../components/lessons/Buyish';
import { Joinish } from '../../components/lessons/Joinish';
import { Peoplish } from '../../components/lessons/Peoplish';
import { Scrollish } from '../../components/lessons/Scrollish';
import { Snapish } from '../../components/lessons/Snapish';
import { Dateish } from '../../components/lessons/Dateish';
import { Fitish } from '../../components/lessons/Fitish';
import { Mapish } from '../../components/lessons/Mapish';
import { Button, DIM, INK, PAPER, T } from '../../components/ui';
import { LESSONS, type Lesson } from '../../content/lessons.ts';
import type { SignalId } from '../../content/signals.ts';
import { useStore } from '../../state';

const APPS = [Joinish, Scrollish, Mapish, Buyish, Dateish, Fitish, Snapish, Peoplish, Askish];
const LAST: SignalId[] = ['signIn', 'likes', 'sat', 'timer', 'energy', 'goal', 'faces', 'closest', 'nightAsk'];

export default function LessonScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { started, before } = useStore();
  const [entered] = useState(before !== null); // opened from inside the app, not by a stray link
  const lesson = LESSONS.find((l) => l.id === Number(id));
  if (!lesson || !started || !entered) return <Redirect href="/" />;
  return <Playing lesson={lesson} />;
}

function Playing({ lesson }: { lesson: Lesson }) {
  const { signals, queue, dispatch } = useStore();
  const [finished, setFinished] = useState(false);
  const App = APPS[lesson.id - 1];

  // Leaving early, by any route, forgets this lesson. The reducer ignores it once the lesson is done.
  useEffect(() => () => dispatch({ type: 'leave' }), [dispatch]);

  // The last answer can arrive a moment after finish(), so wait for it as well as for the chips.
  const summary = finished && queue.length === 0 && signals[LAST[lesson.id - 1]] !== undefined;

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1, backgroundColor: INK }}>
      <TopBar exit={summary ? undefined : { label: `Exit ${lesson.app}`, onPress: () => router.back() }} />
      {summary ? <KnowsNow lesson={lesson} /> : (
        <View style={{ flex: 1 }} pointerEvents={finished ? 'none' : 'auto'}>
          <App finish={() => setFinished(true)} />
        </View>
      )}
      <NotedChip />
    </SafeAreaView>
  );
}

function KnowsNow({ lesson }: { lesson: Lesson }) {
  const { guesses, told, dispatch } = useStore();
  // Fixed on arrival, so the list does not empty while the screen slides away.
  const [fresh] = useState(() => guesses.filter((g) => !told.includes(g.id) && g.from.includes(lesson.id)));
  const shown = fresh.slice(0, 3);
  const finish = () => dispatch({ type: 'finish', lesson: lesson.id, told: fresh.map((g) => g.id) });
  const more = fresh.length - shown.length;
  return (
    <SafeAreaView edges={['bottom']} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
        <T bold size="huge" accessibilityRole="header">What it knows now</T>
        {shown.length ? shown.map((g) => <GuessRow key={g.id} guess={g.guess} because={g.because} confidence={g.confidence} />) : <T>Nothing new. Suspicious.</T>}
        {more > 0 && <T color={DIM}>{`Plus ${more} more. Tap the Eye.`}</T>}
        <T bold size="mid" style={{ marginTop: 12 }}>{lesson.teaches}</T>
      </ScrollView>
      <View style={{ padding: 20, gap: 10 }}>
        <Button title="See my profile so far" quiet fg={PAPER} onPress={() => { finish(); router.dismissTo('/finale'); }} />
        <Button title="Continue" onPress={() => { finish(); router.back(); }} />
      </View>
    </SafeAreaView>
  );
}
