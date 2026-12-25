import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { useStore } from '../state';
import { ACID, DIM, INK, LINE, T } from './ui';

/** Turns saving on or off, with the way to erase everything next to it. Off is the default, and turning it off deletes the saved copy at once. */
export function KeepToggle() {
  const { keep, trouble, hasProfile, dispatch } = useStore();
  const detail = trouble ?? (keep ? 'On. Kept only on this phone, until you erase it.' : 'Off. Closing the app erases everything.');
  return (
    <View>
      <Pressable
        accessibilityRole="switch"
        aria-checked={keep}
        accessibilityLabel={`Remember me on this phone. ${detail}`}
        onPress={() => dispatch({ type: 'keep', on: !keep })}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 60, paddingTop: 12, borderTopWidth: 1, borderColor: LINE }}>
        <View style={{ flex: 1 }}>
          <T bold>Remember me on this phone</T>
          <T size="small" color={DIM}>{detail}</T>
        </View>
        <View style={{ width: 52, height: 32, borderRadius: 16, padding: 4, borderWidth: 1.5, borderColor: keep ? ACID : DIM, backgroundColor: keep ? ACID : INK, alignItems: keep ? 'flex-end' : 'flex-start' }}>
          <View style={{ width: 21, height: 21, borderRadius: 11, backgroundColor: keep ? INK : DIM }} />
        </View>
      </Pressable>
      {hasProfile && (
        <Pressable accessibilityRole="button" onPress={() => router.push('/erase')} style={{ minHeight: 48, justifyContent: 'center', alignSelf: 'flex-start' }}>
          <T bold color={ACID}>Erase me</T>
        </Pressable>
      )}
    </View>
  );
}
