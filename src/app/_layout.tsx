import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { INK } from '../components/ui';
import { Provider } from '../state';

export default function Layout() {
  return (
    <Provider>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: INK } }} />
    </Provider>
  );
}
