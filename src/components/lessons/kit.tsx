import type { ReactNode } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { T } from '../ui';

export type LessonProps = { finish: () => void };

/** The bright, scrollable body of a fake app. */
export function Fake({ bg, children }: { bg: string; children: ReactNode }) {
  return (
    <ScrollView style={{ flex: 1, backgroundColor: bg }} contentContainerStyle={{ padding: 20, paddingBottom: 40, gap: 14 }} keyboardShouldPersistTaps="handled">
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
