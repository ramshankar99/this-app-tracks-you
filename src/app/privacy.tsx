import { router } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, DIM, INK, T } from '../components/ui';
import { PRIVACY, PRIVACY_DATE } from '../content/privacy.ts';

export default function Privacy() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: INK }}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 18 }}>
        <T bold size="big" accessibilityRole="header">Privacy policy</T>
        {PRIVACY.map((p) => (
          <View key={p.title} style={{ gap: 4 }}>
            <T bold accessibilityRole="header">{p.title}</T>
            <T>{p.text}</T>
          </View>
        ))}
        <T size="small" color={DIM}>{`Last changed ${PRIVACY_DATE}.`}</T>
      </ScrollView>
      <View style={{ padding: 20 }}>
        <Button title="Back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
      </View>
    </SafeAreaView>
  );
}
