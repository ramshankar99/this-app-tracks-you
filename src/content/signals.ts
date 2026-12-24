// Everything the app can notice. Each signal owns its chip (max 8 words) and its "why" (max 20 words).

export type Topic = 'Food' | 'Travel' | 'Pets' | 'Money' | 'Fitness' | 'Home' | 'Gaming' | 'Style';
export type PlaceId = 'canal' | 'hill' | 'office' | 'campus' | 'cafe' | 'gym' | 'park' | 'shops' | 'venue';
export type ContactId = 'landlord' | 'plumber' | 'sitter' | 'vet' | 'boss' | 'coach';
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
  want: string;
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
  contacts: 'all' | 'none';
  names: ContactId[];
  closest: 'family' | 'friend' | 'group' | 'work';
  wakeAsk: 'weather' | 'traffic' | 'news' | 'snooze';
  alarm: 0 | 5 | 6 | 7 | 8; // 0 = none, 8 = or later
  sleepLeft: number; // the most hours of sleep their bedtime and alarm allow
  nightAsk: 'timer' | 'music' | 'call' | 'lights';
}>;

export type SignalId = keyof Signals;

type Meta<K extends SignalId> = {
  lesson: number;
  silent: boolean; // true = the user never typed or tapped it on purpose
  chip: (v: NonNullable<Signals[K]>) => string;
  why: string;
};

const secs = (n: number) => `${n} ${n === 1 ? 'second' : 'seconds'}`;
const clock = (h: number) => `${h % 12 || 12}${h < 12 ? 'am' : 'pm'}`;
export const cityOf = (tz: string) => tz.split('/').pop()!.replace(/_/g, ' ');
export { clock, secs };
/** The most sleep that fits between bedtime and alarm. Unknown without a clear limit at both ends. */
export const sleepLeft = (bedtime: Signals['bedtime'], alarm: number) =>
  alarm >= 5 && alarm <= 7 && (bedtime === 24 || bedtime === 26) ? alarm + (bedtime === 24 ? 2 : 0) : undefined;

export const SIGNALS: { [K in SignalId]-?: Meta<K> } = {
  // 1 Joinish
  phoneModel: { lesson: 1, silent: true, chip: (v) => `Your phone: ${v.split(' ').slice(0, 5).join(' ')}.`, why: 'Any app can read this without asking. It hints at what you can spend.' },
  phoneAge: { lesson: 1, silent: true, chip: (v) => (v < 1 ? 'Phone generation: this year.' : `Phone generation: about ${v} years old.`), why: 'How long you keep a phone says something about how you spend.' },
  timeZone: { lesson: 1, silent: true, chip: (v) => `Your clock says ${cityOf(v)}.`, why: 'No location permission needed. Your clock settings already narrow down where you live.' },
  name: { lesson: 1, silent: false, chip: (v) => `Hello, ${v}. Noted.`, why: 'A name can hint at age, gender and background. It also makes messages feel personal.' },
  language: { lesson: 1, silent: true, chip: (v) => `Phone language: ${v}.`, why: 'Language plus time zone is a good guess at your country, and sometimes your roots.' },
  ageBand: { lesson: 1, silent: false, chip: (v) => `Age ${v}. Filed.`, why: 'Age is one of the first things advertisers pick when choosing who sees an ad.' },
  hour: { lesson: 1, silent: true, chip: (v) => `You signed up around ${clock(v)}.`, why: 'One time means little. Weeks of them show when you wake, work and sleep.' },
  signIn: { lesson: 1, silent: false, chip: (v) => (v === 'social' ? 'You took the shortcut.' : 'You took the longer way.'), why: 'Signing in with another account can link this app to what that company knows.' },
  battery: { lesson: 1, silent: true, chip: (v) => `Battery at ${v}%.`, why: 'Apps can read this without asking. It hints at your day, and helps recognise your phone.' },
  // 2 Scrollish
  linger: { lesson: 2, silent: true, chip: (v) => `You paused ${secs(v.secs)} on ${v.topic}. Noted.`, why: 'You never tapped anything. Stopping to look was enough.' },
  likes: { lesson: 2, silent: false, chip: (v) => (v.length ? `You liked ${v.length} of 8 posts.` : 'You liked nothing. Also interesting.'), why: 'Likes are what you say you enjoy. Apps compare them with what you actually watch.' },
  skim: { lesson: 2, silent: true, chip: (v) => `You rushed past ${v.topic}.`, why: 'Skipping is a signal too. It tells the feed what not to waste on you.' },
  backTo: { lesson: 2, silent: true, chip: (v) => `You went back to ${v}.`, why: 'Going back for a second look is one of the clearest signs of interest.' },
  // 3 Mapish
  at9: { lesson: 3, silent: false, chip: (v) => `9am: ${PLACES[v].name}.`, why: 'Where you are on weekday mornings usually reveals where you work or study.' },
  at18: { lesson: 3, silent: false, chip: (v) => `6pm: ${PLACES[v].name}.`, why: 'Early evenings show your habits: gym, errands, or straight home.' },
  at23: { lesson: 3, silent: false, chip: (v) => `11pm: ${PLACES[v].name}.`, why: 'Where your phone spends the night is almost always your home.' },
  sat: { lesson: 3, silent: false, chip: (v) => `Saturday: ${PLACES[v].name}.`, why: 'Weekends show what you choose to do, not what you have to do.' },
  mapSecs: { lesson: 3, silent: true, chip: (v) => `You answered in about ${secs(v)} each.`, why: 'Fast answers suggest a fixed routine. A real map would not need to ask.' },
  // 4 Buyish
  tier: { lesson: 4, silent: false, chip: (v) => ({ low: 'You chose the cheapest.', mid: 'You chose the middle one.', high: 'You chose the most expensive.' })[v], why: 'One choice sets a price range. Shops can use it to decide what to show first.' },
  pickSecs: { lesson: 4, silent: true, chip: (v) => `You took ${secs(v)} to choose.`, why: 'Hesitating can suggest the price is close to your limit.' },
  compared: { lesson: 4, silent: false, chip: (v) => (v ? 'You checked the price history.' : 'You never checked the price history.'), why: 'Checking prices marks you as careful. Not checking marks you as someone who may pay more.' },
  gift: { lesson: 4, silent: false, chip: (v) => ({ baby: 'You picked something for a baby.', dog: 'You picked something for a dog.', game: 'You picked something to share.' })[v], why: 'What you buy for others reveals who is in your life.' },
  timer: { lesson: 4, silent: false, chip: (v) => (v === 'bought' ? 'You bought. The timer was fake.' : 'You walked away. The timer was fake.'), why: 'Some shops use timers that simply restart. Your reaction shows if pressure works on you.' },
  timerSecs: { lesson: 4, silent: true, chip: (v) => `It took you ${secs(v)} to decide.`, why: 'Quick decisions under pressure are worth remembering, if you sell things.' },
  // 5 Dateish
  plan: { lesson: 5, silent: false, chip: (v) => ({ party: 'Ideal weekend: a full house.', trip: 'Ideal weekend: an unplanned trip.', quiet: 'Ideal weekend: a quiet night in.', project: 'Ideal weekend: finishing a project.' })[v], why: 'This is how you describe yourself. Now watch what you choose.' },
  want: { lesson: 5, silent: false, chip: (v) => `Looking for: ${v.toLowerCase()}.`, why: 'Apps like this can hold details you may not have told your friends.' },
  energy: { lesson: 5, silent: true, chip: (v) => ({ out: 'You mostly chose outgoing people.', in: 'You mostly chose homebodies.', mixed: 'You chose a real mix.', none: 'You said no to everyone.' })[v], why: 'Five quick choices already show a pattern. Real apps may see thousands.' },
  slowest: { lesson: 5, silent: true, chip: (v) => `You studied ${v.name} for ${secs(v.secs)}.`, why: 'Your answer was yes or no. Your pause said something more.' },
  // 6 Fitish
  bedtime: { lesson: 6, silent: false, chip: (v) => ({ 22: 'Asleep before 10pm, you say.', 24: 'Asleep by midnight, you say.', 26: 'Asleep after midnight, you say.' })[v], why: 'Bedtime shows when you are reachable, and when you are not.' },
  activity: { lesson: 6, silent: false, chip: (v) => ({ rarely: 'You rarely exercise. Noted.', some: 'You exercise when you can.', daily: 'You move every day.' })[v], why: 'Fitness data shows routine and discipline, not just steps.' },
  goal: { lesson: 6, silent: false, chip: (v) => ({ sleep: 'You want better sleep.', energy: 'You want more energy.', routine: 'You want a steadier routine.', slow: 'You want to slow down.' })[v], why: 'A goal tells an app what you feel is missing. That is useful for selling.' },
  lateBy: { lesson: 6, silent: true, chip: (v) => (v > 0 ? 'It is past your bedtime.' : 'Not past your bedtime. Yet.'), why: 'The app compared your answer with your phone clock. No sensor needed.' },
  // 7 Snapish
  photoAccess: { lesson: 7, silent: false, chip: (v) => (v === 'all' ? 'You opened every photo to share three.' : 'You shared only what you chose.'), why: 'Full access can cover every picture on your phone, including old ones you forgot.' },
  photoPlace: { lesson: 7, silent: true, chip: (v) => `Hidden in your photos: ${PLACES[v].name}.`, why: 'Photos can carry the exact spot they were taken. Sharing the picture can share the place.' },
  photoTime: { lesson: 7, silent: true, chip: (v) => `Your photos are mostly from ${v === 'morning' ? 'mornings' : 'evenings'}.`, why: 'Every photo stores a date and time. A few hundred of them draw your week.' },
  faces: { lesson: 7, silent: false, chip: (v) => ({ me: 'Most common face: yours.', family: 'Most common faces: your family.', friends: 'Most common faces: your friends.', things: 'Few faces. Mostly places and things.' })[v], why: 'Photo apps can group faces, so they learn who matters to you without any names.' },
  // 8 Peoplish
  contacts: { lesson: 8, silent: false, chip: (v) => (v === 'all' ? 'You shared 214 people. Nobody asked them.' : 'You said no. Your friends might not.'), why: 'When a friend shares their contacts, your name and number can go too.' },
  names: { lesson: 8, silent: false, chip: (v) => (v.length ? `${v.length} of those names ${v.length === 1 ? 'says' : 'say'} a lot.` : 'None of those names. Also noted.'), why: 'A contact name is a label for part of your life: your home, your job, your family.' },
  closest: { lesson: 8, silent: false, chip: (v) => ({ family: 'You message family most.', friend: 'You message one friend most.', group: 'You message a group most.', work: 'You message work people most.' })[v], why: 'Who you talk to, and how often, can say as much as the messages themselves.' },
  // 9 Askish
  wakeAsk: { lesson: 9, silent: false, chip: (v) => ({ weather: 'First question of the day: the weather.', traffic: 'First question of the day: your commute.', news: 'First request of the day: the news.', snooze: 'First request of the day: more sleep.' })[v], why: 'The first thing you ask for each day shows when you wake and what comes next.' },
  alarm: { lesson: 9, silent: false, chip: (v) => (v === 0 ? 'No alarm on weekdays.' : `Weekday alarm: ${v}am${v === 8 ? ' or later' : ''}.`), why: 'An alarm is a promise to be awake, so it marks the start of your day.' },
  sleepLeft: { lesson: 9, silent: true, chip: (v) => `That leaves ${v} hours of sleep, at most.`, why: 'You gave your bedtime to one app and your alarm to another. Together they say more.' },
  nightAsk: { lesson: 9, silent: false, chip: (v) => ({ timer: 'Evenings: you cook.', music: 'Evenings: you wind down with music.', call: 'Evenings: you call home.', lights: 'Evenings: you switch everything off.' })[v], why: 'Voice requests can be kept with a time on each one. That makes a diary.' },
};

export const chipFor = (id: SignalId, s: Signals) => (SIGNALS[id].chip as (v: unknown) => string)(s[id]);
