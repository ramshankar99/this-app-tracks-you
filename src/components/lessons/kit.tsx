import type { ReactNode } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { T } from '../ui';

export type LessonProps = { finish: () => void };

/**
 * The bright, scrollable body of a fake app. Content sits at the bottom, under the thumb and next to the chip's button.
 * Use `top` for a step with a text field, which the keyboard would cover. Give it a `key` per step so each one starts unscrolled.
 */
export function Fake({ bg, top, children }: { bg: string; top?: boolean; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: bg }}
      contentContainerStyle={{ flexGrow: 1, justifyContent: top ? 'flex-start' : 'flex-end', padding: 20, paddingBottom: insets.bottom + 20, gap: 14 }}
      keyboardShouldPersistTaps="handled">
      {children}
    </ScrollView>
  );
}

export function Choice({ label, emoji, detail, color, bg = '#FFF', onPress }: { label: string; emoji?: string; detail?: string; color: string; bg?: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={detail ? `${label}, ${detail}` : label}
      onPress={onPress}
      style={({ pressed }) => ({ minHeight: 60, borderRadius: 14, padding: 16, backgroundColor: bg, flexDirection: 'row', alignItems: 'center', gap: 14, opacity: pressed ? 0.7 : 1 })}>
      {emoji && <T size="big">{emoji}</T>}
      <View style={{ flex: 1 }}>
        <T bold color={color}>{label}</T>
        {detail && <T color={color}>{detail}</T>}
      </View>
    </Pressable>
  );
}
