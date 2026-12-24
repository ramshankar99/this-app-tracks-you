import type { Guess } from './rules.ts';

// Menu paths checked against Apple and Google support pages, December 2026. Names vary by phone maker.
export const PROTECT = [
  { lesson: 1, does: 'Stop apps following you around',
    ios: 'Settings › Privacy & Security › Tracking. Turn off “Allow Apps to Request to Track”.',
    android: 'Settings › Privacy › Ads › Delete advertising ID.' },
  { lesson: 2, does: 'Set a daily limit on one feed',
    ios: 'Settings › Screen Time. Set a limit for the app.',
    android: 'Settings › Digital Wellbeing › App timers.' },
  { lesson: 3, does: 'Share a rough location, not an exact one',
    ios: 'Settings › Privacy & Security › Location Services › pick an app. Turn off “Precise Location”.',
    android: 'Settings › Location › App location permissions › pick an app. Turn off “Use precise location”.' },
  { lesson: 4, does: 'Compare prices in a private tab',
    ios: 'Safari › More › New Private Tab. It hides past visits, not everything.',
    android: 'Chrome › Menu › New Incognito tab. It hides past visits, not everything.' },
  { lesson: 5, does: 'Check who can see your photos',
    ios: 'Settings › Privacy & Security › Photos › pick an app.',
    android: 'Settings › Security & privacy › Privacy › Permission manager › Photos and videos.' },
  { lesson: 6, does: 'Check who can read your health data',
    ios: 'Settings › Health › Data Access & Devices.',
    android: 'Settings › Security & privacy › Privacy controls › Health Connect › App permissions.' },
  { lesson: 7, does: 'Share a photo without its location',
    ios: 'Photos › Share › Options. Turn off “Location”.',
    android: 'Camera › Settings. Turn off saving the location. The name varies.' },
  { lesson: 8, does: 'Check who can read your contacts',
    ios: 'Settings › Privacy & Security › Contacts › pick an app.',
    android: 'Settings › Security & privacy › Privacy › Permission manager › Contacts.' },
  { lesson: 9, does: 'Check who can use your microphone',
    ios: 'Settings › Privacy & Security › Microphone.',
    android: 'Settings › Security & privacy › Privacy › Permission manager › Microphone.' },
];

/** The three settings that fit this profile best come first: the ones for the apps its strongest guesses came from. */
export function protectFor(guesses: Guess[]) {
  const order = [...new Set(guesses.flatMap((g) => g.from))];
  const rank = (lesson: number) => (order.includes(lesson) ? order.indexOf(lesson) : order.length + lesson);
  return [...PROTECT].sort((a, b) => rank(a.lesson) - rank(b.lesson));
}

// Where someone lives, who they live with and when they are out: funny in private, risky in a feed.
const PRIVATE = ['where', 'home', 'housing', 'empty', 'work', 'weekend', 'regular', 'mornings', 'people', 'evenings', 'faces', 'closest'];

/** The guesses that may go in a shared picture. */
export const shareable = (guesses: Guess[]) => guesses.filter((g) => !PRIVATE.includes(g.group));
