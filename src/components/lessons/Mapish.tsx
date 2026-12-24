import { useRef, useState } from 'react';
import { Pressable, View } from 'react-native';

import { PLACES, type PlaceId } from '../../content/signals.ts';
import { useStopwatch, useStore } from '../../state';
import { T } from '../ui';
import { Fake, type LessonProps } from './kit';

const GREEN = '#0A4A2F';
const ASK = [
  { key: 'at9', text: 'at 9am on a weekday' },
  { key: 'at18', text: 'at 6pm on a weekday' },
  { key: 'at23', text: 'at 11pm on a weekday' },
  { key: 'sat', text: 'on a Saturday afternoon' },
] as const;
const PINS: PlaceId[] = ['hill', 'park', 'campus', 'gym', 'cafe', 'office', 'canal', 'shops', 'venue'];

export function Mapish({ finish }: LessonProps) {
  const { record } = useStore();
  const lap = useStopwatch();
  const total = useRef(0);
  const [step, setStep] = useState(0);

  const pick = (place: PlaceId) => {
    total.current += lap();
    const last = step === ASK.length - 1;
    if (last) finish();
    record({ [ASK[step].key]: place, mapSecs: last ? Math.max(1, Math.round(total.current / ASK.length)) : undefined }, ['mapSecs']);
    if (!last) setStep(step + 1);
  };

  return (
    <Fake key={step} bg="#DDF0DC">
      <T bold color={GREEN}>mapish · pretend town</T>
      <T bold size="big" color={GREEN}>{`Where are you ${ASK[step].text}?`}</T>
      <T color={GREEN}>Tap the closest match.</T>
      <TownMap onPick={pick} />
      <T color={GREEN}>{`${step + 1} of ${ASK.length}`}</T>
    </Fake>
  );
}

export function TownMap({ onPick }: { onPick: (place: PlaceId) => void }) {
  return (
    <View style={{ backgroundColor: '#BFE0BD', borderRadius: 20, overflow: 'hidden', padding: 8 }}>
      {/* two roads and a canal */}
      <View style={{ position: 'absolute', left: '32%', top: 0, bottom: 0, width: 10, backgroundColor: '#FFF' }} />
      <View style={{ position: 'absolute', left: 0, right: 0, top: '32%', height: 10, backgroundColor: '#FFF' }} />
      <View style={{ position: 'absolute', left: -20, right: -20, top: '64%', height: 18, backgroundColor: '#7CC4E8', transform: [{ rotate: '-4deg' }] }} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {PINS.map((id) => (
          <Pressable
            key={id}
            accessibilityRole="button"
            accessibilityLabel={PLACES[id].name}
            onPress={() => onPick(id)}
            style={({ pressed }) => ({ width: '33.33%', minHeight: 112, padding: 4, justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}>
            <View style={{ backgroundColor: '#FFF', borderRadius: 14, paddingVertical: 10, paddingHorizontal: 2, alignItems: 'center' }}>
              <T size="big" maxFontSizeMultiplier={1.2}>{PLACES[id].emoji}</T>
              <T size="small" bold color={GREEN} maxFontSizeMultiplier={1.3} style={{ textAlign: 'center' }}>{PLACES[id].name}</T>
            </View>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
