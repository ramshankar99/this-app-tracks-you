import { late, quick, careful, topLike } from './rules.ts';
import { PLACES, clock, cityOf, secs, type PlaceId, type SignalId, type Signals, type Topic } from './signals.ts';

// The digital copy of the user: a name, three things a seller would want to know, and what each kind of buyer could do with it.
// Every line comes from the user's own signals, and carries the reason (`why`).

type Clue = { emoji: string; value: string; why: string };
type Theme = Topic | 'Music' | 'Baby';

const THEMES: Record<Theme, { emoji: string; color: string; ad: string; scam: string }> = {
  Food: { emoji: '🍜', color: '#A8330B', ad: 'Dinner in ten minutes.', scam: 'Your dinner order was charged twice.' },
  Travel: { emoji: '🏝️', color: '#0B6A86', ad: 'Fly this weekend. Pack later.', scam: 'Your flight has changed.' },
  Pets: { emoji: '🐕', color: '#7A4B12', ad: 'The bed they will never leave.', scam: 'Your vet payment failed.' },
  Money: { emoji: '💸', color: '#1B6B3A', ad: 'Save without noticing.', scam: 'Your savings account is locked.' },
  Fitness: { emoji: '🏃', color: '#5A2BC4', ad: 'Your first week is free.', scam: 'Your gym payment failed.' },
  Home: { emoji: '🪴', color: '#3F5E1C', ad: 'Make a small room feel big.', scam: 'Your furniture is waiting.' },
  Gaming: { emoji: '🎮', color: '#2A2F8F', ad: 'Play it before your friends do.', scam: 'Someone signed in to your game account.' },
  Style: { emoji: '🧥', color: '#A01E5A', ad: 'The coat everyone asks about.', scam: 'Your new coat is held at customs.' },
  Music: { emoji: '🎸', color: '#7A2FF2', ad: 'Two tickets left near you.', scam: 'Your ticket was cancelled.' },
  Baby: { emoji: '🍼', color: '#0A6E86', ad: 'The gift every new parent wants.', scam: 'Your baby gift could not be delivered.' },
};
const AT: Partial<Record<PlaceId, Theme>> = { gym: 'Fitness', park: 'Fitness', cafe: 'Food', shops: 'Style', venue: 'Music' };

/** What gets their attention. */
function hook(s: Signals): (Clue & { theme: Theme }) | undefined {
  const as = (theme: Theme, value: string, why: string) => ({ theme, emoji: THEMES[theme].emoji, value, why });
  if (s.likes?.length) return as(topLike(s), topLike(s), `You liked the ${topLike(s)} post.`);
  if (s.linger) return as(s.linger.topic, `${s.linger.topic}, secretly`, `You paused on the ${s.linger.topic} post.`);
  if (s.gift === 'dog') return as('Pets', 'Dogs', 'You chose the dog bed.');
  if (s.gift === 'baby') return as('Baby', 'Baby gifts', 'You chose the baby blanket.');
  if (s.gift === 'game') return as('Gaming', 'Games night', 'You chose the board game.');
  const place = [s.photoPlace, s.sat, s.at18].find((p) => p && AT[p]);
  if (place) return as(AT[place]!, PLACES[place].name, place === s.photoPlace ? `Your photos were taken at ${PLACES[place].name}.` : `Your map shows ${PLACES[place].name}.`);
  if (s.names?.includes('vet')) return as('Pets', 'Pets', 'A vet is in your contacts.');
  if (s.activity === 'daily') return as('Fitness', 'Exercise', 'You said you move every day.');
  if (s.plan) {
    const [theme, value] = ({ party: ['Music', 'A night out'], trip: ['Travel', 'A quick trip'], quiet: ['Food', 'A night in'], project: ['Home', 'Projects'] } as const)[s.plan];
    return as(theme, value, 'You described your ideal weekend.');
  }
  if (s.nightAsk === 'timer') return as('Food', 'Home cooking', 'You set a timer for the pasta.');
  if (s.nightAsk === 'music') return as('Music', 'Calm music', 'You asked for something calm.');
}

/** What makes them say yes. `tip` is the best defence against it. */
function weakness(s: Signals): (Clue & { tip: string }) | undefined {
  if (quick(s)) return { emoji: '⏳', value: 'Countdowns', why: `You bought within ${secs(s.timerSecs!)}.`, tip: 'When a timer starts, close the app. Real offers come back.' };
  if (careful(s)) return { emoji: '🏷️', value: 'Discounts', why: s.tier === 'low' ? 'You chose the cheapest.' : 'You checked the price history.', tip: 'Ignore the “was” price. Look up what it cost last month.' };
  if (s.tier === 'high') return { emoji: '💎', value: 'The best one', why: 'You chose the most expensive.', tip: 'Ask what the cheaper one is missing. Often, nothing.' };
  if (s.signIn === 'social' || s.photoAccess === 'all' || s.contacts === 'all') {
    const why = s.photoAccess === 'all' ? 'You opened all your photos.' : s.contacts === 'all' ? 'You shared every contact.' : 'You took the one-tap sign-in.';
    return { emoji: '👆', value: 'One easy tap', why, tip: 'Try “Don’t allow” first. Most apps still work.' };
  }
  if (s.timer === 'left') return { emoji: '🛡️', value: 'None found yet', why: 'You walked away from the timer.', tip: 'Keep walking away. It works.' };
  if (s.goal) return { emoji: '✨', value: { sleep: 'Better sleep', energy: 'More energy', routine: 'A simple plan', slow: 'Saving time' }[s.goal], why: 'You told Fitish what you want.', tip: 'Be slow to trust an app that sells what you just asked for.' };
  if (s.plan) return { emoji: '✨', value: { party: 'Missing out', trip: 'Something new', quiet: 'A cosy night', project: 'Getting it done' }[s.plan], why: 'You described your ideal weekend.', tip: 'Be slow to trust an app that sells what you just asked for.' };
}

/** When they are easiest to reach. */
function moment(s: Signals): Clue | undefined {
  if (s.bedtime) return { ...{ 22: { emoji: '🌆', value: 'Early evening' }, 24: { emoji: '🌃', value: 'Before midnight' }, 26: { emoji: '🌙', value: 'After midnight' } }[s.bedtime], why: `You said you sleep ${{ 22: 'before 10pm', 24: 'by midnight', 26: 'after midnight' }[s.bedtime]}.` };
  if (s.photoTime) return { emoji: s.photoTime === 'evening' ? '🌆' : '🌅', value: s.photoTime === 'evening' ? 'Evenings' : 'Mornings', why: `Your photos are mostly from ${s.photoTime}s.` };
  if (s.wakeAsk) return { emoji: '🌅', value: 'On waking up', why: 'You ask for something first thing.' };
  if (s.at23) return PLACES[s.at23].home ? { emoji: '🛋️', value: 'Nights at home', why: 'You are home at 11pm.' } : { emoji: '🌃', value: 'Late, when out', why: 'You are out at 11pm.' };
  if (s.hour !== undefined) return { emoji: '🕐', value: `Around ${clock(s.hour)}`, why: `You were here around ${clock(s.hour)}.` };
}

// Left out of the name and the shared picture: home, family, daily movements and where they are.
const PRIVATE: SignalId[] = ['timeZone', 'name', 'at9', 'at18', 'at23', 'sat', 'gift', 'photoPlace', 'faces', 'names', 'closest', 'wakeAsk', 'alarm', 'sleepLeft', 'nightAsk'];
export const publicPart = (s: Signals): Signals => Object.fromEntries(Object.entries(s).filter(([id]) => !PRIVATE.includes(id as SignalId)));

const NOUNS: Record<Topic, string> = { Food: 'Foodie', Travel: 'Traveller', Pets: 'Pet Lover', Money: 'Planner', Fitness: 'Gym Fan', Home: 'Nester', Gaming: 'Gamer', Style: 'Trendsetter' };

function nameOf(s: Signals) {
  const how =
    s.bedtime === 26 ? 'Midnight'
    : s.bedtime === undefined && late(s.hour) ? 'Late-Night'
    : quick(s) ? 'Impulsive'
    : careful(s) ? 'Thrifty'
    : s.tier === 'high' ? 'Premium'
    : s.timer === 'left' ? 'Unhurried'
    : s.signIn === 'social' || s.photoAccess === 'all' || s.contacts === 'all' ? 'Trusting'
    : s.signIn === 'email' || s.photoAccess === 'some' || s.contacts === 'none' ? 'Careful'
    : s.goal === 'slow' ? 'Busy'
    : s.activity === 'daily' ? 'Tireless'
    : '';
  const topic = s.likes?.length ? topLike(s) : s.linger?.topic;
  const what =
    topic ? NOUNS[topic]
    : s.plan ? { party: 'Host', trip: 'Adventurer', quiet: 'Homebody', project: 'Finisher' }[s.plan]
    : s.tier || s.timer ? 'Shopper'
    : s.bedtime ? { 22: 'Early Bird', 24: 'Sleeper', 26: 'Owl' }[s.bedtime]
    : s.contacts ? 'Friend'
    : s.photoAccess ? 'Photographer'
    : s.signIn ? 'Newcomer'
    : 'Creature of Habit';
  return `The ${how ? `${how} ` : ''}${what}`;
}

export type Stat = { label: string; lesson: number; clue?: Clue }; // lesson: which app would fill it in
export type Persona = { name: string; color: string; stats: Stat[]; tip: string };

export function personaOf(s: Signals): Persona {
  const h = hook(s);
  const w = weakness(s);
  return {
    name: nameOf(publicPart(s)),
    color: h ? THEMES[h.theme].color : '#3448F0',
    stats: [
      { label: 'Way in', lesson: 2, clue: h },
      { label: 'Weak spot', lesson: 4, clue: w },
      { label: 'Best time', lesson: 6, clue: moment(s) },
    ],
    tip: w?.tip ?? 'Wait a second before you tap “Allow”. That is all it takes.',
  };
}

export type Use = {
  id: 'ad' | 'price' | 'insurer' | 'scam';
  emoji: string;
  picture?: string; // in the example, if not the tab's emoji
  tab: string;
  title: string;
  small: string; // the line above the example
  example: string;
  detail: string;
  why: string[];
  status: string;
  truth: string;
};

/** What four kinds of buyer could do with this persona. The examples are invented; `status` and `truth` say how real each one is. Sources: store/README.md. */
export function usesOf(s: Signals): Use[] {
  const h = hook(s);
  const w = weakness(s);
  const m = moment(s);
  const theme = h && THEMES[h.theme];
  const city = s.timeZone && cityOf(s.timeZone);
  const why = (unknown: string, ...clues: (string | undefined | false)[]) => {
    const found = clues.filter((c): c is string => !!c);
    return found.length ? found : [unknown];
  };

  const price = quick(s) ? { example: 'Full price. Ends in 9:59', detail: 'No discount. The clock does the work.', from: w }
    : careful(s) ? { example: '“Was $80.” Now $59', detail: 'The old price is there to please you.', from: w }
    : s.tier === 'high' ? { example: 'The $149 one, first', detail: 'The $19 one is on page two.', from: w }
    : s.timer === 'left' ? { example: 'Still thinking? 10% off', detail: 'Walking away earned you a better offer.', from: w }
    : { example: '$59 for you', detail: 'Someone else may see another price.', from: undefined };

  const away = !!s.at23 && !!PLACES[s.at23].home && !!s.at9 && !PLACES[s.at9].home;
  const risk = away ? { example: 'Home cover: higher risk', detail: 'Nobody in on weekday mornings.', from: `You are at ${PLACES[s.at9!].name} at 9am.` }
    : s.bedtime === 26 || late(s.hour) ? { example: 'Car cover: higher risk', detail: 'Probably out on the road late at night.', from: s.bedtime === 26 ? 'You said you sleep after midnight.' : `You were here around ${clock(s.hour!)}.` }
    : s.activity === 'daily' ? { example: 'Life cover: lower risk', detail: 'Moves every day. Worth keeping.', from: 'You said you move every day.' }
    : { example: 'Risk: not sure yet', detail: 'So it goes looking for more.', from: undefined };

  // Pretending to be someone close is a common scam, so it wins if the app knows who that is.
  const close = s.closest && { family: 'It’s me, on a new number. Can you help?', friend: 'It’s me, on a new number. Can you help?', group: 'Is this you in this photo?', work: 'It’s your boss. Are you free right now?' }[s.closest];

  return [
    { id: 'ad', emoji: '📣', tab: 'Ads', title: 'The ad you get', small: 'Sponsored', picture: theme?.emoji,
      example: theme ? theme.ad : city ? `Big in ${city} right now.` : 'Today’s most popular thing.',
      detail: m ? `Shown to you: ${m.value.toLowerCase()}` : 'Shown to you: until you tap',
      why: why('It has nothing on you yet, so you get what everyone gets.', h?.why ?? (city && `Your clock says ${city}.`), m?.why),
      status: 'Happens every day', truth: 'Many ads are sold in instant auctions, using groups like yours.' },
    { id: 'price', emoji: '🏷️', tab: 'Prices', title: 'The price you get', small: 'Your price', example: price.example, detail: price.detail,
      why: why('It has not seen you shop yet.', price.from?.why),
      status: 'Possible', truth: 'A US study found tools that can use personal data to set prices.' },
    { id: 'insurer', emoji: '📋', tab: 'Insurance', title: 'The risk they see', small: 'Risk note', example: risk.example, detail: risk.detail,
      why: why('It does not know your routine yet.', risk.from),
      status: 'Has happened', truth: 'US officials said a carmaker’s data on late-night driving reached insurers.' },
    { id: 'scam', emoji: '🎣', tab: 'Scams', title: 'The scam you get', small: 'Unknown number',
      example: `${s.name ? `${s.name}: ` : ''}${close || `${theme ? theme.scam : 'Your parcel is waiting.'} Reply in 10 minutes.`}`,
      detail: close ? 'Call the number you already have. Then decide.' : 'The rush is the trick. Check in the real app.',
      why: why('Everyone gets parcels. No clue needed.', s.name && 'You typed your name.', close ? `You message ${{ family: 'family', friend: 'one friend', group: 'a group chat', work: 'people from work' }[s.closest!]} most.` : h?.why),
      status: 'Illegal, but real', truth: 'One data company admitted selling lists of people to scams.' },
  ];
}
