import { Redirect, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { TopBar } from '../components/Eye';
import { NotedChip } from '../components/NotedChip';
import { Countdown } from '../components/lessons/Buyish';
import { AGES, batteryPercent, readLanguage, readPhone, readPhoneAge } from '../components/lessons/Joinish';
import { Feed, POSTS } from '../components/lessons/Scrollish';
import { PLANS } from '../components/lessons/Dateish';
import { BEDS, lateBy } from '../components/lessons/Fitish';
import { TownMap } from '../components/lessons/Mapish';
import { Choice, Fake } from '../components/lessons/kit';
import { INK, T } from '../components/ui';
import { LESSONS } from '../content/lessons.ts';
import { guessesFrom } from '../content/rules.ts';
import type { SignalId, Signals } from '../content/signals.ts';
import { useStep, useStore } from '../state';

const BACKGROUNDS = ['#EEF0FF', '#F1E9FF', '#DDF0DC', '#FFF1E6', '#FFE8F0', '#DDF5F7'];
// Only the first six apps, so it stays at about a minute.
const QUESTIONS = BACKGROUNDS.length;
const FEED = 4; // posts, picked at random so friends see different ones
// Guesses that only repeat the answer, or what the first screen already said. They still count, without a card.
const ECHOES = ['where', 'interest', 'night-owl', 'early-bird'];

export default function QuickScreen() {
  const { started, before } = useStore();
  const [entered] = useState(before !== null); // opened from inside the app, not by a stray link
  return started && entered ? <Quick /> : <Redirect href="/" />;
}

/** The most revealing question from six of the apps, at most one card each, then straight to the profile. */
function Quick() {
  const { paused, signals: known, guesses, record, dispatch } = useStore();
  const [step, setStep] = useStep();
  const [posts] = useState(() => POSTS.map((post) => ({ post, order: Math.random() })).sort((a, b) => a.order - b.order).slice(0, FEED).map(({ post }) => post));
  const over = step === QUESTIONS;
  const at = Math.min(step, QUESTIONS - 1); // the last question stays up while the profile opens
  const { app, color } = LESSONS[at];
  const label = `${app.toLowerCase()} · ${at + 1} of ${QUESTIONS}`;

  // Leaving early, by any route, forgets the answers. The reducer ignores it once the quick version is done.
  useEffect(() => () => dispatch({ type: 'leave', lesson: 0 }), [dispatch]);
  useEffect(() => {
    if (!over) return;
    dispatch({ type: 'finishQuick' });
    router.replace('/finale');
  }, [over, dispatch]);

  /** `show` is for when there is no new guess worth a card. */
  const answer = (signals: Signals, show: SignalId[] = []) => {
    // Show what the answer gave away, not the answer itself. Combined guesses come first.
    const fresh = guessesFrom({ ...known, ...signals }).filter((g) => !ECHOES.includes(g.id) && !guesses.some((old) => old.id === g.id));
    record(signals, show, fresh[0]);
    setStep(step + 1);
  };
  const answerAge = (ageBand: Signals['ageBand']) => {
    const phoneAge = readPhoneAge();
    answer({ ageBand, ...readPhone(), phoneAge, language: readLanguage(), hour: new Date().getHours() }, [phoneAge === undefined ? 'language' : 'phoneAge']);
    batteryPercent().then((battery) => record({ battery }));
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1, backgroundColor: INK }}>
      <TopBar exit={{ text: 'Exit', label: 'Exit the quick version', onPress: () => router.back() }} />
      <View style={{ flex: 1 }} pointerEvents={over || paused ? 'none' : 'auto'}>
        {at === 1 ? <Feed posts={posts} label={label} onEnd={answer} /> : <Fake key={at} bg={BACKGROUNDS[at]}>
          <T bold color={color}>{label}</T>
          {at === 0 && (
            <>
              <T bold size="big" color={INK}>How old are you?</T>
              {AGES.map((a) => <Choice key={a} label={a} color={INK} onPress={() => answerAge(a)} />)}
            </>
          )}
          {at === 2 && (
            <>
              <T bold size="big" color={INK}>Where are you at 11pm on a weekday?</T>
              <TownMap onPick={(at23) => answer({ at23 })} />
            </>
          )}
          {at === 3 && <Countdown intro="You need a backpack, and you found one." onEnd={(timer, timerSecs) => answer({ timer, timerSecs }, ['timer'])} />}
          {at === 4 && (
            <>
              <T bold size="big" color={INK}>Your ideal weekend?</T>
              {PLANS.map((p) => <Choice key={p.plan} emoji={p.emoji} label={p.label} color={INK} onPress={() => answer({ plan: p.plan })} />)}
            </>
          )}
          {at === 5 && (
            <>
              <T bold size="big" color={INK}>When are you usually asleep?</T>
              {BEDS.map(({ bedtime, ...c }) => (
                <Choice key={bedtime} {...c} color={INK} onPress={() => answer({ bedtime, lateBy: lateBy(bedtime, new Date().getHours()) })} />
              ))}
            </>
          )}
        </Fake>}
      </View>
      <NotedChip />
    </SafeAreaView>
  );
}
