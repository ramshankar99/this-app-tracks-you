import { router } from 'expo-router';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { TopBar } from '../components/Eye';
import { Figure } from '../components/Persona';
import { ACID, Button, DIM, INK, Page, T } from '../components/ui';
import { personaOf } from '../content/persona.ts';
import { useStore } from '../state';

/** One question, one button. Opened from the app list, the profile, or the end of the profile. */
export default function Erase() {
  const { guesses, signals, hasProfile, trouble, dispatch } = useStore();
  if (!hasProfile) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: INK }}>
        <Page title="Who are you?" action={<Button title="Start again" onPress={() => router.dismissTo('/')} />}>
          <View style={{ alignItems: 'center', paddingVertical: 20 }}><Figure look={null} size={220} /></View>
          <T size="mid">{trouble ?? 'We have no idea. It is all gone.'}</T>
          <T color={DIM}>Most apps do not have this button.</T>
        </Page>
      </SafeAreaView>
    );
  }
  const persona = personaOf(signals);
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: INK }}>
      <TopBar eye={false} exit={{ text: 'Back', label: 'Back', onPress: () => router.back() }} />
      <Page title="Erase me" action={<Button title="Erase me" onPress={() => dispatch({ type: 'erase' })} />}>
        <View style={{ alignItems: 'center', backgroundColor: ACID, borderRadius: 26, paddingVertical: 20 }}><Figure look={persona.look} size={220} /></View>
        <T size="mid">{`${persona.name}, made from ${guesses.length} ${guesses.length === 1 ? 'guess' : 'guesses'} and held only on this phone.`}</T>
      </Page>
    </SafeAreaView>
  );
}
