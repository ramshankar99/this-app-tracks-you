import type { Guess } from './rules.ts';

type Buyer = {
  id: string; emoji: string; name: string;
  uses: [group: string, use: string][]; // first group the user has a guess for wins
  fallback: string;
  reality: string;
};

export const BUYERS: Buyer[] = [
  { id: 'ads', emoji: '📣', name: 'An advertiser',
    uses: [
      ['pressure', 'Decides whether to show you countdowns or patience.'],
      ['secret', 'Shows you ads for the thing you never admitted to.'],
      ['interest', 'Fills your screen with it for weeks.'],
      ['budget', 'Chooses which price range you see first.'],
    ],
    fallback: 'Shows you something generic, and watches what you do next.',
    reality: 'Common. This is how much of the free internet is paid for.' },
  { id: 'insurer', emoji: '📋', name: 'An insurer',
    uses: [
      ['fitness', 'Could treat your habits as a clue to future costs.'],
      ['sleep', 'Could treat your sleep as a clue to risk.'],
      ['pace', 'Could read a busy life as a risk.'],
      ['housing', 'Could guess which cover to sell you.'],
      ['home', 'Could use your area to help set a price.'],
    ],
    fallback: 'Could look for patterns in your routine to estimate risk.',
    reality: 'Possible, but restricted in many places.' },
  { id: 'scammer', emoji: '🎣', name: 'A scammer',
    uses: [
      ['empty', 'Knows when nobody is likely to be home.'],
      ['pressure', 'Knows whether “act now” is worth trying.'],
      ['closest', 'Pretends to be someone you trust.'],
      ['people', 'Writes a message about someone you care about.'],
      ['where', 'Pretends to be a local bank or delivery service.'],
    ],
    fallback: 'Uses your name and phone model to sound convincing.',
    reality: 'Illegal, but possible when data leaks or is sold on.' },
  { id: 'employer', emoji: '💼', name: 'An employer',
    uses: [
      ['sleep', 'Could wonder about your mornings.'],
      ['mornings', 'Could wonder how rested you are.'],
      ['work', 'Could check it against what you told them.'],
      ['social', 'Could decide whether you “fit in”.'],
      ['caution', 'Could judge how careful you are with data.'],
    ],
    fallback: 'Could look you up and fill the gaps with assumptions.',
    reality: 'Possible, but restricted in many places.' },
];

export function useFor(buyer: Buyer, guesses: Guess[]) {
  for (const [group, use] of buyer.uses) {
    const g = guesses.find((x) => x.group === group);
    if (g) return { guess: g.guess, use };
  }
  return { guess: null, use: buyer.fallback };
}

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

/** The opening portrait: the four strongest guesses, read as one paragraph. */
export const portrait = (guesses: Guess[]) =>
  guesses.length ? guesses.slice(0, 4).map((g) => g.guess).join(' ') : 'We could not work you out. Well played.';

// Where someone lives, who they live with and when they are out: funny in private, risky in a feed.
const PRIVATE = ['where', 'home', 'housing', 'empty', 'work', 'weekend', 'regular', 'mornings', 'people', 'evenings', 'faces', 'closest'];

/** The guesses that may go in a shared picture. */
export const shareable = (guesses: Guess[]) => guesses.filter((g) => !PRIVATE.includes(g.group));
