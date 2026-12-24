import { Redirect, router } from 'expo-router';
import { useEffect, useState, type ReactNode } from 'react';
import { BackHandler, Platform, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { buzz } from '../buzz';
import { TopBar } from '../components/Eye';
import { KeepToggle } from '../components/KeepToggle';
import { Silhouette, revealMs } from '../components/Silhouette';
import { ACID, Button, DIM, FadeIn, INK, LINE, PANEL, PAPER, T } from '../components/ui';
import { BUYERS, PROTECT, portrait, useFor } from '../content/finale.ts';
import { LESSONS } from '../content/lessons.ts';
import { SIGNALS, type SignalId } from '../content/signals.ts';
import { useStore } from '../state';

const STEPS = [Reveal, Check, Who, TakeBack, Erase];
type StepProps = { next: () => void };
const CHECKED = 5; // enough to feel seen, few enough to finish

export default function Finale() {
  const { hasProfile } = useStore();
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (Platform.OS !== 'android' || !step || !hasProfile) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setStep(step - 1);
      return true;
    });
    return () => sub.remove();
  }, [step, hasProfile]);
  if (!hasProfile && step < STEPS.length - 1) return <Redirect href="/" />;
  const Step = STEPS[step];
  const back = () => (step ? setStep(step - 1) : router.dismissTo('/'));
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: INK }}>
      {hasProfile && <TopBar eye={false} exit={step ? { text: 'Back', label: 'Back', onPress: back } : { text: 'All apps', label: 'All apps', onPress: back }} />}
      <Step key={step} next={() => setStep(step + 1)} />
    </SafeAreaView>
  );
}

/** `low` puts short content next to the buttons, so the eyes and the thumb stay in one place. */
function Page({ title, low, children, action }: { title: string; low?: boolean; children: ReactNode; action: ReactNode }) {
  return (
    <>
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: low ? 'flex-end' : 'flex-start', paddingHorizontal: 20, paddingVertical: 8, gap: 16 }}>
        <T bold size="huge" accessibilityRole="header">{title}</T>
        {children}
      </ScrollView>
      <View style={{ padding: 20, gap: 10 }}>{action}</View>
    </>
  );
}

function Reveal({ next }: StepProps) {
  const { guesses, signals } = useStore();
  const [full] = useState(() => revealMs(guesses));
  useEffect(() => {
    const t = setTimeout(buzz, full); // as the last label lands
    return () => clearTimeout(t);
  }, [full]);
  return (
    <Page title={signals.name ? `Meet ${signals.name}` : 'Meet you'} action={<Button title="Is that right?" onPress={next} />}>
      <Silhouette guesses={guesses} />
      <View style={{ gap: 6 }}>
        {portrait(guesses).map((line, i) => (
          <FadeIn key={line} delay={revealMs(guesses) + i * 500}>
            <T bold>{line}</T>
          </FadeIn>
        ))}
      </View>
      <T color={DIM}>All from a few taps and what your phone gives away for free.</T>
      <Button title="Make a picture to share" quiet fg={PAPER} onPress={() => router.push('/share')} />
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
  const all = LESSONS.filter((l) => !done.includes(l.id));
  // The ones that would add the most come first. The rest are in the app list.
  const gaps = [...all].sort((a, b) => Number(asked(a.id)) - Number(asked(b.id))).slice(0, 3);
  if (!gaps.length) return null;
  return (
    <View style={{ borderTopWidth: 1, borderColor: LINE, paddingTop: 16, gap: 10 }}>
      <T bold size="mid" accessibilityRole="header">{quick ? 'Let it look closer' : 'Gaps to fill'}</T>
      {gaps.map((l) => (
        <Pressable
          key={l.id}
          accessibilityRole="button"
          accessibilityLabel={`Open ${l.app}. ${asked(l.id) ? 'One question answered.' : 'Not played yet.'} It shows ${l.adds}.`}
          onPress={() => {
            dispatch({ type: 'enter', lesson: l.id });
            router.push({ pathname: '/lesson/[id]', params: { id: l.id } });
          }}
          style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60, padding: 12, borderRadius: 14, borderWidth: 1.5, borderStyle: 'dashed', borderColor: LINE, opacity: pressed ? 0.7 : 1 })}>
          <T size="big" maxFontSizeMultiplier={1.3}>{l.emoji}</T>
          <View style={{ flex: 1 }}>
            <T bold>{l.app}</T>
            <T size="small" color={DIM}>{`Shows ${l.adds}.`}</T>
          </View>
        </Pressable>
      ))}
      {all.length > gaps.length && <Button title={`All ${LESSONS.length} apps`} quiet fg={PAPER} onPress={() => router.dismissTo('/')} />}
    </View>
  );
}

function Check({ next }: StepProps) {
  const { guesses } = useStore();
  const [at, setAt] = useState(0);
  const [right, setRight] = useState(0);
  const [marked, setMarked] = useState(0);
  const asked = guesses.slice(0, CHECKED);
  const g = asked[at];

  if (!g) {
    return (
      <Page low title={marked ? `We got ${right} of ${marked} right` : 'You kept us guessing'} action={<Button title="Who would want this?" onPress={next} />}>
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
      low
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
      <T color={DIM}>{`${at + 1} of ${asked.length}`}</T>
      <View accessible accessibilityLiveRegion="polite" style={{ gap: 10, paddingVertical: 20 }}>
        <T bold size="big">{g.guess}</T>
        <T color={DIM}>{g.because}</T>
      </View>
    </Page>
  );
}

/** A card that shows its title, and the rest once tapped. */
function Fold({ title, open, toggle, children }: { title: string; open: boolean; toggle: () => void; children: ReactNode }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ expanded: open }}
      onPress={toggle}
      style={{ backgroundColor: PANEL, borderWidth: 1, borderColor: open ? ACID : LINE, borderRadius: 18, padding: 16, gap: 8 }}>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <T bold style={{ flex: 1 }}>{title}</T>
        <T bold color={DIM} aria-hidden>{open ? '−' : '+'}</T>
      </View>
      {open && children}
    </Pressable>
  );
}

function Who({ next }: StepProps) {
  const { guesses } = useStore();
  const [open, setOpen] = useState<string | null>(BUYERS[0].id);
  return (
    <Page title="Who would want this?" action={<Button title="Take it back" onPress={next} />}>
      {BUYERS.map((b) => {
        const { guess, use } = useFor(b, guesses);
        return (
          <Fold key={b.id} title={`${b.emoji}  ${b.name}`} open={open === b.id} toggle={() => setOpen(open === b.id ? null : b.id)}>
            {guess && <T color={ACID}>{`“${guess}”`}</T>}
            <T>{use}</T>
            <T size="small" color={DIM}>{b.reality}</T>
          </Fold>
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
  const [open, setOpen] = useState<number | null>(PROTECT[0].lesson);
  const os = Platform.OS === 'android' ? 'android' : 'ios';
  return (
    <Page title="Take it back" action={<Button title="One last thing" onPress={next} />}>
      <T>Pick one. Even one helps.</T>
      {PROTECT.map((p) => (
        <Fold key={p.lesson} title={`${LESSONS[p.lesson - 1].emoji}  ${p.does}`} open={open === p.lesson} toggle={() => setOpen(open === p.lesson ? null : p.lesson)}>
          <T color={DIM}>{p[os]}</T>
        </Fold>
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
