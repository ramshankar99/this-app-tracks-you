import * as Haptics from 'expo-haptics';
import { AccessibilityInfo, Platform } from 'react-native';

/**
 * One light tap from the phone. Does nothing if the phone's own touch feedback is off, or with Reduce Motion on.
 * On Android it uses the system's touch feedback, which follows that setting and needs no vibration permission.
 */
export async function buzz() {
  if (Platform.OS === 'web') return;
  try {
    if (await AccessibilityInfo.isReduceMotionEnabled()) return;
    if (Platform.OS === 'android') await Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Context_Click);
    else await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  } catch {
    // Some phones cannot do this. Nothing depends on it.
  }
}
