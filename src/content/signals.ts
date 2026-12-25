// Everything the app can notice. A card's text has at most 8 words, and its "why" at most 20.

export type Topic = 'Food' | 'Travel' | 'Pets' | 'Money' | 'Fitness' | 'Home' | 'Gaming' | 'Style';
export type PlaceId = 'canal' | 'hill' | 'office' | 'campus' | 'cafe' | 'gym' | 'park' | 'shops' | 'venue';
export type Energy = 'out' | 'in';

export const PLACES: Record<PlaceId, { name: string; emoji: string; home?: boolean }> = {
  canal: { name: 'Canal Flats', emoji: '🏢', home: true },
  hill: { name: 'Hill Houses', emoji: '🏡', home: true },
  office: { name: 'Office Park', emoji: '💼' },
  campus: { name: 'Campus', emoji: '🎓' },
  cafe: { name: 'Café Row', emoji: '☕' },
  gym: { name: 'Gym', emoji: '🏋️' },
  park: { name: 'Park', emoji: '🌳' },
  shops: { name: 'Shops', emoji: '🛍️' },
  venue: { name: 'Music Hall', emoji: '🎵' },
};

export type Signals = Partial<{
  phoneModel: string;
  phoneAge: number; // years
  timeZone: string;
  name: string;
  language: string;
  ageBand: '16–17' | '18–24' | '25–39' | '40–59' | '60+';
  hour: number; // 0–23
  signIn: 'email' | 'social';
  battery: number; // percent
  likes: Topic[];
  linger: { topic: Topic; secs: number };
  skim: { topic: Topic; secs: number };
  backTo: Topic;
  at9: PlaceId;
  at18: PlaceId;
  at23: PlaceId;
  sat: PlaceId;
  mapSecs: number; // average per answer
  tier: 'low' | 'mid' | 'high';
  pickSecs: number;
  compared: boolean;
  gift: 'baby' | 'dog' | 'game';
  timer: 'bought' | 'left';
  timerSecs: number;
  plan: 'party' | 'trip' | 'quiet' | 'project';
  energy: Energy | 'mixed' | 'none';
  slowest: { name: string; secs: number; liked: boolean };
  bedtime: 22 | 24 | 26; // 26 = after midnight
  activity: 'rarely' | 'some' | 'daily';
  goal: 'sleep' | 'energy' | 'routine' | 'slow';
  lateBy: number; // hours past the bedtime they gave
  photoAccess: 'all' | 'some';
  photoPlace: PlaceId; // where most of the chosen photos were taken
  photoTime: 'morning' | 'evening';
  faces: 'me' | 'family' | 'friends' | 'things';
}>;

export type SignalId = keyof Signals;

type Meta<K extends SignalId> = {
  lesson: number;
  // The yellow card, for signals worth interrupting for.
  card?: {
    silent: boolean; // true = the user never typed or tapped it on purpose
    text: (v: NonNullable<Signals[K]>) => string;
    why: string;
  };
};

const secs = (n: number) => `${n} ${n === 1 ? 'second' : 'seconds'}`;
const clock = (h: number) => `${h % 12 || 12}${h < 12 ? 'am' : 'pm'}`;
export const cityOf = (tz: string) => tz.split('/').pop()!.replace(/_/g, ' ');
export { clock, secs };

export const SIGNALS: { [K in SignalId]-?: Meta<K> } = {
  // 1 Joinish
  phoneModel: { lesson: 1 },
  phoneAge: { lesson: 1, card: { silent: true, text: (v) => (v < 1 ? 'Phone generation: this year.' : `Phone generation: about ${v} years old.`), why: 'How long you keep a phone says something about how you spend.' } },
  timeZone: { lesson: 1 },
  name: { lesson: 1 },
  language: { lesson: 1, card: { silent: true, text: (v) => `Phone language: ${v}.`, why: 'Language plus time zone is a good guess at your country, and sometimes your roots.' } },
  ageBand: { lesson: 1 },
  hour: { lesson: 1 },
  signIn: { lesson: 1 },
  battery: { lesson: 1, card: { silent: true, text: (v) => `Battery at ${v}%.`, why: 'Apps can read this without asking. It hints at your day, and helps recognise your phone.' } },
  // 2 Scrollish
  linger: { lesson: 2, card: { silent: true, text: (v) => `You paused ${secs(v.secs)} on ${v.topic}. Noted.`, why: 'You never tapped anything. Stopping to look was enough.' } },
  likes: { lesson: 2 },
  skim: { lesson: 2, card: { silent: true, text: (v) => `You rushed past ${v.topic}.`, why: 'Skipping is a signal too. It tells the feed what not to waste on you.' } },
  backTo: { lesson: 2, card: { silent: true, text: (v) => `You went back to ${v}.`, why: 'Going back for a second look is one of the clearest signs of interest.' } },
  // 3 Mapish
  at9: { lesson: 3 },
  at18: { lesson: 3 },
  at23: { lesson: 3 },
  sat: { lesson: 3 },
  mapSecs: { lesson: 3, card: { silent: true, text: (v) => `You answered in about ${secs(v)} each.`, why: 'Fast answers suggest a fixed routine. A real map would not need to ask.' } },
  // 4 Buyish
  tier: { lesson: 4 },
  pickSecs: { lesson: 4, card: { silent: true, text: (v) => `You took ${secs(v)} to choose.`, why: 'Hesitating can suggest the price is close to your limit.' } },
  compared: { lesson: 4 },
  gift: { lesson: 4 },
  timer: { lesson: 4, card: { silent: false, text: (v) => (v === 'bought' ? 'You bought. The timer was fake.' : 'You walked away. The timer was fake.'), why: 'Some shops use timers that simply restart. Your reaction shows if pressure works on you.' } },
  timerSecs: { lesson: 4 },
  // 5 Dateish
  plan: { lesson: 5 },
  energy: { lesson: 5, card: { silent: true, text: (v) => ({ out: 'You mostly chose outgoing people.', in: 'You mostly chose homebodies.', mixed: 'You chose a real mix.', none: 'You said no to everyone.' })[v], why: 'Five quick choices already show a pattern. Real apps may see thousands.' } },
  slowest: { lesson: 5, card: { silent: true, text: (v) => `You studied ${v.name} for ${secs(v.secs)}.`, why: 'Your answer was yes or no. Your pause said something more.' } },
  // 6 Fitish
  bedtime: { lesson: 6 },
  activity: { lesson: 6 },
  goal: { lesson: 6 },
  lateBy: { lesson: 6, card: { silent: true, text: () => 'It is past your bedtime.', why: 'The app compared your answer with your phone clock. No sensor needed.' } },
  // 7 Snapish
  photoAccess: { lesson: 7, card: { silent: false, text: (v) => (v === 'all' ? 'You opened every photo to share three.' : 'You shared only what you chose.'), why: 'Full access can cover every picture on your phone, including old ones you forgot.' } },
  photoPlace: { lesson: 7, card: { silent: true, text: (v) => `Hidden in your photos: ${PLACES[v].name}.`, why: 'Photos can carry the exact spot they were taken. Sharing the picture can share the place.' } },
  photoTime: { lesson: 7, card: { silent: true, text: (v) => `Your photos are mostly from ${v === 'morning' ? 'mornings' : 'evenings'}.`, why: 'Every photo stores a date and time. A few hundred of them draw your week.' } },
  faces: { lesson: 7 },
};

export type Card = { heading: string; text: string; why: string; open: boolean }; // open: show `why` straight away

/** The card for a signal, if it has one and the signal is known. */
export function cardFor(id: SignalId, s: Signals): Card | undefined {
  const { card } = SIGNALS[id];
  if (!card || s[id] === undefined || s[id] === null) return undefined;
  return { heading: card.silent ? 'NOTED, SILENTLY' : 'NOTED', text: (card.text as (v: unknown) => string)(s[id]), why: card.why, open: false };
}

/** Whether anything is known from this app yet, finished or not. */
export const knownFrom = (lesson: number, s: Signals) => (Object.keys(s) as SignalId[]).some((id) => SIGNALS[id].lesson === lesson);
