import { Redirect, router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Platform, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { KeepToggle } from '../components/KeepToggle';
import { Silhouette } from '../components/Silhouette';
import { ACID, Button, DIM, INK, LINE, PANEL, PAPER, T } from '../components/ui';
import { BUYERS, PROTECT, portrait, useFor } from '../content/finale.ts';
import { LESSONS } from '../content/lessons.ts';
import { SIGNALS, type SignalId } from '../content/signals.ts';
import { useStore } from '../state';

const STEPS = [Reveal, Check, Who, TakeBack, Erase];
type StepProps = { next: () => void };

export default function Finale() {
  const { hasProfile } = useStore();
  const [step, setStep] = useState(0);
  if (!hasProfile && step < STEPS.length - 1) return <Redirect href="/" />;
  const Step = STEPS[step];
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: INK }}>
      <Step key={step} next={() => setStep(step + 1)} />
    </SafeAreaView>
  );
}

function Page({ title, children, action }: { title: string; children: ReactNode; action: ReactNode }) {
  return (
    <>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
        <T bold size="huge" accessibilityRole="header">{title}</T>
        {children}
      </ScrollView>
      <View style={{ padding: 20, gap: 10 }}>{action}</View>
    </>
  );
}

function Reveal({ next }: StepProps) {
  const { guesses, signals } = useStore();
  return (
    <Page title={signals.name ? `Meet ${signals.name}` : 'Meet you'} action={
      <>
        <Button title="Make a picture to share" quiet fg={PAPER} onPress={() => router.push('/share')} />
        <Button title="Is that right?" onPress={next} />
      </>
    }>
      <Silhouette guesses={guesses} />
      <T size="mid">{portrait(guesses)}</T>
      <T color={DIM}>All from a few taps and what your phone gives away for free.</T>
      <Gaps />
      <KeepToggle />
    </Page>
  );
}

/** Apps not played in full, each a way to fill in more of the profile. */
function Gaps() {
  const { done, quick, signals, dispatch } = useStore();
  // The one-minute version asks one question from some of the apps.
  const asked = (id: number) => (Object.keys(signals) as SignalId[]).some((s) => SIGNALS[s].lesson === id);
  const gaps = LESSONS.filter((l) => !done.includes(l.id));
  if (!gaps.length) return null;
  return (
    <View style={{ borderTopWidth: 1, borderColor: LINE, paddingTop: 16, gap: 10 }}>
      <T bold size="mid" accessibilityRole="header">{quick ? 'Let it look closer' : 'Gaps to fill'}</T>
      {gaps.map((l) => (
        <Pressable
          key={l.id}
          accessibilityRole="button"
          accessibilityLabel={`Open ${l.app}. ${asked(l.id) ? 'One question answered.' : 'Skipped.'} It shows ${l.adds}.`}
          onPress={() => {
            dispatch({ type: 'enter', lesson: l.id });
            router.push({ pathname: '/lesson/[id]', params: { id: l.id } });
          }}
          style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60, padding: 12, borderRadius: 14, borderWidth: 1.5, borderStyle: 'dashed', borderColor: LINE, opacity: pressed ? 0.7 : 1 })}>
          <T size="big" maxFontSizeMultiplier={1.3}>{l.emoji}</T>
          <View style={{ flex: 1 }}>
            <T bold>{l.app}</T>
            <T size="small" color={DIM}>{`${asked(l.id) ? 'One question so far.' : 'Skipped.'} Shows ${l.adds}.`}</T>
          </View>
        </Pressable>
      ))}
    </View>
  );
}

function Check({ next }: StepProps) {
  const { guesses } = useStore();
  const [at, setAt] = useState(0);
  const [right, setRight] = useState(0);
  const [marked, setMarked] = useState(0);
  const g = guesses[at];

  if (!g) {
    return (
      <Page title={marked ? `We got ${right} of ${marked} right` : 'You kept us guessing'} action={<Button title="Who would want this?" onPress={next} />}>
        <T size="mid">Wrong guesses still get used.</T>
        <T>Real companies rarely show you theirs, so you may never get to correct them.</T>
      </Page>
    );
  }
  const mark = (ok: boolean) => {
    setMarked(marked + 1);
    if (ok) setRight(right + 1);
    setAt(at + 1);
  };
  return (
    <Page
      title="Right or wrong?"
      action={
        <>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Button title="Wrong" quiet fg="#F4F5EF" onPress={() => mark(false)} style={{ flex: 1 }} />
            <Button title="Right" onPress={() => mark(true)} style={{ flex: 1 }} />
          </View>
          <Button title="Skip" bg={INK} fg={DIM} onPress={() => setAt(at + 1)} />
        </>
      }>
      <T color={DIM}>{`${at + 1} of ${guesses.length}`}</T>
      <View accessible accessibilityLiveRegion="polite" style={{ gap: 10, paddingVertical: 20 }}>
        <T bold size="big">{g.guess}</T>
        <T color={DIM}>{g.because}</T>
      </View>
    </Page>
  );
}

function Who({ next }: StepProps) {
  const { guesses } = useStore();
  const [open, setOpen] = useState<string | null>(null);
  return (
    <Page title="Who would want this?" action={<Button title="Take it back" onPress={next} />}>
      {BUYERS.map((b) => {
        const { guess, use } = useFor(b, guesses);
        const isOpen = open === b.id;
        return (
          <Pressable
            key={b.id}
            accessibilityRole="button"
            accessibilityState={{ expanded: isOpen }}
            onPress={() => setOpen(isOpen ? null : b.id)}
            style={{ backgroundColor: PANEL, borderWidth: 1, borderColor: isOpen ? ACID : LINE, borderRadius: 18, padding: 16, gap: 8 }}>
            <T bold size="mid">{`${b.emoji}  ${b.name}`}</T>
            {isOpen ? (
              <>
                {guess && <T color={ACID}>{`“${guess}”`}</T>}
                <T>{use}</T>
                <T size="small" color={DIM}>{b.reality}</T>
              </>
            ) : <T size="small" color={DIM}>Tap to see how</T>}
          </Pressable>
        );
      })}
      <View style={{ borderTopWidth: 1, borderColor: LINE, paddingTop: 16, gap: 6 }}>
        <T bold>Real companies may guess these too. We won’t.</T>
        <T color={DIM}>Health conditions, sexuality, religion, politics, ethnicity and immigration status.</T>
      </View>
    </Page>
  );
}

function TakeBack({ next }: StepProps) {
  const os = Platform.OS === 'android' ? 'android' : 'ios';
  return (
    <Page title="Take it back" action={<Button title="One last thing" onPress={next} />}>
      <T>Small changes. Even one helps.</T>
      {PROTECT.map((p) => (
        <View key={p.lesson} accessible style={{ borderTopWidth: 1, borderColor: LINE, paddingTop: 12, gap: 4 }}>
          <T bold>{`${LESSONS[p.lesson - 1].emoji}  ${p.does}`}</T>
          <T color={DIM}>{p[os]}</T>
        </View>
      ))}
      <T size="small" color={DIM}>Menu names can differ between phones.</T>
    </Page>
  );
}

function Erase() {
  const { guesses, hasProfile, trouble, dispatch } = useStore();
  if (!hasProfile) {
    return (
      <Page title="Who are you?" action={<Button title="Start again" onPress={() => router.dismissTo('/')} />}>
        <Silhouette guesses={[]} />
        <T size="mid">{trouble ?? 'We have no idea. It is all gone.'}</T>
        <T color={DIM}>Most apps do not have this button.</T>
      </Page>
    );
  }
  return (
    <Page title="Erase me" action={<Button title="Erase me" onPress={() => dispatch({ type: 'erase' })} />}>
      <Silhouette guesses={guesses} />
      <T size="mid">{`${guesses.length} guesses about you, held only on this phone.`}</T>
    </Page>
  );
}
