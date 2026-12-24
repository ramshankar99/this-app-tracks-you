import { useEffect, useState } from 'react';
import { Animated, View } from 'react-native';

import type { Guess } from '../content/rules.ts';
import { ACID, FadeIn, INK, LINE, T, useReducedMotion } from './ui';

const W = 116;
const H = 300;
const FULL = 19; // guesses needed for a completely filled figure
const FEW = 8; // up to this many labels fit beside a smaller figure

function Body({ color }: { color: string }) {
  const part = { position: 'absolute' as const, backgroundColor: color };
  return (
    <View style={{ position: 'absolute', bottom: 0, width: W, height: H }}>
      <View style={[part, { left: 33, top: 0, width: 50, height: 60, borderRadius: 25 }]} />
      <View style={[part, { left: 48, top: 50, width: 20, height: 24 }]} />
      <View style={[part, { left: 0, top: 68, width: W, height: H - 68, borderTopLeftRadius: 46, borderTopRightRadius: 46 }]} />
    </View>
  );
}

/** How long the labels take to arrive, one after another. */
export const revealMs = (guesses: Guess[]) => Math.min(guesses.length * 180, 1800);

/** A blank figure that fills up and gains one labelled dot per guess. Decorative: every use also lists the guesses as text. */
export function Silhouette({ guesses }: { guesses: Guess[] }) {
  const reduced = useReducedMotion();
  const scale = guesses.length <= FEW ? 0.7 : 1;
  const step = revealMs(guesses) / Math.max(guesses.length, 1);
  const [fill] = useState(() => new Animated.Value(0));
  const level = Math.min(guesses.length / FULL, 1) * H;
  useEffect(() => {
    const a = Animated.timing(fill, { toValue: level, duration: reduced ? 0 : Math.max(revealMs(guesses), 900), useNativeDriver: false });
    a.start();
    return () => a.stop();
  }, [fill, guesses, level, reduced]);

  const side = (right: boolean) => (
    <View style={{ flex: 1, justifyContent: 'space-evenly', minHeight: (H - 84) * scale, marginTop: 84 * scale }}>
      {guesses.map((g, i) => ({ g, i })).filter(({ i }) => (i % 2 === 1) === right).map(({ g, i }) => (
        <FadeIn key={g.group} delay={i * step} style={{ flexDirection: right ? 'row-reverse' : 'row', alignItems: 'center', gap: 5, marginRight: right ? 0 : -14, marginLeft: right ? -14 : 0 }}>
          <T size="small" maxFontSizeMultiplier={1.15} style={{ flexShrink: 1, fontSize: 13, lineHeight: 15, textAlign: right ? 'right' : 'left' }}>{g.label}</T>
          <View style={{ flex: 1, minWidth: 8, height: 1, backgroundColor: LINE }} />
          <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: ACID, borderWidth: 2, borderColor: INK }} />
        </FadeIn>
      ))}
    </View>
  );

  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" aria-hidden style={{ flexDirection: 'row' }}>
      <View style={{ position: 'absolute', left: 0, right: 0, alignItems: 'center' }}>
        <View style={{ width: W, height: H, transform: [{ scale }], transformOrigin: 'top' }}>
          <Body color="#2B2E27" />
          <Animated.View style={{ position: 'absolute', bottom: 0, width: W, height: fill, overflow: 'hidden' }}>
            <Body color="#7E8C12" />
          </Animated.View>
        </View>
      </View>
      {side(false)}
      <View style={{ width: W * scale, height: H * scale }} />
      {side(true)}
    </View>
  );
}
