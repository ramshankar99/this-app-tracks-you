import { useRef, useState } from 'react';
import { Pressable, ScrollView, View, type ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { SignalId, Signals, Topic } from '../../content/signals.ts';
import { useStopwatch, useStore } from '../../state';
import { Button, T, useReducedMotion } from '../ui';
import type { LessonProps } from './kit';

// Similar lengths, so time spent reflects interest rather than reading time.
export type Post = { topic: Topic; emoji: string; text: string; bg: string };
export const POSTS: Post[] = [
  { topic: 'Food', emoji: '🍜', text: 'Ten-minute noodles that taste like a holiday.', bg: '#A8330B' },
  { topic: 'Travel', emoji: '🏝️', text: 'This island has more boats than people.', bg: '#0B6A86' },
  { topic: 'Pets', emoji: '🐕', text: 'He waits here every day for the postman.', bg: '#7A4B12' },
  { topic: 'Money', emoji: '💸', text: 'She saved a year of rent with one habit.', bg: '#1B6B3A' },
  { topic: 'Fitness', emoji: '🏃', text: 'From the sofa to 5k in eight weeks.', bg: '#5A2BC4' },
  { topic: 'Home', emoji: '🪴', text: 'One shelf made this tiny room feel huge.', bg: '#3F5E1C' },
  { topic: 'Gaming', emoji: '🎮', text: 'The hidden level nobody found for 12 years.', bg: '#2A2F8F' },
  { topic: 'Style', emoji: '🧥', text: 'One coat, seven outfits, zero ironing.', bg: '#A01E5A' },
];

export function Scrollish({ finish }: LessonProps) {
  const { record } = useStore();
  return <Feed posts={POSTS} onEnd={(signals, show) => { finish(); record(signals, show); }} />;
}

/** A feed that times how long each post stays in view. */
export function Feed({ posts, label, onEnd }: { posts: Post[]; label?: string; onEnd: (signals: Signals, show: SignalId[]) => void }) {
  const lap = useStopwatch();
  const reduced = useReducedMotion();
  const insets = useSafeAreaInsets();
  const list = useRef<ScrollViewInstance>(null);
  const seen = useRef({ at: 0, secs: posts.map(() => 0), backTo: undefined as Topic | undefined });
  const [height, setHeight] = useState(0);
  const [at, setAt] = useState(0);
  const [liked, setLiked] = useState<Topic[]>([]);

  const moveTo = (i: number) => {
    const s = seen.current;
    if (i === s.at || i < 0 || i >= posts.length) return;
    s.secs[s.at] += lap();
    if (i < s.at) s.backTo = posts[i].topic;
    s.at = i;
    setAt(i);
  };

  const done = () => {
    const s = seen.current;
    s.secs[s.at] += lap();
    const ranked = posts.map((p, i) => ({ topic: p.topic, secs: s.secs[i] })).sort((a, b) => b.secs - a.secs);
    const [top] = ranked;
    const last = ranked[ranked.length - 1];
    const typical = ranked[Math.floor(ranked.length / 2)].secs;
    // Only call it a pause if it clearly stands out from the rest.
    const stood = top.secs >= 2 && top.secs >= typical * 1.5;
    onEnd({
      linger: stood ? { topic: top.topic, secs: Math.round(top.secs) } : undefined,
      likes: liked,
      skim: last.secs < typical * 0.6 ? { topic: last.topic, secs: Math.round(last.secs) } : undefined,
      backTo: s.backTo,
    }, stood || s.backTo ? ['linger', 'backTo'] : ['skim']);
  };

  return (
    <View style={{ flex: 1 }}>
      {label && <View style={{ backgroundColor: '#17131F', paddingHorizontal: 20, paddingVertical: 10 }}><T bold color="#FFF">{label}</T></View>}
      <View style={{ flex: 1 }} onLayout={(e) => setHeight(Math.floor(e.nativeEvent.layout.height))}>
        {height > 0 && (
          <ScrollView
            ref={list}
            pagingEnabled
            showsVerticalScrollIndicator={false}
            scrollEventThrottle={32}
            onScroll={(e) => moveTo(Math.round(e.nativeEvent.contentOffset.y / height))}>
            {posts.map((p, i) => {
              const on = liked.includes(p.topic);
              return (
                <View
                  key={p.topic}
                  accessibilityElementsHidden={i !== at}
                  importantForAccessibility={i === at ? 'auto' : 'no-hide-descendants'}
                  style={{ height, backgroundColor: p.bg, padding: 24, justifyContent: 'center', gap: 12 }}>
                  <T maxFontSizeMultiplier={1.2} style={{ fontSize: 96, lineHeight: 116 }}>{p.emoji}</T>
                  <T bold size="big" color="#FFF" maxFontSizeMultiplier={1.6}>{p.text}</T>
                  <T color="#FFF">{`#${p.topic.toLowerCase()}`}</T>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Like this ${p.topic} post`}
                    accessibilityState={{ selected: on }}
                    onPress={() => setLiked(on ? liked.filter((t) => t !== p.topic) : [...liked, p.topic])}
                    style={{ alignSelf: 'flex-start', minHeight: 48, paddingHorizontal: 18, borderRadius: 24, justifyContent: 'center', backgroundColor: on ? '#FFF' : 'rgba(0,0,0,0.35)' }}>
                    <T bold color={on ? p.bg : '#FFF'}>{on ? '♥ Liked' : '♡ Like'}</T>
                  </Pressable>
                </View>
              );
            })}
          </ScrollView>
        )}
      </View>
      <View style={{ padding: 12, paddingBottom: insets.bottom + 12, backgroundColor: '#17131F' }}>
        {at < posts.length - 1 ? (
          <Button
            title={at === 0 ? 'Scroll, like anything you enjoy' : 'Next post'}
            accessibilityLabel="Next post"
            bg="#7A2FF2"
            fg="#FFF"
            onPress={() => list.current?.scrollTo({ y: (at + 1) * height, animated: !reduced })}
          />
        ) : (
          <Button title="I'm done scrolling" bg="#7A2FF2" fg="#FFF" onPress={done} />
        )}
      </View>
    </View>
  );
}
