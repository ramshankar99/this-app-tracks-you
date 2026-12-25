import AsyncStorage from '@react-native-async-storage/async-storage';

import { LESSONS } from './content/lessons.ts';
import { SIGNALS, type Signals } from './content/signals.ts';

// The one thing this app can write, and only when the user turns it on. It stays out of cloud backups:
// iOS by the library's default, Android through `allowBackup` in app.json.
export type Saved = { signals: Signals; done: number[]; quick: boolean; told: string[]; wrong: string[] };

const KEY = 'profile-v1'; // change this if saved answers stop making sense to the rules

// One at a time, so a slow save can never land after an erase.
let last: Promise<unknown> = Promise.resolve();
const inOrder = (job: () => Promise<void>) => {
  const mine = last.then(job);
  last = mine.catch(() => {});
  return mine;
};

export const save = (s: Saved) => inOrder(() => AsyncStorage.setItem(KEY, JSON.stringify(s)));
export const forget = () => inOrder(() => AsyncStorage.removeItem(KEY));

/** What was saved, or null if there is nothing usable. */
export async function load(): Promise<Saved | null> {
  try {
    const s = JSON.parse((await AsyncStorage.getItem(KEY)) ?? 'null');
    if (!s || !Array.isArray(s.done) || !Array.isArray(s.told) || typeof s.signals !== 'object' || !s.signals) return null;
    return { signals: Object.fromEntries(Object.entries(s.signals).filter(([id]) => id in SIGNALS)), done: s.done.filter((id: number) => LESSONS.some((l) => l.id === id)), quick: s.quick === true, told: s.told, wrong: Array.isArray(s.wrong) ? s.wrong : [] };
  } catch {
    return null;
  }
}
