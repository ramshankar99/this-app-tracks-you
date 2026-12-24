import { useEffect, useState } from 'react';
import { Animated, View } from 'react-native';

import type { Persona } from '../content/persona.ts';
import { Lens } from './Eye';
import { ACID, INK, T, useReducedMotion } from './ui';

/** The character: a body with the Eye for a head, holding what is known about you. Everything scales with `size`, its height. */
export function Figure({ persona, size, on = ACID }: { persona: Persona | null; size: number; on?: string }) {
  const reduced = useReducedMotion();
  const [grow] = useState(() => new Animated.Value(0.85));
  useEffect(() => {
    if (reduced) return grow.setValue(1);
    const a = Animated.spring(grow, { toValue: 1, speed: 6, bounciness: 14, useNativeDriver: true });
    a.start();
    return () => a.stop();
  }, [grow, reduced]);
  const u = size / 100;
  const spots = [{ left: 0, top: 57 * u }, { right: 0, top: 49 * u }, { left: 33 * u, top: 69 * u }];
  return (
    <Animated.View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      aria-hidden
      style={{ width: 92 * u, height: size, alignItems: 'center', transform: [{ scale: grow }] }}>
      <View style={{ position: 'absolute', bottom: 0, width: 60 * u, height: 65 * u, borderTopLeftRadius: 30 * u, borderTopRightRadius: 30 * u, borderBottomLeftRadius: 10 * u, borderBottomRightRadius: 10 * u, backgroundColor: persona?.color ?? '#2B2E27' }} />
      <View style={{ position: 'absolute', top: 0 }}><Lens size={50 * u} color={persona ? INK : '#4A4E44'} pupil={on} /></View>
      {persona?.stats.map(({ clue }, i) => clue && (
        <View key={i} style={[{ position: 'absolute', width: 27 * u, height: 27 * u, borderRadius: 14 * u, backgroundColor: '#FFF', borderWidth: 1.6 * u, borderColor: INK, alignItems: 'center', justifyContent: 'center' }, spots[i]]}>
          <T allowFontScaling={false} style={{ fontSize: 13.5 * u, lineHeight: 18 * u }}>{clue.emoji}</T>
        </View>
      ))}
    </Animated.View>
  );
}
