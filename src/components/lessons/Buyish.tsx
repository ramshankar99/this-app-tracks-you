import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { useStep, useStopwatch, useStore } from '../../state';
import { Button, T } from '../ui';
import { Choice, Fake, type LessonProps } from './kit';

const RUST = '#7C2D12';
const ORANGE = '#C2410C';
const BAGS = [
  { tier: 'low', label: 'Basic backpack', price: 19, was: 'Never been cheaper than 18.' },
  { tier: 'mid', label: 'City backpack', price: 59, was: 'It was 45 last week.' },
  { tier: 'high', label: 'Lifetime backpack', price: 149, was: 'It was 110 last week.' },
] as const;
type Bag = (typeof BAGS)[number];
const GIFTS = [
  { gift: 'baby', emoji: '🍼', label: 'Baby blanket' },
  { gift: 'dog', emoji: '🦴', label: 'Dog bed' },
  { gift: 'game', emoji: '🎲', label: 'Board game' },
] as const;
const TIMER = 15;

export function Buyish({ finish }: LessonProps) {
  const { record } = useStore();
  const lap = useStopwatch();
  const [step, setStep] = useStep();
  const [history, setHistory] = useState(false);
  const [bag, setBag] = useState<Bag>(BAGS[1]);

  return (
    <Fake key={step} bg="#FFF1E6">
      <T bold size="mid" color={ORANGE}>buyish</T>
      {step === 0 && (
        <>
          <T bold size="big" color={RUST}>You need a backpack. Pick one.</T>
          {BAGS.map((b) => (
            <Choice
              key={b.tier}
              emoji="🎒"
              label={b.label}
              detail={history ? `$${b.price}. ${b.was}` : `$${b.price}`}
              color={RUST}
              onPress={() => {
                record({ tier: b.tier, pickSecs: Math.max(1, Math.round(lap())), compared: history }, ['pickSecs']);
                setBag(b);
                setStep(1);
              }}
            />
          ))}
          {!history && <Button title="See price history" quiet fg={RUST} onPress={() => setHistory(true)} />}
        </>
      )}
      {step === 1 && (
        <>
          <T bold size="big" color={RUST}>Now something for someone else.</T>
          {GIFTS.map((g) => (
            <Choice key={g.gift} emoji={g.emoji} label={g.label} color={RUST} onPress={() => { record({ gift: g.gift }); setStep(2); }} />
          ))}
        </>
      )}
      {step === 2 && (
        <Countdown
          bag={bag}
          onEnd={(timer, timerSecs) => {
            finish();
            record({ timer, timerSecs }, ['timer']);
          }}
        />
      )}
    </Fake>
  );
}

/** The fake offer. Times the decision from when the timer is first in view. */
export function Countdown({ bag = BAGS[1], intro, onEnd }: { bag?: Bag; intro?: string; onEnd: (timer: 'bought' | 'left', secs: number) => void }) {
  const { paused } = useStore();
  const lap = useStopwatch();
  const [left, setLeft] = useState(TIMER);
  const [restarted, setRestarted] = useState(false);

  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => setLeft((n) => n - 1), 1000);
    return () => clearInterval(t);
  }, [paused]);
  useEffect(() => {
    if (left > 0) return;
    setLeft(TIMER); // like many real ones, it just starts again
    setRestarted(true);
  }, [left]);

  const end = (timer: 'bought' | 'left') => onEnd(timer, Math.max(1, Math.round(lap())));
  return (
    <>
      {intro && <T color={RUST}>{intro}</T>}
      <T bold size="big" color={RUST}>{`Your ${bag.label.toLowerCase()} is nearly gone!`}</T>
      <View style={{ backgroundColor: ORANGE, borderRadius: 18, padding: 20, alignItems: 'center' }}>
        <T bold color="#FFF">{`🎒  $${bag.price}`}</T>
        <T color="#FFF">{restarted ? 'Extended, just for you!' : '10% off ends in'}</T>
        <T bold color="#FFF" accessibilityRole="timer" maxFontSizeMultiplier={1.3} style={{ fontSize: 64, lineHeight: 76, fontVariant: ['tabular-nums'] }}>
          {`0:${String(Math.max(left, 0)).padStart(2, '0')}`}
        </T>
        <T color="#FFF">Only 1 left. 23 people are looking.</T>
      </View>
      <T color={RUST}>Pretend money only.</T>
      <Button title="Buy now" bg={ORANGE} fg="#FFF" onPress={() => end('bought')} />
      <Button title="Leave without buying" quiet fg={RUST} onPress={() => end('left')} />
    </>
  );
}
