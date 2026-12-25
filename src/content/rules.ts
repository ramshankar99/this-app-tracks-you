import { PLACES, cityOf, clock, secs, type PlaceId, type Signals, type Topic } from './signals.ts';

// Rules run in order. Within a group the first match wins, so put combined and stronger rules first.
// `when` must check every signal that `guess` and `because` use.
export type Rule = {
  id: string;
  group: string;
  label: string; // shown on the profile
  from: number[]; // lessons the evidence comes from
  confidence: 'hunch' | 'likely' | 'strong'; // only sets the order
  when: (s: Signals) => boolean;
  guess: (s: Signals) => string;
  because: (s: Signals) => string;
};

export type Guess = Pick<Rule, 'id' | 'group' | 'label' | 'from' | 'confidence'> & { guess: string; because: string };

const isHome = (p?: PlaceId) => !!p && !!PLACES[p].home;
const place = (p?: PlaceId) => `${p === 'gym' || p === 'park' || p === 'shops' ? 'the ' : ''}${PLACES[p!].name}`;
export const late = (h?: number) => h !== undefined && (h >= 23 || h < 5);
const into = (s: Signals, t: Topic) => !!s.likes?.includes(t) || s.linger?.topic === t;
export const careful = (s: Signals) => s.tier === 'low' || s.compared === true;
const frugalClue = (s: Signals) => (s.tier === 'low' ? 'chose the cheapest' : 'checked the price history');
export const quick = (s: Signals) => s.timer === 'bought' && s.timerSecs !== undefined && s.timerSecs <= 10;

export const RULES: Rule[] = [
  { id: 'where', group: 'where', label: 'Region', from: [1], confidence: 'likely',
    when: (s) => !!s.timeZone,
    guess: (s) => `You probably live in the ${cityOf(s.timeZone!)} time zone.`,
    because: (s) => `Your phone clock is set to ${s.timeZone}${s.language ? ` and its language is ${s.language}` : ''}.` },

  { id: 'can-pay-more', group: 'budget', label: 'Budget', from: [1, 4], confidence: 'strong',
    when: (s) => s.phoneAge !== undefined && s.phoneAge <= 1 && s.tier === 'high' && !s.compared,
    guess: () => 'You would probably pay full price.',
    because: () => 'You have a recent phone, chose the most expensive item and never checked its price history.' },
  { id: 'every-penny', group: 'budget', label: 'Budget', from: [1, 4], confidence: 'strong',
    when: (s) => s.phoneAge !== undefined && s.phoneAge >= 4 && careful(s),
    guess: () => 'You make your money last.',
    because: (s) => `Your phone is about ${s.phoneAge} years old, and you ${frugalClue(s)}.` },
  { id: 'price-sensitive', group: 'budget', label: 'Budget', from: [4], confidence: 'likely',
    when: careful,
    guess: () => 'You watch what you spend.',
    because: (s) => `You ${frugalClue(s)}.` },
  { id: 'spender', group: 'budget', label: 'Budget', from: [4], confidence: 'likely',
    when: (s) => s.tier === 'high',
    guess: () => 'You will pay more for something better.',
    because: () => 'You chose the most expensive item without checking its price history.' },
  { id: 'new-phone', group: 'budget', label: 'Budget', from: [1], confidence: 'hunch',
    when: (s) => s.phoneAge !== undefined && s.phoneAge <= 1,
    guess: () => 'You probably spend freely on tech.',
    because: () => 'Your phone is a recent one.' },
  { id: 'old-phone', group: 'budget', label: 'Budget', from: [1], confidence: 'hunch',
    when: (s) => s.phoneAge !== undefined && s.phoneAge >= 4,
    guess: () => 'You probably keep things until they break.',
    because: (s) => `Your phone is about ${s.phoneAge} years old.` },

  { id: 'later-than-you-say', group: 'sleep', label: 'Sleep', from: [6], confidence: 'strong',
    when: (s) => !!s.lateBy && s.lateBy > 0 && !!s.bedtime,
    guess: () => 'You stay up later than you say.',
    because: (s) => `You said you sleep ${s.bedtime === 22 ? 'before 10pm' : 'by midnight'}. It is past that, and you are here.` },
  { id: 'night-owl-proved', group: 'sleep', label: 'Sleep', from: [1, 6], confidence: 'strong',
    when: (s) => s.bedtime === 26 && late(s.hour),
    guess: () => 'You are a night owl.',
    because: (s) => `You said you sleep after midnight, and you started this around ${clock(s.hour!)}.` },
  { id: 'night-owl', group: 'sleep', label: 'Sleep', from: [6], confidence: 'likely',
    when: (s) => s.bedtime === 26,
    guess: () => 'You are probably a night owl.',
    because: () => 'You said you sleep after midnight.' },
  { id: 'early-bird', group: 'sleep', label: 'Sleep', from: [6], confidence: 'likely',
    when: (s) => s.bedtime === 22,
    guess: () => 'You are probably up early.',
    because: () => 'You said you are asleep before 10pm.' },
  { id: 'up-late-now', group: 'sleep', label: 'Sleep', from: [1], confidence: 'hunch',
    when: (s) => s.bedtime === undefined && late(s.hour),
    guess: () => 'You might be a night owl.',
    because: (s) => `You signed up around ${clock(s.hour!)}.` },

  { id: 'low-battery', group: 'battery', label: 'Battery', from: [1], confidence: 'hunch',
    when: (s) => s.battery !== undefined && s.battery <= 20,
    guess: () => 'You might be in a hurry right now.',
    because: (s) => `Your battery is at ${s.battery}%.` },
  { id: 'open-door', group: 'caution', label: 'Shortcuts', from: [1, 7], confidence: 'strong',
    when: (s) => s.signIn === 'social' && s.photoAccess === 'all',
    guess: () => 'You say yes when an app asks.',
    because: () => 'You took the one-tap sign-in, then opened all your photos.' },
  { id: 'reads-first', group: 'caution', label: 'Caution', from: [1, 7], confidence: 'strong',
    when: (s) => s.signIn === 'email' && s.photoAccess === 'some',
    guess: () => 'You read the question before you tap.',
    because: () => 'You skipped the one-tap sign-in, then shared only the photos you chose.' },
  { id: 'shortcut', group: 'caution', label: 'Shortcuts', from: [1], confidence: 'hunch',
    when: (s) => s.signIn === 'social',
    guess: () => 'You often choose quick over private.',
    because: () => 'You signed in with another account.' },
  { id: 'cautious', group: 'caution', label: 'Caution', from: [1], confidence: 'hunch',
    when: (s) => s.signIn === 'email',
    guess: () => 'You are a little careful online.',
    because: () => 'You skipped the one-tap sign-in.' },

  { id: 'dog', group: 'people', label: 'Household', from: [2, 4], confidence: 'strong',
    when: (s) => s.gift === 'dog' && into(s, 'Pets'),
    guess: () => 'You have a dog, or badly want one.',
    because: (s) => `You ${s.likes?.includes('Pets') ? 'liked' : 'paused on'} the Pets post, then shopped for a dog.` },
  { id: 'dog-maybe', group: 'people', label: 'Household', from: [4], confidence: 'hunch',
    when: (s) => s.gift === 'dog',
    guess: () => 'There may be a dog in your life.',
    because: () => 'Out of three gifts, you chose the dog bed.' },
  { id: 'baby', group: 'people', label: 'Household', from: [4], confidence: 'hunch',
    when: (s) => s.gift === 'baby',
    guess: () => 'You may know someone with a baby.',
    because: () => 'Out of three gifts, you chose the baby blanket.' },
  { id: 'host', group: 'people', label: 'Household', from: [4], confidence: 'hunch',
    when: (s) => s.gift === 'game',
    guess: () => 'You probably enjoy having people round.',
    because: () => 'Out of three gifts, you chose the board game.' },

  { id: 'secret-interest', group: 'secret', label: 'Quiet interest', from: [2], confidence: 'likely',
    when: (s) => !!s.linger && !!s.likes && !s.likes.includes(s.linger.topic),
    guess: (s) => `You are curious about ${s.linger!.topic.toLowerCase()}, but did not say so.`,
    because: (s) => `You spent ${secs(s.linger!.secs)} on that post and never liked it.` },
  { id: 'fitness-dream', group: 'fitness', label: 'Fitness', from: [2, 6], confidence: 'likely',
    when: (s) => s.activity === 'rarely' && into(s, 'Fitness'),
    guess: () => 'You like the idea of exercise more than exercise.',
    because: (s) => `You ${s.likes?.includes('Fitness') ? 'liked' : 'paused on'} the Fitness post, then said you rarely work out.` },
  { id: 'fitness-fixed', group: 'fitness', label: 'Fitness', from: [3, 6], confidence: 'strong',
    when: (s) => s.activity === 'daily' && (s.sat === 'gym' || s.at18 === 'gym' || s.sat === 'park' || s.at18 === 'park'),
    guess: () => 'Exercise is a fixed part of your week.',
    because: (s) => `You move daily, and your map shows ${place(s.at18 === 'gym' || s.at18 === 'park' ? s.at18 : s.sat)}.` },
  { id: 'fitness-daily', group: 'fitness', label: 'Fitness', from: [6], confidence: 'likely',
    when: (s) => s.activity === 'daily',
    guess: () => 'You stick to habits.',
    because: () => 'You said you move every day.' },
  { id: 'last-minute-deal', group: 'interest', label: 'Interests', from: [2, 5], confidence: 'strong',
    when: (s) => s.plan === 'trip' && into(s, 'Travel'),
    guess: () => 'A last-minute travel deal would tempt you.',
    because: (s) => `You ${s.likes?.includes('Travel') ? 'liked' : 'paused on'} the Travel post, then chose an unplanned trip.` },
  { id: 'interest', group: 'interest', label: 'Interests', from: [2], confidence: 'likely',
    when: (s) => !!s.likes?.length,
    guess: (s) => `You are into ${topLike(s).toLowerCase()}.`,
    because: (s) => (s.linger?.topic === topLike(s) ? `You liked that post and spent ${secs(s.linger.secs)} on it.` : 'You liked that post.') },

  { id: 'student', group: 'work', label: 'Daytime', from: [1, 3], confidence: 'strong',
    when: (s) => s.at9 === 'campus' && (s.ageBand === '16–17' || s.ageBand === '18–24'),
    guess: () => 'You are probably a student.',
    because: (s) => `You are ${s.ageBand}, and at Campus at 9am.` },
  { id: 'campus', group: 'work', label: 'Daytime', from: [3], confidence: 'likely',
    when: (s) => s.at9 === 'campus',
    guess: () => 'You probably work or study on campus.',
    because: () => 'That is where you are at 9am.' },
  { id: 'work-from-home', group: 'work', label: 'Daytime', from: [3], confidence: 'likely',
    when: (s) => isHome(s.at9) && s.at9 === s.at23,
    guess: () => 'You are usually home during the day.',
    because: (s) => `You are at ${place(s.at9)} at both 9am and 11pm.` },
  { id: 'office', group: 'work', label: 'Daytime', from: [3], confidence: 'likely',
    when: (s) => s.at9 === 'office',
    guess: () => 'You probably work in an office.',
    because: () => 'You are at Office Park at 9am.' },
  { id: 'home', group: 'home', label: 'Home', from: [3], confidence: 'strong',
    when: (s) => isHome(s.at23),
    guess: (s) => `Your home is probably in ${place(s.at23)}.`,
    because: () => 'That is where you are at 11pm.' },
  { id: 'out-late', group: 'home', label: 'Evenings', from: [3], confidence: 'hunch',
    when: (s) => !!s.at23,
    guess: () => 'You are often out late.',
    because: (s) => `At 11pm you are at ${place(s.at23)}, not at home.` },
  { id: 'empty-home', group: 'empty', label: 'Empty home', from: [3], confidence: 'likely',
    when: (s) => isHome(s.at23) && !!s.at9 && !isHome(s.at9),
    guess: () => 'Your home may be empty on weekday mornings.',
    because: (s) => `You sleep at ${place(s.at23)}, but are at ${place(s.at9)} at 9am.` },
  { id: 'weekend-home', group: 'weekend', label: 'Weekends', from: [3], confidence: 'likely',
    when: (s) => isHome(s.sat),
    guess: () => 'You spend Saturdays at home.',
    because: (s) => `You chose ${place(s.sat)} for Saturday.` },
  { id: 'weekend-out', group: 'weekend', label: 'Weekends', from: [3], confidence: 'likely',
    when: (s) => !!s.sat,
    guess: (s) => `You can be found at ${place(s.sat)} on Saturdays.`,
    because: () => 'You chose it for Saturday.' },

  { id: 'late-buyer', group: 'pressure', label: 'Pressure', from: [4, 6], confidence: 'strong',
    when: (s) => s.bedtime === 26 && quick(s),
    guess: () => 'Late at night is the best time to sell to you.',
    because: (s) => `You sleep after midnight, and bought within ${secs(s.timerSecs!)} when a timer appeared.` },
  { id: 'pressure', group: 'pressure', label: 'Pressure', from: [4], confidence: 'likely',
    when: quick,
    guess: () => 'A ticking clock works on you.',
    because: (s) => `You bought within ${secs(s.timerSecs!)} of seeing the timer.` },
  { id: 'resist', group: 'pressure', label: 'Pressure', from: [4], confidence: 'likely',
    when: (s) => s.timer === 'left',
    guess: () => 'You do not like being rushed.',
    because: () => 'You saw the timer and walked away.' },

  { id: 'says-in-picks-out', group: 'social', label: 'Social side', from: [5], confidence: 'likely',
    when: (s) => s.plan === 'quiet' && s.energy === 'out',
    guess: () => 'You say quiet, but choose lively.',
    because: () => 'You picked a quiet night in, then mostly liked outgoing people.' },
  { id: 'says-out-picks-in', group: 'social', label: 'Social side', from: [5], confidence: 'likely',
    when: (s) => s.plan === 'party' && s.energy === 'in',
    guess: () => 'You say lively, but choose quiet.',
    because: () => 'You picked a full house, then mostly liked homebodies.' },
  { id: 'outgoing', group: 'social', label: 'Social side', from: [5], confidence: 'likely',
    when: (s) => s.energy === 'out',
    guess: () => 'You are drawn to outgoing people.',
    because: () => 'You mostly liked people who love going out.' },
  { id: 'homebody', group: 'social', label: 'Social side', from: [5], confidence: 'likely',
    when: (s) => s.energy === 'in',
    guess: () => 'You are drawn to calm people.',
    because: () => 'You mostly liked people who love staying in.' },
  { id: 'weekend-plan', group: 'social', label: 'Social side', from: [5], confidence: 'hunch',
    when: (s) => !!s.plan,
    guess: (s) => ({ party: 'You probably get your energy from other people.', trip: 'You probably get bored of routine.', quiet: 'You probably recharge alone.', project: 'You probably like to finish what you start.' })[s.plan!],
    because: (s) => `Your ideal weekend is ${({ party: 'a full house', trip: 'an unplanned trip', quiet: 'a quiet night in', project: 'finishing a project' })[s.plan!]}.` },
  { id: 'almost', group: 'almost', label: 'Second thoughts', from: [5], confidence: 'hunch',
    when: (s) => !!s.slowest && !s.slowest.liked,
    guess: (s) => `You nearly said yes to ${s.slowest!.name}.`,
    because: (s) => `You looked for ${secs(s.slowest!.secs)} before passing.` },

  { id: 'full-days', group: 'pace', label: 'Pace', from: [6], confidence: 'hunch',
    when: (s) => s.goal === 'slow',
    guess: () => 'Your days probably feel too full.',
    because: () => 'Out of four goals, you chose to slow down.' },
  { id: 'wants-order', group: 'pace', label: 'Pace', from: [6], confidence: 'hunch',
    when: (s) => s.goal === 'routine',
    guess: () => 'Your weeks probably vary more than you like.',
    because: () => 'Out of four goals, you chose a steadier routine.' },

  { id: 'regular-proved', group: 'regular', label: 'Favourite place', from: [3, 7], confidence: 'strong',
    when: (s) => !!s.photoPlace && (s.photoPlace === s.sat || s.photoPlace === s.at18),
    guess: (s) => `You are a regular at ${place(s.photoPlace)}.`,
    because: (s) => `Your map puts you there ${s.photoPlace === s.sat ? 'on Saturdays' : 'at 6pm'}, and so do your photos.` },
  { id: 'regular', group: 'regular', label: 'Favourite place', from: [7], confidence: 'likely',
    when: (s) => !!s.photoPlace,
    guess: (s) => `You keep going back to ${place(s.photoPlace)}.`,
    because: () => 'At least two of the photos you picked were taken there.' },
  { id: 'evening-person-proved', group: 'hours', label: 'Best hours', from: [6, 7], confidence: 'strong',
    when: (s) => s.photoTime === 'evening' && s.bedtime === 26,
    guess: () => 'Your day really starts in the evening.',
    because: () => 'You sleep after midnight, and most photos you picked are from evenings.' },
  { id: 'hours', group: 'hours', label: 'Best hours', from: [7], confidence: 'hunch',
    when: (s) => !!s.photoTime,
    guess: (s) => (s.photoTime === 'morning' ? 'You are at your best in the morning.' : 'You come alive in the evening.'),
    because: (s) => `Most photos you picked are from ${s.photoTime}s.` },
  { id: 'faces', group: 'faces', label: 'Photos', from: [7], confidence: 'hunch',
    when: (s) => !!s.faces,
    guess: (s) => ({ me: 'How you look online matters to you.', family: 'You are the one who keeps the family photos.', friends: 'Your friends are a big part of your life.', things: 'You would rather take the photo than be in it.' })[s.faces!],
    because: (s) => ({ me: 'Most of your photos are of you.', family: 'Family is in most of your photos.', friends: 'Friends are in most of your photos.', things: 'Most of your photos show places and things.' })[s.faces!] },
];

export function topLike(s: Signals): Topic {
  return s.linger && s.likes!.includes(s.linger.topic) ? s.linger.topic : s.likes![0];
}

const RANK = { strong: 0, likely: 1, hunch: 2 };

/** All current guesses, one per group, strongest first. */
export function guessesFrom(s: Signals): Guess[] {
  const byGroup = new Map<string, Guess>();
  for (const r of RULES) {
    if (byGroup.has(r.group) || !r.when(s)) continue;
    const { id, group, label, from, confidence } = r;
    byGroup.set(group, { id, group, label, from, confidence, guess: r.guess(s), because: r.because(s) });
  }
  return [...byGroup.values()].sort((a, b) => RANK[a.confidence] - RANK[b.confidence]);
}
