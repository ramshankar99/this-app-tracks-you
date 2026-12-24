import type { Ref } from 'react';
import { View, type ViewInstance } from 'react-native';

import type { Persona } from '../content/persona.ts';
import type { Guess } from '../content/rules.ts';
import { Figure } from './Persona';
import { ACID, INK, T } from './ui';

export const CARD_RATIO = 5 / 4; // height to width, a size most feeds accept uncropped

/** The picture itself. Every size follows `width`, and phone text settings are ignored, so it looks the same from any phone. */
export function ShareCard({ ref, width, persona, guesses, count }: { ref?: Ref<ViewInstance>; width: number; persona: Persona; guesses: Guess[]; count: number }) {
  const u = width / 100;
  const text = (size: number, line = 1.2) => ({ fontSize: size * u, lineHeight: size * line * u });
  const said = guesses.map((g) => g.guess);
  return (
    <View
      ref={ref}
      collapsable={false}
      accessible
      accessibilityRole="image"
      accessibilityLabel={`Your picture. An app thinks I am ${persona.name}. ${said.join(' ')} From ${count} small signals. Who would it say you are?`}
      style={{ width, height: width * CARD_RATIO, backgroundColor: ACID, padding: 7 * u, justifyContent: 'space-between' }}>
      <View style={{ gap: 1.5 * u }}>
        <T allowFontScaling={false} mono color={INK} style={text(3.6)}>AN APP THINKS I AM</T>
        <T allowFontScaling={false} bold color={INK} style={[text(persona.name.length > 24 ? 9 : 10.5, 1.05), { letterSpacing: -0.25 * u }]}>{persona.name}</T>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 * u }}>
        <Figure look={persona.look} size={44 * u} />
        <View style={{ flex: 1, gap: 2.6 * u }}>
          {said.length
            ? said.map((g) => <T key={g} allowFontScaling={false} bold color={INK} style={text(4.7)}>{g}</T>)
            : <T allowFontScaling={false} bold color={INK} style={text(5.4)}>It knows more than I will show you.</T>}
        </View>
      </View>
      <View style={{ gap: 1 * u }}>
        <T allowFontScaling={false} color={INK} style={text(4)}>{`From ${count} small signals. No permissions.`}</T>
        <T allowFontScaling={false} bold color={INK} style={text(5)}>Who would it say you are?</T>
        <T allowFontScaling={false} mono color={INK} style={text(3.4)}>This App Tracks You</T>
      </View>
    </View>
  );
}
