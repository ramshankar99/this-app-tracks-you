import { Redirect, router } from 'expo-router';
import { useEffect, useState, type ReactNode } from 'react';
import { BackHandler, Platform, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { buzz } from '../buzz';
import { TopBar } from '../components/Eye';
import { KeepToggle } from '../components/KeepToggle';
import { Figure } from '../components/Persona';
import { ACID, Button, DIM, FadeIn, INK, LINE, PANEL, PAPER, T } from '../components/ui';
import { protectFor } from '../content/finale.ts';
import { LESSONS } from '../content/lessons.ts';
import { personaOf, usesOf, type Stat, type Use } from '../content/persona.ts';
import { SIGNALS, type SignalId } from '../content/signals.ts';
import { useStore } from '../state';

const STEPS = [Meet, Uses, TakeBack, Erase];
type StepProps = { next: () => void; wrong: string[]; setWrong: (ids: string[]) => void };
const FIRST = 6; // guesses shown before "+ more"
const CLUE_MS = 450; // between one clue on the card and the next

export default function Finale() {
  const { hasProfile } = useStore();
  const [step, setStep] = useState(0);
  const [wrong, setWrong] = useState<string[]>([]); // ids of guesses marked "Not me"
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
      <Step key={step} next={() => setStep(step + 1)} wrong={wrong} setWrong={setWrong} />
    </SafeAreaView>
  );
}

function Page({ title, children, action }: { title?: string; children: ReactNode; action: ReactNode }) {
  return (
    <>
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 20, paddingVertical: 4, gap: 14 }}>
        {title && <T bold size="huge" accessibilityRole="header">{title}</T>}
        {children}
      </ScrollView>
      <View style={{ paddingHorizontal: 20, paddingVertical: 12, gap: 10 }}>{action}</View>
    </>
  );
}

function useOpenLesson() {
  const { dispatch } = useStore();
  return (id: number) => {
    dispatch({ type: 'enter', lesson: id });
    router.push({ pathname: '/lesson/[id]', params: { id } });
  };
}

/** The digital copy: who it says you are, and the three things a seller would want to know. */
function Meet({ next, wrong, setWrong }: StepProps) {
  const { signals } = useStore();
  const openLesson = useOpenLesson();
  const persona = personaOf(signals);
  useEffect(() => {
    const t = setTimeout(buzz, CLUE_MS * 3); // as the last clue lands
    return () => clearTimeout(t);
  }, []);
  return (
    <Page action={<Button title="Who wants this?" onPress={next} />}>
      <View style={{ backgroundColor: ACID, borderRadius: 26, padding: 18, gap: 10 }}>
        <T mono size="small" color={INK}>{`DIGITAL COPY OF ${(signals.name ?? 'you').toUpperCase()}`}</T>
        <T bold color={INK} accessibilityRole="header" style={{ fontSize: 34, lineHeight: 37, letterSpacing: -0.8 }}>{persona.name}</T>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 12 }}>
          <Figure persona={persona} size={150} />
          <View style={{ flex: 1, gap: 8 }}>
            {persona.stats.map((stat, i) => (
              <FadeIn key={stat.label} delay={CLUE_MS * (i + 1)}>
                <Clue stat={stat} open={openLesson} />
              </FadeIn>
            ))}
          </View>
        </View>
      </View>
      <Reasons wrong={wrong} setWrong={setWrong} />
      <Button title="Make a picture to share" quiet fg={PAPER} onPress={() => router.push('/share')} />
      <KeepToggle />
    </Page>
  );
}

function Clue({ stat: { label, lesson, clue }, open }: { stat: Stat; open: (lesson: number) => void }) {
  if (clue) {
    return (
      <View accessible accessibilityLabel={`${label}: ${clue.value}. ${clue.why}`}>
        <T mono size="small" color={INK} style={{ fontSize: 12, lineHeight: 15 }}>{label.toUpperCase()}</T>
        <T bold color={INK} style={{ lineHeight: 21 }}>{clue.value}</T>
      </View>
    );
  }
  const app = LESSONS[lesson - 1].app;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${label}: not known yet. Open ${app} to find out.`} onPress={() => open(lesson)} style={{ minHeight: 44 }}>
      <T mono size="small" color={INK} style={{ fontSize: 12, lineHeight: 15 }}>{label.toUpperCase()}</T>
      <T bold color={INK} style={{ lineHeight: 21, textDecorationLine: 'underline' }}>{`? Play ${app}`}</T>
    </Pressable>
  );
}

/** Every guess as a chip. Tapping one shows which small action gave it away. */
function Reasons({ wrong, setWrong }: Pick<StepProps, 'wrong' | 'setWrong'>) {
  const { guesses, done, signals } = useStore();
  const openLesson = useOpenLesson();
  const [picked, setPicked] = useState<string | null>(null);
  const [all, setAll] = useState(false);
  const g = guesses.find((x) => x.id === picked) ?? guesses[0];
  // Suggest the app that would add the most: one that has not asked anything yet, if there is one.
  const asked = (id: number) => (Object.keys(signals) as SignalId[]).some((s) => SIGNALS[s].lesson === id);
  const left = LESSONS.filter((l) => !done.includes(l.id));
  const more = left.find((l) => !asked(l.id)) ?? left[0];
  const no = !!g && wrong.includes(g.id);
  return (
    <View style={{ gap: 10 }}>
      <T bold size="mid" accessibilityRole="header">What gave you away</T>
      {g ? (
        <View style={{ backgroundColor: PANEL, borderRadius: 18, padding: 14, gap: 4, minHeight: 104 }}>
          <View accessible accessibilityLiveRegion="polite" style={{ gap: 2 }}>
            <T bold style={no && { textDecorationLine: 'line-through' }}>{g.guess}</T>
            <T size="small" color={DIM}>{no ? 'Wrong, but still for sale. Few companies ask you.' : g.because}</T>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={() => setWrong(no ? wrong.filter((id) => id !== g.id) : [...wrong, g.id])}
            style={{ minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' }}>
            <T bold size="small" color={ACID}>{no ? 'It is me after all' : 'That’s not me'}</T>
          </Pressable>
        </View>
      ) : <T color={DIM}>Nothing yet. Well played.</T>}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {(all ? guesses : guesses.slice(0, FIRST)).map((x) => {
          const on = x === g;
          return (
            <Pressable key={x.id} accessibilityRole="button" accessibilityState={{ selected: on }} accessibilityLabel={`${x.label}: ${x.guess}`} onPress={() => setPicked(x.id)} style={[chip, { backgroundColor: on ? ACID : INK, borderColor: on ? ACID : LINE }]}>
              <T bold size="small" color={on ? INK : PAPER} style={wrong.includes(x.id) && { textDecorationLine: 'line-through' }}>{x.label}</T>
            </Pressable>
          );
        })}
        {!all && guesses.length > FIRST && (
          <Pressable accessibilityRole="button" accessibilityLabel={`Show ${guesses.length - FIRST} more guesses`} onPress={() => setAll(true)} style={[chip, { borderColor: LINE }]}>
            <T bold size="small" color={ACID}>{`+${guesses.length - FIRST} more`}</T>
          </Pressable>
        )}
        {more && (
          <Pressable accessibilityRole="button" accessibilityLabel={`Open ${more.app}. It adds ${more.adds}.`} onPress={() => openLesson(more.id)} style={[chip, { borderColor: DIM, borderStyle: 'dashed' }]}>
            <T bold size="small" color={DIM}>{`${more.emoji} Add ${more.app}`}</T>
          </Pressable>
        )}
      </View>
    </View>
  );
}
const chip = { minHeight: 44, borderRadius: 22, borderWidth: 1.5, paddingHorizontal: 14, justifyContent: 'center' } as const;

/** What the persona is good for: one worked example per buyer, switched with the tabs under the thumb. */
function Uses({ next, wrong }: StepProps) {
  const { signals } = useStore();
  const uses = usesOf(signals);
  const [at, setAt] = useState(0);
  const use = uses[at];
  return (
    <Page
      action={
        <>
          <View accessibilityRole="tablist" style={{ flexDirection: 'row', gap: 8 }}>
            {uses.map((u, i) => (
              <Pressable
                key={u.id}
                accessibilityRole="tab"
                aria-selected={i === at}
                accessibilityLabel={u.tab}
                onPress={() => setAt(i)}
                style={{ flex: 1, minHeight: 60, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: i === at ? PAPER : PANEL }}>
                <T maxFontSizeMultiplier={1.2} style={{ fontSize: 20, lineHeight: 25 }}>{u.emoji}</T>
                <T bold maxFontSizeMultiplier={1.1} color={i === at ? INK : PAPER} style={{ fontSize: 12, lineHeight: 16 }}>{u.tab}</T>
              </Pressable>
            ))}
          </View>
          {at < uses.length - 1
            ? <Button title={`Next: ${uses[at + 1].tab.toLowerCase()}`} onPress={() => setAt(at + 1)} />
            : <Button title="Take it back" onPress={next} />}
        </>
      }>
      <T bold size="big" accessibilityRole="header" accessibilityLiveRegion="polite">{use.title}</T>
      <FadeIn key={use.id} delay={0} style={{ gap: 14 }}>
        <Example use={use} color={personaOf(signals).color} />
        <View style={{ gap: 2 }}>
          <T mono size="small" color={ACID}>WHY YOU</T>
          {use.why.map((w) => <T key={w}>{w}</T>)}
          {wrong.length > 0 && at === 0 && <T color={DIM}>{`You said ${wrong.length} ${wrong.length === 1 ? 'guess is' : 'guesses are'} wrong. They may be used anyway.`}</T>}
        </View>
        <View style={{ gap: 2 }}>
          <T mono size="small" color={ACID}>{`HOW REAL? ${use.status.toUpperCase()}`}</T>
          <T size="small" color={DIM}>{use.truth}</T>
        </View>
      </FadeIn>
    </Page>
  );
}

/** The made-up ad, price tag, risk note or text message. Each one looks like the thing it is. */
function Example({ use, color }: { use: Use; color: string }) {
  const { id, emoji, small, example, detail } = use;
  if (id === 'scam') {
    return (
      <View accessible style={{ backgroundColor: '#E9EAE4', borderRadius: 22, padding: 16, gap: 10 }}>
        <T size="small" color="#55584F" style={{ textAlign: 'center' }}>{`${small} · pretend message`}</T>
        <View style={{ alignSelf: 'flex-start', backgroundColor: '#FFF', borderRadius: 18, borderBottomLeftRadius: 4, padding: 14, maxWidth: '88%' }}>
          <T bold color={INK}>{example}</T>
        </View>
        <T size="small" color={INK}>{detail}</T>
      </View>
    );
  }
  if (id === 'insurer') {
    return (
      <View accessible style={{ backgroundColor: '#FFF', borderRadius: 6, padding: 18, gap: 8, borderLeftWidth: 10, borderLeftColor: '#C2410C' }}>
        <T mono size="small" color="#55584F">{small.toUpperCase()}</T>
        <T bold size="big" color={INK}>{example}</T>
        <T color={INK}>{detail}</T>
      </View>
    );
  }
  if (id === 'price') {
    return (
      <View accessible style={{ backgroundColor: '#FFF1E6', borderRadius: 22, padding: 18, gap: 8 }}>
        <T size="small" color="#7C2D12">{small}</T>
        <T bold size="big" color="#7C2D12">{`🎒  ${example}`}</T>
        <T color="#7C2D12">{detail}</T>
      </View>
    );
  }
  return (
    <View accessible style={{ backgroundColor: color, borderRadius: 22, padding: 18, gap: 8, minHeight: 170, justifyContent: 'space-between' }}>
      <T size="small" color="#FFF">{small}</T>
      <T maxFontSizeMultiplier={1.2} style={{ fontSize: 44, lineHeight: 54 }}>{use.picture ?? emoji}</T>
      <T bold size="big" color="#FFF">{example}</T>
      <T color="#FFF">{detail}</T>
    </View>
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

function TakeBack({ next }: StepProps) {
  const { guesses, signals } = useStore();
  const settings = protectFor(guesses);
  const [all, setAll] = useState(false);
  const [open, setOpen] = useState<number | null>(settings[0].lesson);
  const os = Platform.OS === 'android' ? 'android' : 'ios';
  return (
    <Page title="Take it back" action={<Button title="One last thing" onPress={next} />}>
      <View accessible style={{ backgroundColor: ACID, borderRadius: 22, padding: 18, gap: 4 }}>
        <T mono size="small" color={INK}>YOUR BEST DEFENCE</T>
        <T bold size="mid" color={INK}>{personaOf(signals).tip}</T>
      </View>
      <T bold>{all ? 'Settings to change' : 'Three settings for you'}</T>
      {(all ? settings : settings.slice(0, 3)).map((p) => (
        <Fold key={p.lesson} title={`${LESSONS[p.lesson - 1].emoji}  ${p.does}`} open={open === p.lesson} toggle={() => setOpen(open === p.lesson ? null : p.lesson)}>
          <T color={DIM}>{p[os]}</T>
        </Fold>
      ))}
      {!all && <Button title={`Show all ${settings.length}`} quiet fg={PAPER} onPress={() => setAll(true)} />}
      <T size="small" color={DIM}>Menu names can differ between phones. This app never guesses your health, sexuality, religion, politics, ethnicity or immigration status. Real companies may.</T>
    </Page>
  );
}

function Erase() {
  const { guesses, signals, hasProfile, trouble, dispatch } = useStore();
  if (!hasProfile) {
    return (
      <Page title="Who are you?" action={<Button title="Start again" onPress={() => router.dismissTo('/')} />}>
        <View style={{ alignItems: 'center', paddingVertical: 20 }}><Figure persona={null} size={220} on={INK} /></View>
        <T size="mid">{trouble ?? 'We have no idea. It is all gone.'}</T>
        <T color={DIM}>Most apps do not have this button.</T>
      </Page>
    );
  }
  const persona = personaOf(signals);
  return (
    <Page title="Erase me" action={<Button title="Erase me" onPress={() => dispatch({ type: 'erase' })} />}>
      <View style={{ alignItems: 'center', backgroundColor: ACID, borderRadius: 26, paddingVertical: 20 }}><Figure persona={persona} size={220} /></View>
      <T size="mid">{`${persona.name}, made from ${guesses.length} ${guesses.length === 1 ? 'guess' : 'guesses'} and held only on this phone.`}</T>
    </Page>
  );
}
