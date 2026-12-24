import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SIGNALS, chipFor } from '../content/signals.ts';
import { useStore } from '../state';
import { ACID, Button, INK, T, useReducedMotion } from './ui';

/** Shows the first queued signal and blocks the lesson underneath until it is dismissed. */
export function NotedChip() {
  const { queue } = useStore();
  return queue.length ? <Chip key={queue[0]} /> : null;
}

function Chip() {
  const { queue, signals, dispatch } = useStore();
  const id = queue[0];
  const text = chipFor(id, signals);
  const { silent, why } = SIGNALS[id];
  const [open, setOpen] = useState(false);
  const reduced = useReducedMotion();
  const insets = useSafeAreaInsets();
  const [y] = useState(() => new Animated.Value(60));

  useEffect(() => {
    AccessibilityInfo.announceForAccessibility(`Noted. ${text}`);
  }, [text]);
  useEffect(() => {
    if (reduced) return y.setValue(0);
    const slide = Animated.spring(y, { toValue: 0, speed: 18, bounciness: 6, useNativeDriver: true });
    slide.start();
    return () => slide.stop();
  }, [reduced, y]);

  return (
    <View style={styles.scrim} accessibilityViewIsModal>
      <Animated.View style={[styles.card, { paddingBottom: insets.bottom + 16, transform: [{ translateY: y }] }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${text} Why it matters`}
          accessibilityState={{ expanded: open }}
          onPress={() => setOpen(!open)}
          style={{ gap: 4, minHeight: 44 }}>
          <T mono size="small" color={INK}>{silent ? 'NOTED, SILENTLY' : 'NOTED'}</T>
          <T bold size="mid" color={INK}>{text}</T>
          {open ? <T color={INK}>{why}</T> : <T color={INK} style={{ textDecorationLine: 'underline' }}>Why it matters</T>}
        </Pressable>
        <Button title="Okay" bg={INK} fg={ACID} onPress={() => dispatch({ type: 'chipSeen' })} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(11,12,10,0.55)', justifyContent: 'flex-end' },
  card: { backgroundColor: ACID, borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: 20, gap: 14 },
});
