import { useEffect, useState } from 'react';
import { Animated, View } from 'react-native';

import type { Look, Mood } from '../content/persona.ts';
import { BODIES, type Part } from './bodies.ts';
import { ACID, INK, T, useReducedMotion } from './ui';

type Eye = { open?: number; pupil?: number; aside?: number; lid?: number; glint?: boolean; brow?: number };
type Face = { eye: Eye; lean?: number };

// `open`, `pupil` = times the usual size. `aside` = where it looks, -1 to 1. `lid` = how much of the pupil is covered. `brow`, `lean` = degrees.
const FACES: Record<Mood, Face> = {
  plain: { eye: {} },
  sleepy: { eye: { lid: 0.5 } },
  eager: { eye: { open: 1.3, pupil: 1.2 }, lean: 6 },
  shrewd: { eye: { open: 0.7, brow: 10 } },
  fancy: { eye: { glint: true, brow: -14 } },
  calm: { eye: { lid: 0.25, aside: -0.8 }, lean: -5 },
  open: { eye: { open: 1.2, pupil: 1.25, glint: true } },
  wary: { eye: { open: 0.85, aside: 1 }, lean: -3 },
  busy: { eye: { open: 1.1, pupil: 0.6 }, lean: 4 },
};

/** One of the family: a body that fits the name, the Eye for a head, and up to two things in its hands. Scales with `size`, its height. */
export function Figure({ look, size }: { look: Look | null; size: number }) {
  const reduced = useReducedMotion();
  const [grow] = useState(() => new Animated.Value(0.85));
  useEffect(() => {
    if (reduced) return grow.setValue(1);
    const a = Animated.spring(grow, { toValue: 1, speed: 6, bounciness: 14, useNativeDriver: true });
    a.start();
    return () => a.stop();
  }, [grow, reduced]);
  const u = size / 100;
  const { eye, lean = 0 } = FACES[look?.mood ?? 'plain'];
  return (
    <Animated.View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      aria-hidden
      style={{ width: 92 * u, height: size, transform: [{ scale: grow }, { rotate: `${lean}deg` }] }}>
      {BODIES[look?.body ?? 'bird'].map((part, i) => <Box key={i} part={part} u={u} color={look?.color ?? '#2B2E27'} blank={!look} />)}
      <Head {...eye} u={u} color={look ? INK : '#4A4E44'} pupilColor={look ? ACID : INK} />
      {look?.holds.map((emoji, i) => (
        <View key={emoji} style={{ position: 'absolute', top: (i ? 52 : 62) * u, left: (i ? 69 : -3) * u, width: 26 * u, height: 26 * u, borderRadius: 13 * u, backgroundColor: '#FFF', borderWidth: 1.6 * u, borderColor: INK, alignItems: 'center', justifyContent: 'center' }}>
          <T allowFontScaling={false} style={{ fontSize: 13 * u, lineHeight: 17.5 * u }}>{emoji}</T>
        </View>
      ))}
    </Animated.View>
  );
}

function Box({ part: [x, y, width, height, corners, tone, turn = 0], u, color, blank }: { part: Part; u: number; color: string; blank: boolean }) {
  const [a, b, c, d] = typeof corners === 'number' ? [corners, corners, corners, corners] : corners;
  const box = {
    position: 'absolute', left: x * u, top: y * u, width: width * u, height: height * u, overflow: 'hidden', transform: [{ rotate: `${turn}deg` }],
    borderTopLeftRadius: a * u, borderTopRightRadius: b * u, borderBottomRightRadius: c * u, borderBottomLeftRadius: d * u,
  } as const;
  if (tone === 'line') return <View style={[box, { borderWidth: 3.5 * u, borderColor: blank ? color : INK }]} />;
  if (tone === 'ink') return <View style={[box, { backgroundColor: blank ? color : INK }]} />;
  // Dark and light are washes over the main colour, so one colour per person is enough.
  return (
    <View style={[box, { backgroundColor: color }]}>
      {tone !== 'main' && <View style={{ flex: 1, backgroundColor: tone === 'dark' ? 'rgba(0,0,0,0.32)' : 'rgba(255,255,255,0.55)' }} />}
    </View>
  );
}

function Head({ open = 1, pupil = 1, aside = 0, lid = 0, glint, brow, u, color, pupilColor }: Eye & { u: number; color: string; pupilColor: string }) {
  const lens = 39 * u;
  const dot = 21 * u * pupil;
  return (
    <View style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 50 * u, alignItems: 'center', justifyContent: 'center' }}>
      {brow !== undefined && <View style={{ position: 'absolute', top: 3 * u, width: 26 * u, height: 4 * u, borderRadius: 2 * u, backgroundColor: color, transform: [{ rotate: `${brow}deg` }] }} />}
      <View style={{ position: 'absolute', transform: [{ scaleY: open }] }}>
        <View style={{ width: lens, height: lens, backgroundColor: color, borderTopLeftRadius: lens, borderBottomRightRadius: lens, transform: [{ rotate: '45deg' }] }} />
      </View>
      <View style={{ width: dot, height: dot * Math.min(open, 1), borderRadius: dot, overflow: 'hidden', backgroundColor: pupilColor, transform: [{ translateX: aside * 8 * u }] }}>
        <View style={{ height: `${lid * 100}%`, backgroundColor: color }} />
        {glint && <View style={{ position: 'absolute', right: dot * 0.18, top: dot * 0.18, width: dot * 0.32, height: dot * 0.32, borderRadius: dot, backgroundColor: color }} />}
      </View>
    </View>
  );
}
