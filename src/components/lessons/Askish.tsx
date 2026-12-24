import { useState } from 'react';

import { sleepLeft } from '../../content/signals.ts';
import { useStore } from '../../state';
import { T } from '../ui';
import { Choice, Fake, type LessonProps } from './kit';

const MIDNIGHT = '#1E293B';
const SLATE = '#334E8A';
const MORNING = [
  { wakeAsk: 'weather', emoji: '🌦️', label: '“What is the weather?”' },
  { wakeAsk: 'traffic', emoji: '🚦', label: '“How is the way to work?”' },
  { wakeAsk: 'news', emoji: '📰', label: '“Play the news.”' },
  { wakeAsk: 'snooze', emoji: '😴', label: '“Ten more minutes.”' },
] as const;
const ALARMS = [
  { alarm: 5, label: '“Wake me at 5.”' },
  { alarm: 6, label: '“Wake me at 6.”' },
  { alarm: 7, label: '“Wake me at 7.”' },
  { alarm: 8, label: '“Wake me at 8 or later.”' },
  { alarm: 0, label: '“No alarm.”' },
] as const;
const EVENING = [
  { nightAsk: 'timer', emoji: '🍝', label: '“Set a timer for the pasta.”' },
  { nightAsk: 'music', emoji: '🎶', label: '“Play something calm.”' },
  { nightAsk: 'call', emoji: '📞', label: '“Call home.”' },
  { nightAsk: 'lights', emoji: '💡', label: '“Turn everything off.”' },
] as const;

export function Askish({ finish }: LessonProps) {
  const { record, signals } = useStore();
  const [step, setStep] = useState(0);
  return (
    <Fake key={step} bg="#E6ECF8">
      <T bold size="mid" color={SLATE}>askish</T>
      {step === 0 && (
        <>
          <T bold size="big" color={MIDNIGHT}>Good morning! What do you ask first?</T>
          <T color={MIDNIGHT}>Tap what you would say. The microphone is never used.</T>
          {MORNING.map(({ wakeAsk, ...c }) => (
            <Choice key={wakeAsk} {...c} color={MIDNIGHT} onPress={() => { record({ wakeAsk }); setStep(1); }} />
          ))}
        </>
      )}
      {step === 1 && (
        <>
          <T bold size="big" color={MIDNIGHT}>And your weekday alarm?</T>
          {ALARMS.map(({ alarm, label }) => (
            <Choice key={alarm} label={label} color={MIDNIGHT} onPress={() => { record({ alarm, sleepLeft: sleepLeft(signals.bedtime, alarm) }, ['sleepLeft']); setStep(2); }} />
          ))}
        </>
      )}
      {step === 2 && (
        <>
          <T bold size="big" color={MIDNIGHT}>It is evening. What do you ask for?</T>
          {EVENING.map(({ nightAsk, ...c }) => (
            <Choice key={nightAsk} {...c} color={MIDNIGHT} onPress={() => { finish(); record({ nightAsk }); }} />
          ))}
        </>
      )}
    </Fake>
  );
}
