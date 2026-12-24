import { useRef, useState } from 'react';
import { View } from 'react-native';

import type { Energy } from '../../content/signals.ts';
import { useStopwatch, useStore } from '../../state';
import { Button, T } from '../ui';
import { Choice, Fake, type LessonProps } from './kit';

const PLUM = '#6B0F36';
const PINK = '#C01A5B';
export const PLANS = [
  { plan: 'party', emoji: '🎉', label: 'A full house' },
  { plan: 'trip', emoji: '🎒', label: 'An unplanned trip' },
  { plan: 'quiet', emoji: '🛋️', label: 'A quiet night in' },
  { plan: 'project', emoji: '🛠️', label: 'Finishing a project' },
] as const;
type Person = { name: string; emoji: string; about: string; energy: Energy };
const PEOPLE: Person[] = [
  { name: 'Robin', emoji: '🧗', about: 'Climbs on weekdays, hosts big dinners on weekends.', energy: 'out' },
  { name: 'Noor', emoji: '📚', about: 'Has three books open and a puzzle half done.', energy: 'in' },
  { name: 'Kai', emoji: '🎤', about: 'Never misses a festival or a karaoke night.', energy: 'out' },
  { name: 'Ellis', emoji: '🍞', about: 'Bakes bread and rewatches old films.', energy: 'in' },
  { name: 'Remy', emoji: '🚐', about: 'Picks a road, then decides where to go.', energy: 'out' },
];

export function Dateish({ finish }: LessonProps) {
  const { record, signals } = useStore();
  const lap = useStopwatch();
  const [step, setStep] = useState(0);
  const log = useRef<{ name: string; energy: Energy; secs: number; liked: boolean }[]>([]);
  // Under 18, or if Joinish was skipped and the age is unknown, this is a hobby app and not a dating app.
  const young = !signals.ageBand || signals.ageBand === '16–17';
  const wants = young ? ['New friends', 'A study buddy', 'Not sure yet'] : ['Something serious', 'Something relaxed', 'New friends', 'Not sure yet'];
  const person = PEOPLE[step - 2];

  const choose = ({ name, energy }: Person, liked: boolean) => {
    log.current.push({ name, energy, secs: lap(), liked });
    if (step - 1 < PEOPLE.length) return setStep(step + 1);

    // Compare shares, because more outgoing people are shown than homebodies.
    const share = (e: Energy) => {
      const shown = log.current.filter((p) => p.energy === e);
      return shown.filter((p) => p.liked).length / shown.length;
    };
    const gap = share('out') - share('in');
    const none = !log.current.some((p) => p.liked);
    const ranked = [...log.current].sort((a, b) => b.secs - a.secs);
    const [top] = ranked;
    const stood = top.secs >= 3 && top.secs >= ranked[2].secs * 1.4;
    finish();
    record({
      energy: none ? 'none' : gap >= 0.5 ? 'out' : gap <= -0.5 ? 'in' : 'mixed',
      slowest: stood ? { name: top.name, secs: Math.round(top.secs), liked: top.liked } : undefined,
    }, [stood ? 'slowest' : 'energy']);
  };

  return (
    <Fake key={step} bg="#FFE8F0">
      <T bold size="mid" color={PINK}>{young ? 'dateish · hobby buddies' : 'dateish'}</T>
      {step === 0 && (
        <>
          <T bold size="big" color={PLUM}>Your ideal weekend?</T>
          {PLANS.map((p) => (
            <Choice key={p.plan} emoji={p.emoji} label={p.label} color={PLUM} onPress={() => { record({ plan: p.plan }); setStep(1); }} />
          ))}
        </>
      )}
      {step === 1 && (
        <>
          <T bold size="big" color={PLUM}>What are you looking for?</T>
          {wants.map((w) => (
            <Choice key={w} label={w} color={PLUM} onPress={() => { record({ want: w }); lap(); setStep(2); }} />
          ))}
        </>
      )}
      {person && (
        <>
          <View style={{ backgroundColor: '#FFF', borderRadius: 24, padding: 24, gap: 8, alignItems: 'center' }}>
            <T maxFontSizeMultiplier={1.2} style={{ fontSize: 96, lineHeight: 116 }}>{person.emoji}</T>
            <T bold size="big" color={PLUM}>{person.name}</T>
            <T size="mid" color={PLUM} style={{ textAlign: 'center' }}>{person.about}</T>
          </View>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <Button title="Pass" quiet fg={PLUM} onPress={() => choose(person, false)} style={{ flex: 1 }} />
            <Button title={young ? 'Say hi' : 'Like'} bg={PINK} fg="#FFF" onPress={() => choose(person, true)} style={{ flex: 1 }} />
          </View>
          <T color={PLUM}>{`${step - 1} of ${PEOPLE.length}. All invented.`}</T>
        </>
      )}
    </Fake>
  );
}
