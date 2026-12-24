import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EyeButton, GuessRow } from '../../components/Eye';
import { NotedChip } from '../../components/NotedChip';
import { Cartly } from '../../components/lessons/Cartly';
import { Joinly } from '../../components/lessons/Joinly';
import { Scrollr } from '../../components/lessons/Scrollr';
import { Sparkd } from '../../components/lessons/Sparkd';
import { Stridely } from '../../components/lessons/Stridely';
import { Wayto } from '../../components/lessons/Wayto';
import { Button, DIM, INK, T } from '../../components/ui';
import { LESSONS, type Lesson } from '../../content/lessons.ts';
import { useStore } from '../../state';

const APPS = [Joinly, Scrollr, Wayto, Cartly, Sparkd, Stridely];

export default function LessonScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { started } = useStore();
  const lesson = LESSONS.find((l) => l.id === Number(id));
  if (!lesson || !started) return <Redirect href="/" />;
  return <Playing lesson={lesson} />;
}

function Playing({ lesson }: { lesson: Lesson }) {
  const { signals, queue, dispatch } = useStore();
  const [finished, setFinished] = useState(false);
  const App = APPS[lesson.id - 1];

  // Leaving early, by any route, forgets this lesson. The reducer ignores it once the lesson is done.
  useEffect(() => () => dispatch({ type: 'leave', lesson: lesson.id }), [dispatch, lesson.id]);

  // The last answer can arrive a moment after finish(), so wait for it as well as for the chips.
  const lastSignal = ({ 1: 'signIn', 2: 'likes', 3: 'sat', 4: 'timer', 5: 'energy', 6: 'goal' } as const)[lesson.id as 1 | 2 | 3 | 4 | 5 | 6];
  const summary = finished && queue.length === 0 && signals[lastSignal] !== undefined;

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1, backgroundColor: INK }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 4 }}>
        {summary ? <View style={{ width: 44 }} /> : (
          <Pressable accessibilityRole="button" accessibilityLabel={`Exit ${lesson.app}`} onPress={() => router.back()} style={{ minHeight: 44, minWidth: 44, justifyContent: 'center' }}>
            <T>Exit</T>
          </Pressable>
        )}
        <EyeButton />
      </View>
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
  const more = fresh.length - shown.length;
  return (
    <SafeAreaView edges={['bottom']} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
        <T bold size="huge" accessibilityRole="header">What it knows now</T>
        {shown.length ? shown.map((g) => <GuessRow key={g.id} guess={g.guess} because={g.because} confidence={g.confidence} />) : <T>Nothing new. Suspicious.</T>}
        {more > 0 && <T color={DIM}>{`Plus ${more} more. Tap the Eye.`}</T>}
        <T bold size="mid" style={{ marginTop: 12 }}>{lesson.teaches}</T>
      </ScrollView>
      <View style={{ padding: 20 }}>
        <Button
          title="Continue"
          onPress={() => {
            dispatch({ type: 'finish', lesson: lesson.id, told: fresh.map((g) => g.id) });
            router.back();
          }}
        />
      </View>
    </SafeAreaView>
  );
}
