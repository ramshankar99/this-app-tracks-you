import { router } from 'expo-router';
import { Pressable } from 'react-native';

import { DIM, T } from './ui';

export function PrivacyLink() {
  return (
    <Pressable accessibilityRole="link" onPress={() => router.push('/privacy')} style={{ minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' }}>
      <T size="small" color={DIM} style={{ textDecorationLine: 'underline' }}>Privacy policy</T>
    </Pressable>
  );
}
