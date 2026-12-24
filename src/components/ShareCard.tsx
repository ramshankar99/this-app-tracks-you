import type { Ref } from 'react';
import { View, type ViewInstance } from 'react-native';

import type { Guess } from '../content/rules.ts';
import { EyeIcon } from './Eye';
import { ACID, DIM, INK, T } from './ui';

export const CARD_RATIO = 5 / 4; // height to width, a size most feeds accept uncropped

/** The largest text size whose estimated lines fit the middle of the card. All numbers are hundredths of its width. */
function fit(said: string[]) {
  const room = 58;
  const height = (size: number) => said.reduce((sum, g) => sum + Math.ceil((g.length * size * 0.56) / 84) * size * 1.2 + 4, -4);
  return [8.4, 6.8, 5.8].find((size) => height(size) <= room) ?? 5;
}

/** The picture itself. Every size follows `width`, and phone text settings are ignored, so it looks the same from any phone. */
export function ShareCard({ ref, width, guesses, count }: { ref?: Ref<ViewInstance>; width: number; guesses: Guess[]; count: number }) {
  const u = width / 100;
  const text = (size: number, line = 1.2) => ({ fontSize: size * u, lineHeight: size * line * u });
  const said = guesses.map((g) => g.guess);
  return (
    <View
      ref={ref}
      collapsable={false}
      accessible
      accessibilityRole="image"
      accessibilityLabel={`Your picture. An app told me: ${said.join(' ') || 'nothing yet.'} From ${count} small signals. What would it say about you?`}
      style={{ width, height: width * CARD_RATIO, backgroundColor: INK, padding: 8 * u, justifyContent: 'space-between' }}>
      <View style={{ gap: 3 * u }}>
        <EyeIcon size={18 * u} />
        <T allowFontScaling={false} bold color={ACID} style={text(6)}>An app told me:</T>
      </View>
      <View style={{ gap: 4 * u }}>
        {said.length
          ? said.map((g) => <T key={g} allowFontScaling={false} bold style={text(fit(said))}>{g}</T>)
          : <T allowFontScaling={false} bold style={text(8.4)}>It knows more than I will show you.</T>}
      </View>
      <View style={{ gap: 1.5 * u }}>
        <T allowFontScaling={false} color={DIM} style={text(4)}>{`From ${count} small signals. No permissions.`}</T>
        <T allowFontScaling={false} bold color={ACID} style={text(4.6)}>What would it say about you?</T>
        <T allowFontScaling={false} mono color={DIM} style={text(3.4)}>This App Tracks You</T>
      </View>
    </View>
  );
}
