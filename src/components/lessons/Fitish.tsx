import { useStep, useStore } from '../../state';
import { T } from '../ui';
import { Choice, Fake, type LessonProps } from './kit';

const TEAL = '#063B49';
export const BEDS = [
  { bedtime: 22, emoji: '🌇', label: 'Before 10pm' },
  { bedtime: 24, emoji: '🌙', label: '10pm to midnight' },
  { bedtime: 26, emoji: '🦉', label: 'After midnight' },
] as const;
const MOVES = [
  { activity: 'rarely', emoji: '🛋️', label: 'Rarely' },
  { activity: 'some', emoji: '🚶', label: 'When I can' },
  { activity: 'daily', emoji: '🏃', label: 'Every day' },
] as const;
const GOALS = [
  { goal: 'sleep', emoji: '😴', label: 'Sleep better' },
  { goal: 'energy', emoji: '⚡', label: 'More energy' },
  { goal: 'routine', emoji: '📅', label: 'A steadier routine' },
  { goal: 'slow', emoji: '🍃', label: 'Slow down' },
] as const;

/** Hours past the stated bedtime. 0 if not late. Unknown for "after midnight", which has no clear end. */
export function lateBy(bedtime: 22 | 24 | 26, hour: number) {
  if (bedtime === 26) return undefined;
  const h = hour < 5 ? hour + 24 : hour;
  return Math.max(0, h + 1 - bedtime);
}

export function Fitish({ finish }: LessonProps) {
  const { record } = useStore();
  const [step, setStep] = useStep();
  return (
    <Fake key={step} bg="#DDF5F7">
      <T bold size="mid" color="#0A6E86">fitish</T>
      {step === 0 && (
        <>
          <T bold size="big" color={TEAL}>When are you usually asleep?</T>
          {BEDS.map(({ bedtime, ...c }) => (
            <Choice key={bedtime} {...c} color={TEAL} onPress={() => { const late = lateBy(bedtime, new Date().getHours()); record({ bedtime, lateBy: late }, late ? ['lateBy'] : []); setStep(1); }} />
          ))}
        </>
      )}
      {step === 1 && (
        <>
          <T bold size="big" color={TEAL}>How often do you exercise?</T>
          {MOVES.map(({ activity, ...c }) => (
            <Choice key={activity} {...c} color={TEAL} onPress={() => { record({ activity }); setStep(2); }} />
          ))}
        </>
      )}
      {step === 2 && (
        <>
          <T bold size="big" color={TEAL}>What would help most?</T>
          {GOALS.map(({ goal, ...c }) => (
            <Choice key={goal} {...c} color={TEAL} onPress={() => { finish(); record({ goal }); }} />
          ))}
        </>
      )}
    </Fake>
  );
}
