import { useState } from 'react';
import { Pressable, View } from 'react-native';

import type { PlaceId } from '../../content/signals.ts';
import { useStep, useStore } from '../../state';
import { Button, T } from '../ui';
import { Choice, Fake, type LessonProps } from './kit';

const VIOLET = '#3B1C6B';
const PURPLE = '#6D28D9';
const PICK = 3;
// Drawn, not real. Each one carries the place and hour a real photo file would.
const PHOTOS: { id: string; emoji: string; label: string; place: PlaceId; hour: number }[] = [
  { id: 'coffee', emoji: '☕', label: 'Coffee', place: 'cafe', hour: 8 },
  { id: 'brunch', emoji: '🥐', label: 'Brunch', place: 'cafe', hour: 11 },
  { id: 'dog', emoji: '🐕', label: 'Dog walk', place: 'park', hour: 9 },
  { id: 'sunset', emoji: '🌅', label: 'Sunset', place: 'park', hour: 20 },
  { id: 'workout', emoji: '🏋️', label: 'Workout', place: 'gym', hour: 7 },
  { id: 'climb', emoji: '🧗', label: 'Climbing', place: 'gym', hour: 19 },
  { id: 'gig', emoji: '🎸', label: 'Live music', place: 'venue', hour: 22 },
  { id: 'friends', emoji: '🥂', label: 'Night out', place: 'venue', hour: 23 },
  { id: 'shoes', emoji: '👟', label: 'New shoes', place: 'shops', hour: 15 },
];
const FACES = [
  { faces: 'me', emoji: '🤳', label: 'Mostly me' },
  { faces: 'family', emoji: '👨‍👩‍👧', label: 'Family' },
  { faces: 'friends', emoji: '👯', label: 'Friends' },
  { faces: 'things', emoji: '🌇', label: 'Places and things' },
] as const;

/** What the hidden details of the chosen photos add up to. Needs two that agree. */
function readPhotos(ids: string[]) {
  const chosen = PHOTOS.filter((p) => ids.includes(p.id));
  const photoPlace = chosen.find((p) => chosen.filter((q) => q.place === p.place).length > 1)?.place;
  const photoTime = chosen.filter((p) => p.hour < 12).length > 1 ? 'morning' as const : chosen.filter((p) => p.hour >= 17).length > 1 ? 'evening' as const : undefined;
  return { photoPlace, photoTime };
}

export function Snapish({ finish }: LessonProps) {
  const { record } = useStore();
  const [step, setStep] = useStep();
  const [chosen, setChosen] = useState<string[]>([]);

  const allow = (photoAccess: 'all' | 'some') => {
    record({ photoAccess }, ['photoAccess']);
    setStep(1);
  };
  return (
    <Fake key={step} bg="#F1EAFE">
      <T bold size="mid" color={PURPLE}>snapish</T>
      {step === 0 && (
        <>
          <T bold size="big" color={VIOLET}>Let Snapish see your photos?</T>
          <T color={VIOLET}>Pretend question. Your real photos are never opened.</T>
          <Button title="Allow all photos" bg={PURPLE} fg="#FFF" onPress={() => allow('all')} />
          <Button title="Only the ones I choose" quiet fg={VIOLET} onPress={() => allow('some')} />
        </>
      )}
      {step === 1 && (
        <>
          <T bold size="big" color={VIOLET}>Pick three like the ones on your phone.</T>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {PHOTOS.map((p) => {
              const on = chosen.includes(p.id);
              return (
                <Pressable
                  key={p.id}
                  accessibilityRole="checkbox"
                  accessibilityLabel={p.label}
                  aria-checked={on}
                  disabled={!on && chosen.length === PICK}
                  onPress={() => setChosen(on ? chosen.filter((id) => id !== p.id) : [...chosen, p.id])}
                  style={{ flexGrow: 1, flexBasis: '30%', minHeight: 92, borderRadius: 14, padding: 8, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: on ? PURPLE : '#FFF', backgroundColor: '#FFF', opacity: !on && chosen.length === PICK ? 0.5 : 1 }}>
                  <T size="big" maxFontSizeMultiplier={1.2}>{p.emoji}</T>
                  <T size="small" bold color={VIOLET} maxFontSizeMultiplier={1.5} style={{ textAlign: 'center' }}>{on ? `✓ ${p.label}` : p.label}</T>
                </Pressable>
              );
            })}
          </View>
          <Button
            title={chosen.length < PICK ? `${chosen.length} of ${PICK} picked` : 'Share these three'}
            bg={PURPLE}
            fg="#FFF"
            disabled={chosen.length < PICK}
            onPress={() => {
              const { photoPlace, photoTime } = readPhotos(chosen);
              record({ photoPlace, photoTime }, [photoPlace ? 'photoPlace' : 'photoTime']);
              setStep(2);
            }}
          />
        </>
      )}
      {step === 2 && (
        <>
          <T bold size="big" color={VIOLET}>Who is in most of your photos?</T>
          {FACES.map(({ faces, ...c }) => (
            <Choice key={faces} {...c} color={VIOLET} onPress={() => { finish(); record({ faces }); }} />
          ))}
        </>
      )}
    </Fake>
  );
}
