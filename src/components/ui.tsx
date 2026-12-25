import { useEffect, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, Platform, Pressable, ScrollView, StyleSheet, Text, View, type PressableProps, type StyleProp, type TextProps, type ViewStyle } from 'react-native';

export const INK = '#0B0C0A';
export const PANEL = '#1A1C18';
export const LINE = '#3A3D36';
export const PAPER = '#F4F5EF';
export const DIM = '#A9ADA2';
export const ACID = '#E4FF1A';
export const MONO = Platform.select({ ios: 'Menlo', default: 'monospace' });

const sizes = { huge: 40, big: 28, mid: 20, body: 17, small: 14 };

type TProps = TextProps & { size?: keyof typeof sizes; bold?: boolean; color?: string; mono?: boolean };
export function T({ size = 'body', bold, color = PAPER, mono, style, ...rest }: TProps) {
  const fontSize = sizes[size];
  return (
    <Text
      {...rest}
      style={[
        { fontSize, lineHeight: Math.round(fontSize * (fontSize > 24 ? 1.15 : 1.4)), color },
        bold && { fontWeight: '800', letterSpacing: fontSize > 24 ? -0.6 : 0 },
        mono && { fontFamily: MONO },
        style,
      ]}
    />
  );
}

type BProps = PressableProps & { title: string; bg?: string; fg?: string; quiet?: boolean };
export function Button({ title, bg = ACID, fg = INK, quiet, style, ...rest }: BProps) {
  return (
    <Pressable
      accessibilityRole="button"
      {...rest}
      style={({ pressed }) => [
        styles.button,
        quiet ? { borderWidth: 1.5, borderColor: fg } : { backgroundColor: bg },
        (pressed || rest.disabled) && { opacity: rest.disabled ? 0.4 : 0.75 },
        style as object,
      ]}>
      <T bold color={fg} style={{ textAlign: 'center' }}>{title}</T>
    </Pressable>
  );
}

export function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduced);
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => sub.remove();
  }, []);
  return reduced;
}

/** Appears after `delay`. Its space is kept from the start, so nothing jumps. */
export function FadeIn({ delay, style, children }: { delay: number; style?: StyleProp<ViewStyle>; children: ReactNode }) {
  const reduced = useReducedMotion();
  const [opacity] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (reduced) return opacity.setValue(1);
    const a = Animated.timing(opacity, { toValue: 1, delay, duration: 300, useNativeDriver: true });
    a.start();
    return () => a.stop();
  }, [delay, opacity, reduced]);
  return <Animated.View style={[style, { opacity }]}>{children}</Animated.View>;
}

/** A scrolling page with its buttons fixed at the bottom. */
export function Page({ title, children, action }: { title?: string; children: ReactNode; action: ReactNode }) {
  return (
    <>
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 20, paddingVertical: 4, gap: 14 }}>
        {title && <T bold size="huge" accessibilityRole="header">{title}</T>}
        {children}
      </ScrollView>
      <View style={{ paddingHorizontal: 20, paddingVertical: 12, gap: 10 }}>{action}</View>
    </>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: 52, borderRadius: 14, paddingHorizontal: 20, paddingVertical: 12, justifyContent: 'center' },
});
