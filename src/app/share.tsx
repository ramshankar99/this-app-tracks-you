import { Redirect, router } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, View, useWindowDimensions, type ViewInstance } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { captureRef, releaseCapture } from 'react-native-view-shot';

import { CARD_RATIO, ShareCard } from '../components/ShareCard';
import { ACID, Button, DIM, INK, LINE, PAPER, T } from '../components/ui';
import { shareable } from '../content/finale.ts';
import { personaOf, publicPart } from '../content/persona.ts';
import { useStore } from '../state';

const MAX = 3;

export default function Share() {
  const { hasProfile } = useStore();
  return hasProfile ? <Compose /> : <Redirect href="/" />;
}

/** Shows exactly what will be sent. The picture is only made, and only leaves, when "Share this picture" is tapped. */
function Compose() {
  const { guesses, signals, count, wrong } = useStore();
  const { width } = useWindowDimensions();
  const options = shareable(guesses, wrong);
  const [chosen, setChosen] = useState(() => options.slice(0, MAX).map((g) => g.id));
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const card = useRef<ViewInstance>(null);
  const file = useRef<string | null>(null);

  // The other app may still be reading the file when the share sheet closes, so delete it on the way out instead.
  const clean = () => {
    if (file.current) releaseCapture(file.current);
    file.current = null;
  };
  useEffect(() => clean, []);

  const share = async () => {
    setBusy(true);
    setProblem('');
    try {
      if (!(await Sharing.isAvailableAsync())) return setProblem('Sharing is not available here.');
      clean();
      file.current = await captureRef(card, { format: 'png', result: 'tmpfile', fileName: 'this-app-tracks-you', width: 1080, height: 1080 * CARD_RATIO });
      await Sharing.shareAsync(file.current, { mimeType: 'image/png', UTI: 'public.png', dialogTitle: 'Share this picture' });
    } catch {
      setProblem('That did not work. Nothing was shared.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: INK }}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
        <T bold size="big" accessibilityRole="header">This is all they will see</T>
        <View style={{ alignSelf: 'center', borderWidth: 1, borderColor: LINE }}>
          <ShareCard ref={card} width={Math.min(width - 42, 340)} persona={personaOf(publicPart(signals))} guesses={options.filter((g) => chosen.includes(g.id))} count={count} />
        </View>
        <T bold>{`Choose up to ${MAX}`}</T>
        {options.map((g) => {
          const on = chosen.includes(g.id);
          const full = !on && chosen.length === MAX;
          return (
            <Pressable
              key={g.id}
              accessibilityRole="checkbox"
              accessibilityLabel={g.guess}
              aria-checked={on}
              disabled={full}
              onPress={() => setChosen(on ? chosen.filter((id) => id !== g.id) : [...chosen, g.id])}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48, opacity: full ? 0.45 : 1 }}>
              <View style={{ width: 26, height: 26, borderRadius: 8, borderWidth: 1.5, borderColor: on ? ACID : DIM, backgroundColor: on ? ACID : INK, alignItems: 'center', justifyContent: 'center' }}>
                {on && <T bold size="small" color={INK} allowFontScaling={false}>✓</T>}
              </View>
              <T style={{ flex: 1 }}>{g.guess}</T>
            </Pressable>
          );
        })}
        <T size="small" color={DIM}>Your name, and guesses about your home, family and daily movements, are never offered here.</T>
      </ScrollView>
      <View style={{ padding: 20, gap: 10 }}>
        {!!problem && <T accessibilityLiveRegion="polite">{problem}</T>}
        <Button title="Not now" quiet fg={PAPER} onPress={() => router.back()} />
        <Button title={busy ? 'Making your picture' : 'Share this picture'} disabled={busy} onPress={share} />
      </View>
    </SafeAreaView>
  );
}
