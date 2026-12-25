# This App Tracks You

It doesn't. It walks you through seven tiny fake apps, points out what each tap gives away, then shows the profile it built and who would want it.

Short on time? The one-minute version tries one thing from six of them and goes straight to the profile. You can also see the profile after any app, and fill in the gaps from there.

## The promise

- No network code, accounts, analytics or permission prompts. [`PRIVACY.md`](PRIVACY.md) is the full policy, and the app shows the same text. The photos app is pretend, and never touches your real ones.
- A profile picture is made only when you tap "Share this picture", and goes only where you send it. It never offers your name, or guesses about your home, family or daily movements. If you choose "Save Image", iOS asks once for permission to add it to Photos.
- Everything stays on the phone. By default it is held in memory, and closing the app erases it.
- "Remember me on this phone" is off until you turn it on. It saves finished lessons on the phone only, and is left out of cloud backups. Turning it off, or "Erase me", deletes the saved copy.
- It never guesses health conditions, sexuality, religion, politics, ethnicity or immigration status.

## Run it

```bash
npm install
```

```bash
npm start
```

Scan the QR code with Expo Go (SDK 58). `npm run web` is handy for a quick look, but it can't read the phone model.

If your store version of Expo Go doesn't support SDK 58 yet, use a [development build](https://docs.expo.dev/develop/development-builds/introduction/).

## Check it

```bash
npm test
```

```bash
npm run typecheck
```

## How it fits together

| File | What it holds |
|---|---|
| `src/content/signals.ts` | Everything the app can notice, with its card, if it has one |
| `src/content/rules.ts` | Rules that turn signals into guesses |
| `src/content/persona.ts` | The digital copy made from the signals, and what it could be used for |
| `src/components/bodies.ts` | The ten bodies a character can have |
| `src/content/finale.ts` | How to protect yourself, and what may go in a shared picture |
| `src/components/lessons/` | One file per fake app |
| `src/app/quick.tsx` | The one-minute version |
| `src/app/erase.tsx` | Erasing everything |
| `src/app/share.tsx` | The picture to share, with its preview |
| `src/state.tsx` | All state, in memory |
| `src/save.ts` | The optional save, the only thing written to the phone |

## Put it in the stores

[`store/README.md`](store/README.md) has the store text, form answers, build steps and store images.

## Add a rule

Add an entry to `RULES` in `src/content/rules.ts`:

```ts
{ id: 'cafe-evenings', group: 'evening', label: 'Evenings', from: [3], confidence: 'hunch',
  when: (s) => s.at18 === 'cafe',
  guess: () => 'You like to unwind with a coffee.',
  because: () => 'You are at Café Row at 6pm.' },
```

- `when` must check every signal that `guess` and `because` use.
- `from` lists the lessons the evidence comes from.
- Only the first matching rule in a `group` is shown, so put stronger rules first.
