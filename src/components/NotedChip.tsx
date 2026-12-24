import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SIGNALS, chipFor } from '../content/signals.ts';
import { buzz } from '../buzz';
import { useStore } from '../state';
import { ACID, Button, INK, T, useReducedMotion } from './ui';

// The chip opens and closes right under the thumb, so a quick double tap must not skip it or answer the next question.
const GUARD_MS = 300;
let hinted = false; // the tip about tapping anywhere is only needed once

/** Shows the first queued signal and blocks the lesson underneath until just after it is dismissed. */
export function NotedChip() {
  const { queue } = useStore();
  const showing = queue.length > 0;
  const [clear, setClear] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setClear(!showing), showing ? 0 : GUARD_MS);
    return () => clearTimeout(t);
  }, [showing]);
  if (showing) return <Chip key={queue[0]} />;
  return clear ? null : <View style={StyleSheet.absoluteFill} />;
}

function Chip() {
  const { queue, signals, insight, dispatch } = useStore();
  const id = queue[0];
  const text = insight?.guess ?? chipFor(id, signals);
  const { silent, why } = SIGNALS[id];
  const [hint] = useState(!hinted);
  useEffect(() => {
    hinted = true;
    buzz();
  }, []);
  const [open, setOpen] = useState(false);
  const [shownAt] = useState(() => Date.now());
  const reduced = useReducedMotion();
  const insets = useSafeAreaInsets();
  const [y] = useState(() => new Animated.Value(60));

  useEffect(() => {
    AccessibilityInfo.announceForAccessibility(`Noted. ${text} ${insight?.because ?? ''}`);
  }, [text, insight]);
  useEffect(() => {
    if (reduced) return y.setValue(0);
    const slide = Animated.spring(y, { toValue: 0, speed: 18, bounciness: 6, useNativeDriver: true });
    slide.start();
    return () => slide.stop();
  }, [reduced, y]);

  const dismiss = () => {
    if (Date.now() - shownAt >= GUARD_MS) dispatch({ type: 'chipSeen' });
  };

  return (
    <View style={styles.scrim} accessibilityViewIsModal>
      {/* Tapping anywhere outside the card moves on. Screen readers and keyboards use the button instead. */}
      <Pressable testID="chip-scrim" accessible={false} focusable={false} aria-hidden onPress={dismiss} style={StyleSheet.absoluteFill} />
      <Animated.View style={[styles.card, { paddingBottom: insets.bottom + 16, transform: [{ translateY: y }] }]}>
        <ScrollView style={{ flexGrow: 0, flexShrink: 1 }}>
          {insight ? (
            <View accessible style={{ gap: 4 }}>
              <T mono size="small" color={INK}>IT GUESSED</T>
              <T bold size="mid" color={INK}>{text}</T>
              <T color={INK}>{insight.because}</T>
            </View>
          ) : <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${text} Why it matters`}
            accessibilityState={{ expanded: open }}
            onPress={() => setOpen(!open)}
            style={{ gap: 4, minHeight: 44 }}>
            <T mono size="small" color={INK}>{silent ? 'NOTED, SILENTLY' : 'NOTED'}</T>
            <T bold size="mid" color={INK}>{text}</T>
            {open ? <T color={INK}>{why}</T> : <T color={INK} style={{ textDecorationLine: 'underline' }}>Why it matters</T>}
          </Pressable>}
        </ScrollView>
        <Button title="Okay" bg={INK} fg={ACID} onPress={dismiss} />
        {hint && <T size="small" color={INK} aria-hidden style={{ textAlign: 'center' }}>Or tap anywhere above.</T>}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(11,12,10,0.55)', justifyContent: 'flex-end' },
  card: { maxHeight: '85%', backgroundColor: ACID, borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: 20, gap: 14 },
});
