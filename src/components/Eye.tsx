import { useEffect, useState } from 'react';
import { Animated, Pressable, View } from 'react-native';

import { useStore } from '../state';
import { ACID, INK, T, useReducedMotion } from './ui';

/** The eye's shape: a lens with a pupil. */
function Lens({ size }: { size: number }) {
  const lens = size * 0.78;
  return (
    <View style={{ width: size * 1.15, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          position: 'absolute', width: lens, height: lens, backgroundColor: ACID,
          borderTopLeftRadius: lens, borderBottomRightRadius: lens, transform: [{ rotate: '45deg' }],
        }}
      />
      <View style={{ width: size * 0.42, height: size * 0.42, borderRadius: size, backgroundColor: INK }} />
    </View>
  );
}

/** The eye itself. It blinks whenever `count` changes. */
export function EyeIcon({ size = 26, count = 0 }: { size?: number; count?: number }) {
  const reduced = useReducedMotion();
  const [open] = useState(() => new Animated.Value(1));
  useEffect(() => {
    if (reduced) return;
    const blink = Animated.sequence([
      Animated.timing(open, { toValue: 0.08, duration: 90, useNativeDriver: true }),
      Animated.timing(open, { toValue: 1, duration: 160, useNativeDriver: true }),
    ]);
    blink.start();
    return () => {
      blink.stop();
      open.setValue(1);
    };
  }, [count, open, reduced]);
  return (
    <Animated.View style={{ transform: [{ scaleY: open }] }}>
      <Lens size={size} />
    </Animated.View>
  );
}

/** How many signals it has so far. */
export function EyeCount() {
  const { count } = useStore();
  return (
    <View accessible accessibilityLabel={`${count} signals collected`} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44 }}>
      <T mono bold color={ACID}>{count}</T>
      <EyeIcon count={count} />
    </View>
  );
}

/** The way out on the left, the Eye on the right. */
export function TopBar({ exit, eye = true }: { exit: { text: string; label: string; onPress: () => void }; eye?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 4 }}>
      <Pressable accessibilityRole="button" accessibilityLabel={exit.label} onPress={exit.onPress} style={{ minHeight: 44, minWidth: 44, justifyContent: 'center' }}>
        <T>{exit.text}</T>
      </Pressable>
      {eye && <EyeCount />}
    </View>
  );
}
