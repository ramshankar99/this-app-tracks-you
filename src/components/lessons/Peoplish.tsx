import { useState } from 'react';
import { Pressable, View } from 'react-native';

import type { ContactId } from '../../content/signals.ts';
import { useStore } from '../../state';
import { Button, T } from '../ui';
import { Choice, Fake, type LessonProps } from './kit';

const FOREST = '#14403A';
const JADE = '#0F766E';
// Ordinary contact names that give away a home, a job or a family. Nothing medical or religious.
const NAMES: { id: ContactId; emoji: string; label: string }[] = [
  { id: 'landlord', emoji: '🔑', label: 'Landlord' },
  { id: 'plumber', emoji: '🔧', label: 'Plumber' },
  { id: 'sitter', emoji: '🧸', label: 'Babysitter' },
  { id: 'vet', emoji: '🐾', label: 'Vet' },
  { id: 'boss', emoji: '💼', label: 'Boss' },
  { id: 'coach', emoji: '🏅', label: 'Coach' },
];
const CLOSEST = [
  { closest: 'family', emoji: '🏠', label: 'Family' },
  { closest: 'friend', emoji: '🫶', label: 'One good friend' },
  { closest: 'group', emoji: '💬', label: 'A group chat' },
  { closest: 'work', emoji: '💼', label: 'People from work' },
] as const;

export function Peoplish({ finish }: LessonProps) {
  const { record } = useStore();
  const [step, setStep] = useState(0);
  const [chosen, setChosen] = useState<ContactId[]>([]);

  const upload = (contacts: 'all' | 'none') => {
    record({ contacts }, ['contacts']);
    setStep(1);
  };
  return (
    <Fake key={step} bg="#DFF5F0">
      <T bold size="mid" color={JADE}>peoplish</T>
      {step === 0 && (
        <>
          <T bold size="big" color={FOREST}>Find friends faster?</T>
          <T color={FOREST}>Pretend question. Your real contacts are never opened.</T>
          <Button title="Share my 214 contacts" bg={JADE} fg="#FFF" onPress={() => upload('all')} />
          <Button title="Not now" quiet fg={FOREST} onPress={() => upload('none')} />
        </>
      )}
      {step === 1 && (
        <>
          <T bold size="big" color={FOREST}>Which of these are in your phone?</T>
          <T color={FOREST}>Pick any, or none.</T>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            {NAMES.map((n) => {
              const on = chosen.includes(n.id);
              return (
                <Pressable
                  key={n.id}
                  accessibilityRole="checkbox"
                  accessibilityLabel={n.label}
                  aria-checked={on}
                  onPress={() => setChosen(on ? chosen.filter((id) => id !== n.id) : [...chosen, n.id])}
                  style={{ flexGrow: 1, flexBasis: '45%', minHeight: 64, borderRadius: 14, padding: 12, justifyContent: 'center', borderWidth: 3, borderColor: on ? JADE : '#FFF', backgroundColor: '#FFF' }}>
                  <T bold color={FOREST}>{`${on ? '✓' : n.emoji}  ${n.label}`}</T>
                </Pressable>
              );
            })}
          </View>
          <Button title={chosen.length ? 'Next' : 'None of these'} bg={JADE} fg="#FFF" onPress={() => { record({ names: chosen }); setStep(2); }} />
        </>
      )}
      {step === 2 && (
        <>
          <T bold size="big" color={FOREST}>Who do you message most?</T>
          {CLOSEST.map(({ closest, ...c }) => (
            <Choice key={closest} {...c} color={FOREST} onPress={() => { finish(); record({ closest }); }} />
          ))}
        </>
      )}
    </Fake>
  );
}
