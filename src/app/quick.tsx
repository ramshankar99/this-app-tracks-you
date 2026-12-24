import { Redirect, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { TopBar } from '../components/Eye';
import { NotedChip } from '../components/NotedChip';
import { Countdown } from '../components/lessons/Buyish';
import { AGES, batteryPercent, readLanguage, readPhone, readPhoneAge } from '../components/lessons/Joinish';
import { POSTS } from '../components/lessons/Scrollish';
import { PLANS } from '../components/lessons/Dateish';
import { BEDS, lateBy } from '../components/lessons/Fitish';
import { TownMap } from '../components/lessons/Mapish';
import { Choice, Fake } from '../components/lessons/kit';
import { INK, T } from '../components/ui';
import { LESSONS } from '../content/lessons.ts';
import { guessesFrom } from '../content/rules.ts';
import type { SignalId, Signals } from '../content/signals.ts';
import { useStore } from '../state';

const BACKGROUNDS = ['#EEF0FF', '#F1E9FF', '#DDF0DC', '#FFF1E6', '#FFE8F0', '#DDF5F7'];
// Only the first six apps, so it stays at about a minute.
const QUESTIONS = BACKGROUNDS.length;

export default function QuickScreen() {
  const { started, before } = useStore();
  const [entered] = useState(before !== null); // opened from inside the app, not by a stray link
  return started && entered ? <Quick /> : <Redirect href="/" />;
}

/** The most revealing question from six of the apps, one guess each, then straight to the profile. */
function Quick() {
  const { queue, signals: known, guesses, record, dispatch } = useStore();
  const [step, setStep] = useState(0);
  const over = step === QUESTIONS;
  const at = Math.min(step, QUESTIONS - 1); // the last question stays up behind its chip
  const { app, color } = LESSONS[at];

  // Leaving early, by any route, forgets the answers. The reducer ignores it once the quick version is done.
  useEffect(() => () => dispatch({ type: 'leave', lesson: 0 }), [dispatch]);
  const ready = over && queue.length === 0;
  useEffect(() => {
    if (!ready) return;
    dispatch({ type: 'finishQuick' });
    router.replace('/finale');
  }, [ready, dispatch]);

  const answer = (signals: Signals, show: SignalId[]) => {
    // Show what the answer gave away, not the answer itself. Combined guesses come first.
    const fresh = guessesFrom({ ...known, ...signals }).filter((g) => !guesses.some((old) => old.id === g.id));
    record(signals, show, fresh[0]);
    setStep(step + 1);
  };
  const answerAge = (ageBand: Signals['ageBand']) => {
    const phone = readPhone();
    answer({ ageBand, ...phone, phoneAge: readPhoneAge(), language: readLanguage(), hour: new Date().getHours() }, [phone.phoneModel ? 'phoneModel' : 'timeZone']);
    batteryPercent().then((battery) => record({ battery }));
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1, backgroundColor: INK }}>
      <TopBar exit={{ text: 'Exit', label: 'Exit the quick version', onPress: () => router.back() }} />
      <View style={{ flex: 1 }} pointerEvents={over ? 'none' : 'auto'}>
        <Fake key={at} bg={BACKGROUNDS[at]}>
          <T bold color={color}>{`${app.toLowerCase()} · ${at + 1} of ${QUESTIONS}`}</T>
          {at === 0 && (
            <>
              <T bold size="big" color={INK}>How old are you?</T>
              {AGES.map((a) => <Choice key={a} label={a} color={INK} onPress={() => answerAge(a)} />)}
            </>
          )}
          {at === 1 && (
            <>
              <T bold size="big" color={INK}>Which post would you like?</T>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
                {POSTS.map((p) => (
                  <Pressable
                    key={p.topic}
                    accessibilityRole="button"
                    onPress={() => answer({ likes: [p.topic] }, ['likes'])}
                    style={({ pressed }) => ({ flexGrow: 1, flexBasis: '45%', minHeight: 88, borderRadius: 14, padding: 12, gap: 2, justifyContent: 'center', backgroundColor: p.bg, opacity: pressed ? 0.7 : 1 })}>
                    <T size="big" maxFontSizeMultiplier={1.2}>{p.emoji}</T>
                    <T bold color="#FFF">{p.topic}</T>
                  </Pressable>
                ))}
              </View>
            </>
          )}
          {at === 2 && (
            <>
              <T bold size="big" color={INK}>Where are you at 11pm on a weekday?</T>
              <TownMap onPick={(at23) => answer({ at23 }, ['at23'])} />
            </>
          )}
          {at === 3 && <Countdown onEnd={(timer, timerSecs) => answer({ timer, timerSecs }, ['timer'])} />}
          {at === 4 && (
            <>
              <T bold size="big" color={INK}>Your ideal weekend?</T>
              {PLANS.map((p) => <Choice key={p.plan} emoji={p.emoji} label={p.label} color={INK} onPress={() => answer({ plan: p.plan }, ['plan'])} />)}
            </>
          )}
          {at === 5 && (
            <>
              <T bold size="big" color={INK}>When are you usually asleep?</T>
              {BEDS.map(({ bedtime, ...c }) => (
                <Choice key={bedtime} {...c} color={INK} onPress={() => answer({ bedtime, lateBy: lateBy(bedtime, new Date().getHours()) }, ['bedtime'])} />
              ))}
            </>
          )}
        </Fake>
      </View>
      <NotedChip />
    </SafeAreaView>
  );
}
