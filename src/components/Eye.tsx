import { useEffect, useState } from 'react';
import { Animated, Modal, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useStore } from '../state';
import { Silhouette } from './Silhouette';
import { ACID, Button, DIM, INK, LINE, T, useReducedMotion } from './ui';

/** The eye's shape: a lens with a pupil. */
export function Lens({ size, color = ACID, pupil = INK }: { size: number; color?: string; pupil?: string }) {
  const lens = size * 0.78;
  return (
    <View style={{ width: size * 1.15, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          position: 'absolute', width: lens, height: lens, backgroundColor: color,
          borderTopLeftRadius: lens, borderBottomRightRadius: lens, transform: [{ rotate: '45deg' }],
        }}
      />
      <View style={{ width: size * 0.42, height: size * 0.42, borderRadius: size, backgroundColor: pupil }} />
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

export function EyeButton() {
  const { count, dispatch } = useStore();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`The Eye. ${count} signals collected. Open your profile so far.`}
      onPress={() => dispatch({ type: 'eye', open: true })}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, minWidth: 44, justifyContent: 'flex-end' }}>
      <T mono bold color={ACID}>{count}</T>
      <EyeIcon count={count} />
    </Pressable>
  );
}

/** The way out on the left, the Eye on the right. */
export function TopBar({ exit, eye = true }: { exit: { text: string; label: string; onPress: () => void }; eye?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 4 }}>
      <Pressable accessibilityRole="button" accessibilityLabel={exit.label} onPress={exit.onPress} style={{ minHeight: 44, minWidth: 44, justifyContent: 'center' }}>
        <T>{exit.text}</T>
      </Pressable>
      {eye && <EyeButton />}
    </View>
  );
}

export function EyePanel() {
  const { eyeOpen, guesses, count, dispatch } = useStore();
  const close = () => dispatch({ type: 'eye', open: false });
  return (
    <Modal visible={eyeOpen} animationType="fade" onRequestClose={close}>
      <SafeAreaView style={{ flex: 1, backgroundColor: INK }}>
        <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
          <T bold size="big" accessibilityRole="header">You, so far</T>
          <T color={DIM}>{`${count} signals. ${guesses.length} guesses.`}</T>
          <Silhouette guesses={guesses} />
          {guesses.length === 0 && <T>Nothing yet. Give it a minute.</T>}
          {guesses.map((g) => (
            <GuessRow key={g.id} guess={g.guess} because={g.because} confidence={g.confidence} />
          ))}
        </ScrollView>
        <View style={{ padding: 20 }}>
          <Button title="Close the Eye" onPress={close} />
        </View>
      </SafeAreaView>
    </Modal>
  );
}

export function GuessRow({ guess, because, confidence }: { guess: string; because: string; confidence: string }) {
  return (
    <View accessible style={{ borderTopWidth: 1, borderColor: LINE, paddingTop: 12, gap: 2 }}>
      <T bold>{guess}</T>
      <T size="small" color={DIM}>{because}</T>
      <T size="small" mono color={ACID}>{confidence}</T>
    </View>
  );
}
