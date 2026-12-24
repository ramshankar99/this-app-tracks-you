import { useEffect, useState } from 'react';
import { Animated, View } from 'react-native';

import type { Guess } from '../content/rules.ts';
import { ACID, INK, LINE, T, useReducedMotion } from './ui';

const W = 116;
const H = 300;
const FULL = 19; // guesses needed for a completely filled figure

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

/** A blank figure that fills up and gains one labelled dot per guess. Decorative: every use also lists the guesses as text. */
export function Silhouette({ guesses }: { guesses: Guess[] }) {
  const reduced = useReducedMotion();
  const [fill] = useState(() => new Animated.Value(0));
  const level = Math.min(guesses.length / FULL, 1) * H;
  useEffect(() => {
    const a = Animated.timing(fill, { toValue: level, duration: reduced ? 0 : 900, useNativeDriver: false });
    a.start();
    return () => a.stop();
  }, [fill, level, reduced]);

  const side = (right: boolean) => (
    <View style={{ flex: 1, justifyContent: 'space-evenly', minHeight: H - 84, marginTop: 84 }}>
      {guesses.filter((_, i) => (i % 2 === 1) === right).map((g) => (
        <View key={g.group} style={{ flexDirection: right ? 'row-reverse' : 'row', alignItems: 'center', gap: 5, marginRight: right ? 0 : -14, marginLeft: right ? -14 : 0 }}>
          <T size="small" maxFontSizeMultiplier={1.15} style={{ flexShrink: 1, fontSize: 13, lineHeight: 15, textAlign: right ? 'right' : 'left' }}>{g.label}</T>
          <View style={{ flex: 1, minWidth: 8, height: 1, backgroundColor: LINE }} />
          <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: ACID, borderWidth: 2, borderColor: INK }} />
        </View>
      ))}
    </View>
  );

  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" aria-hidden style={{ flexDirection: 'row' }}>
      <View style={{ position: 'absolute', left: 0, right: 0, alignItems: 'center' }}>
        <View style={{ width: W, height: H }}>
          <Body color="#2B2E27" />
          <Animated.View style={{ position: 'absolute', bottom: 0, width: W, height: fill, overflow: 'hidden' }}>
            <Body color="#7E8C12" />
          </Animated.View>
        </View>
      </View>
      {side(false)}
      <View style={{ width: W, height: H }} />
      {side(true)}
    </View>
  );
}
