import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { PROTECT, protectFor, shareable } from '../src/content/finale.ts';
import { LESSONS } from '../src/content/lessons.ts';
import { personaOf, publicPart, usesOf } from '../src/content/persona.ts';
import { PRIVACY, PRIVACY_DATE } from '../src/content/privacy.ts';
import { RULES, guessesFrom } from '../src/content/rules.ts';
import { SIGNALS, cardFor, type SignalId, type Signals } from '../src/content/signals.ts';

const student: Signals = {
  phoneModel: 'Samsung Galaxy A14 5G', phoneAge: 5, timeZone: 'Europe/London', name: 'Sam', language: 'en-GB', ageBand: '18–24',
  hour: 1, signIn: 'social', battery: 12, likes: ['Gaming', 'Food'], linger: { topic: 'Fitness', secs: 9 }, skim: { topic: 'Money', secs: 1 }, backTo: 'Food',
  at9: 'campus', at18: 'cafe', at23: 'canal', sat: 'venue', mapSecs: 2, tier: 'low', pickSecs: 1, compared: true, gift: 'game',
  timer: 'bought', timerSecs: 4, plan: 'quiet', energy: 'out', slowest: { name: 'Robin', secs: 8, liked: false },
  bedtime: 26, activity: 'rarely', goal: 'routine', lateBy: 0,
  photoAccess: 'all', photoPlace: 'venue', photoTime: 'evening', faces: 'friends',
};
const parent: Signals = {
  phoneModel: 'iPhone 18 Pro Max', phoneAge: 0, timeZone: 'America/Argentina/Buenos_Aires', name: 'Alex', language: 'es-AR', ageBand: '40–59',
  hour: 20, signIn: 'email', battery: 88, likes: ['Travel'], linger: { topic: 'Travel', secs: 5 }, at9: 'office', at18: 'gym', at23: 'hill', sat: 'park',
  mapSecs: 4, tier: 'high', pickSecs: 3, compared: false, gift: 'baby', timer: 'left', timerSecs: 20, plan: 'trip',
  energy: 'mixed', slowest: { name: 'Noor', secs: 6, liked: true }, bedtime: 22, activity: 'daily', goal: 'slow', lateBy: 0,
  photoAccess: 'some', photoPlace: 'park', photoTime: 'morning', faces: 'family',
};
const homebody: Signals = {
  timeZone: 'Asia/Tokyo', name: 'Jo', language: 'ja-JP', ageBand: '60+', hour: 23, signIn: 'email', likes: [], linger: { topic: 'Pets', secs: 7 },
  at9: 'hill', at18: 'hill', at23: 'hill', sat: 'hill', mapSecs: 6, tier: 'mid', pickSecs: 12, compared: false, gift: 'dog', timer: 'bought', timerSecs: 30,
  plan: 'party', energy: 'in', bedtime: 22, activity: 'some', goal: 'sleep', lateBy: 1,
  photoAccess: 'some', faces: 'things',
};
const people = { student, parent, homebody };
const words = (t: string) => t.trim().split(/\s+/).length;
const ids = (s: Signals) => guessesFrom(s).map((g) => g.id);

test('no signals, no guesses', () => assert.deepEqual(guessesFrom({}), []));

test('any missing signal is safe', () => {
  for (const s of Object.values(people)) {
    for (const id of Object.keys(s) as SignalId[]) {
      const { [id]: gone, ...rest } = s;
      for (const cut of [rest, { [id]: gone }] as Signals[]) {
        const gs = guessesFrom(cut);
        for (const g of gs) assert.doesNotMatch(g.guess + g.because, /undefined|null|NaN/);
        assert.doesNotMatch(JSON.stringify([personaOf(cut), usesOf(cut)]), /undefined|null|NaN/);
      }
    }
  }
});

test('contradictions have one winner', () => {
  for (const s of Object.values(people)) {
    const groups = guessesFrom(s).map((g) => g.group);
    assert.equal(new Set(groups).size, groups.length);
  }
  const newPhoneButCareful = ids({ phoneAge: 0, tier: 'low', compared: true });
  assert.ok(newPhoneButCareful.includes('price-sensitive') && !newPhoneButCareful.includes('new-phone'));
  assert.ok(!ids({ hour: 1, bedtime: 22 }).includes('up-late-now'));
});

test('different people get clearly different profiles', () => {
  const sets = Object.values(people).map((s) => guessesFrom(s).map((g) => g.guess));
  for (const a of sets) {
    assert.ok(a.length >= 8);
    for (const b of sets) if (a !== b) assert.ok(a.filter((g) => b.includes(g)).length <= a.length / 4);
  }
});

test('at least six rules combine lessons', () => {
  assert.ok(RULES.filter((r) => r.from.length > 1).length >= 6);
  assert.equal(new Set(RULES.map((r) => r.id)).size, RULES.length);
});

test('rules only claim lessons their evidence came from', () => {
  for (const s of Object.values(people)) {
    for (const r of RULES.filter((x) => x.when(s))) {
      for (const lesson of r.from) {
        const without = Object.fromEntries(Object.entries(s).filter(([k]) => SIGNALS[k as SignalId].lesson !== lesson));
        assert.ok(!r.when(without), `${r.id} does not need lesson ${lesson}`);
      }
      const only = Object.fromEntries(Object.entries(s).filter(([k]) => r.from.includes(SIGNALS[k as SignalId].lesson)));
      assert.ok(r.when(only), `${r.id} needs another lesson`);
    }
  }
});

test('copy stays short', () => {
  // Values the three people above do not cover.
  const variants: Signals[] = [
    { energy: 'none' },
    { linger: { topic: 'Fitness', secs: 30 }, phoneAge: 10, slowest: { name: 'Robin', secs: 30, liked: true } },
  ];
  for (const s of [...Object.values(people), ...variants]) {
    for (const id of Object.keys(SIGNALS) as SignalId[]) {
      const card = cardFor(id, s);
      if (card) assert.ok(words(card.text) <= 8 && words(card.why) <= 20, `${id}: ${card.text}`);
    }
  }
  assert.deepEqual(PROTECT.map((p) => p.lesson), LESSONS.map((l) => l.id));
});

test('a shared picture never offers home, family or movements', () => {
  for (const s of Object.values(people)) {
    const offered = shareable(guessesFrom(s));
    assert.ok(offered.length >= 3);
    for (const g of offered) {
      assert.doesNotMatch(g.guess, /home|rent|child|have a (dog|pet)|Hill Houses|Canal Flats|Office Park|Campus|Saturday|time zone/i);
      assert.ok(!g.guess.includes(s.name!));
    }
  }
});

test('the persona works from one app, the quick version or everything', () => {
  const lesson = (s: Signals, n: number) => Object.fromEntries(Object.entries(s).filter(([k]) => SIGNALS[k as SignalId].lesson === n)) as Signals;
  const quick: Signals = { timeZone: 'Europe/London', language: 'en-GB', hour: 12, ageBand: '25–39', likes: ['Travel'], at23: 'canal', timer: 'bought', timerSecs: 2, plan: 'trip', bedtime: 26, lateBy: 0 };
  const cases = [{}, quick, ...Object.values(people), ...Object.values(people).flatMap((s) => LESSONS.map((l) => lesson(s, l.id)))];
  for (const s of cases as Signals[]) {
    const p = personaOf(s);
    assert.ok(words(p.name) >= 2 && words(p.name) <= 5, p.name);
    assert.ok(words(p.tip) <= 14, p.tip);
    for (const { clue } of p.stats) if (clue) assert.ok(clue.value.length <= 20 && clue.why, clue.value);
    for (const u of usesOf(s)) {
      assert.ok(u.why.length >= 1 && u.why.length <= 2);
      assert.ok(words(u.example) <= 14 && words(u.detail) <= 10 && words(u.truth) <= 14, u.id + u.truth);
    }
  }
  assert.ok(personaOf(quick).stats.every((x) => x.clue));
  assert.equal(new Set([quick, ...Object.values(people)].map((s) => personaOf(s).name)).size, 4);
});

test('the shared persona is the same one, without home, family or movements', () => {
  for (const s of Object.values(people)) {
    const shown = personaOf(publicPart(s));
    assert.equal(shown.name, personaOf(s).name);
    assert.deepEqual(shown.look, personaOf(s).look);
    assert.doesNotMatch(JSON.stringify(shown), /Hill Houses|Canal Flats|Office Park|Campus|Music Hall|Gym"|dog bed|baby|11pm/i);
    assert.ok(!JSON.stringify(shown).includes(`"${s.name}"`));
  }
});

test('people get visibly different characters', () => {
  const topics = ['Food', 'Travel', 'Pets', 'Money', 'Fitness', 'Home', 'Gaming', 'Style'] as const;
  const looks = topics.flatMap((t) => [true, false].flatMap((bought) => ([22, 26] as const).map((bedtime) =>
    personaOf({ likes: [t], timer: bought ? 'bought' : 'left', timerSecs: 2, bedtime }).look)));
  assert.equal(new Set(looks.map((l) => l.body)).size, 8);
  assert.equal(new Set(looks.map((l) => JSON.stringify(l))).size, looks.length);
  // Nothing private changes the character.
  const s = people.student;
  assert.deepEqual(personaOf({ ...s, gift: 'baby', at9: 'hill', at23: 'park', photoPlace: 'gym', timeZone: 'Asia/Tokyo' }).look, personaOf(s).look);
});

test('every setting is offered, best fit first', () => {
  for (const s of Object.values(people)) {
    const gs = guessesFrom(s);
    const order = protectFor(gs);
    assert.equal(new Set(order).size, PROTECT.length);
    assert.equal(order[0].lesson, gs[0].from[0]);
  }
});

test('store text fits the limits', () => {
  const listing = readFileSync('store/listing.md', 'utf8');
  const parts = [...listing.matchAll(/^## (.+) \((\d+)\)\n\n([\s\S]*?)(?=\n## .+ \(\d+\)\n|$(?![\s\S]))/gm)];
  assert.equal(parts.length, 7);
  for (const [, name, limit, text] of parts) assert.ok(text.trim().length <= Number(limit), `${name}: ${text.trim().length} of ${limit}`);
});

test('PRIVACY.md matches the policy in the app', () => {
  const md = readFileSync('PRIVACY.md', 'utf8');
  for (const { title, text } of PRIVACY) assert.ok(md.includes(`## ${title}\n\n${text}\n`), title);
  assert.ok(md.includes(PRIVACY_DATE));
});

test('a guess marked wrong is not offered for sharing', () => {
  for (const s of Object.values(people)) {
    const [first] = shareable(guessesFrom(s));
    assert.ok(!shareable(guessesFrom(s), [first.id]).some((g) => g.id === first.id));
  }
});

test('only the example with a source says it has happened', () => {
  const risk = (s: Signals) => usesOf(s).find((u) => u.id === 'insurer')!;
  for (const s of [...Object.values(people), {}]) {
    const { status, example } = risk(s);
    assert.equal(status === 'Has happened', example.startsWith('Car'), example);
  }
  assert.equal(risk({ bedtime: 26 }).status, 'Has happened');
  assert.equal(risk({ at9: 'office', at23: 'hill', bedtime: 26 }).status, 'Possible');
});
