import { createContext, useContext, useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from 'react';

import { LESSONS } from './content/lessons.ts';
import { guessesFrom, type Guess } from './content/rules.ts';
import { SIGNALS, type SignalId, type Signals } from './content/signals.ts';
import { forget, load, save, type Saved } from './save';

// Everything lives here, in memory. Closing the app erases it, unless the user turned on `keep`.
type State = {
  started: boolean;
  signals: Signals;
  queue: SignalId[]; // chips waiting to be shown, one at a time
  done: number[];
  quick: boolean; // finished the quick version
  insight: Insight | null; // a guess to show on the next chip, in place of the signal
  playing: number | null; // the open lesson, 0 for the quick version
  before: Signals | null; // what was known before the open lesson, to go back to if it is left early
  told: string[]; // guess ids already shown in a "What it knows now"
  eyeOpen: boolean;
  keep: boolean; // save finished lessons on this phone
  trouble: string | null; // saving or deleting failed, in words for the user
};

type Insight = Pick<Guess, 'guess' | 'because'>;

type Action =
  | { type: 'start' }
  | { type: 'enter'; lesson?: number } // no lesson means the quick version
  | { type: 'record'; signals: Signals; show?: SignalId[]; insight?: Insight } // show: which ones get a chip
  | { type: 'chipSeen' }
  | { type: 'finish'; lesson: number; told: string[] }
  | { type: 'finishQuick' }
  | { type: 'leave'; lesson: number }
  | { type: 'eye'; open: boolean }
  | { type: 'keep'; on: boolean }
  | { type: 'restore'; saved: Saved }
  | { type: 'trouble'; text: string }
  | { type: 'erase' };

const EMPTY: State = { started: false, signals: {}, queue: [], insight: null, done: [], quick: false, playing: null, before: null, told: [], eyeOpen: false, keep: false, trouble: null };

function reducer(state: State, a: Action): State {
  switch (a.type) {
    case 'start':
      return { ...state, started: true };
    case 'enter': // a lesson replaces what the quick version learned from the same app
      return {
        ...state,
        playing: a.lesson ?? 0,
        before: state.signals,
        signals: Object.fromEntries(Object.entries(state.signals).filter(([id]) => SIGNALS[id as SignalId].lesson !== a.lesson)),
      };
    case 'record': {
      if (!state.before) return state; // a late reading from a lesson that was already left
      const known = Object.entries(a.signals).filter(([, v]) => v !== undefined && v !== null);
      return {
        ...state,
        signals: { ...state.signals, ...Object.fromEntries(known) },
        queue: [...state.queue, ...known.map(([id]) => id as SignalId).filter((id) => a.show?.includes(id))],
        insight: a.insight ?? state.insight,
      };
    }
    case 'chipSeen':
      return { ...state, queue: state.queue.slice(1), insight: null };
    case 'finish':
      return { ...state, playing: null, before: null, done: [...new Set([...state.done, a.lesson])], told: [...state.told, ...a.told] };
    case 'finishQuick':
      return { ...state, playing: null, before: null, quick: true };
    case 'leave': // an unfinished lesson leaves nothing behind. By now the next one may be open, so check which it is.
      return state.before && state.playing === a.lesson ? { ...state, queue: [], insight: null, signals: state.before, playing: null, before: null } : state;
    case 'eye':
      return { ...state, eyeOpen: a.open };
    case 'keep':
      return { ...state, keep: a.on, trouble: null };
    case 'restore':
      return { ...EMPTY, ...a.saved, started: true, keep: true };
    case 'trouble':
      return { ...state, keep: false, trouble: a.text };
    case 'erase':
      return EMPTY;
  }
}

type Store = State & {
  guesses: Guess[];
  count: number;
  allDone: boolean;
  hasProfile: boolean; // finished at least one lesson, or the quick version
  paused: boolean; // a chip or the Eye covers the lesson
  dispatch: (a: Action) => void;
  record: (signals: Signals, show?: SignalId[], insight?: Insight) => void; // only signals in `show` interrupt with a chip
};

const Ctx = createContext<Store | null>(null);

export function Provider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, EMPTY);
  const [loaded, setLoaded] = useState(false);
  const { keep, before, signals, done, quick, told } = state;

  useEffect(() => {
    load().then((saved) => {
      if (saved) dispatch({ type: 'restore', saved });
      setLoaded(true);
    });
  }, []);
  useEffect(() => {
    if (!loaded || !keep || before) return; // an open lesson is not saved until it is finished
    save({ signals, done, quick, told }).catch(() => dispatch({ type: 'trouble', text: 'Saving failed. Closing the app erases everything new.' }));
  }, [loaded, keep, before, signals, done, quick, told]);
  useEffect(() => {
    if (!loaded || keep) return;
    forget().catch(() => dispatch({ type: 'trouble', text: 'The saved copy could not be deleted. Delete the app to remove it.' }));
  }, [loaded, keep]);

  const store = useMemo<Store>(
    () => ({
      ...state,
      guesses: guessesFrom(state.signals),
      count: Object.keys(state.signals).length - state.queue.length,
      allDone: state.done.length === LESSONS.length,
      hasProfile: state.quick || state.done.length > 0,
      paused: state.queue.length > 0 || state.eyeOpen,
      dispatch,
      record: (signals, show, insight) => dispatch({ type: 'record', signals, show, insight }),
    }),
    [state],
  );
  return loaded ? <Ctx.Provider value={store}>{children}</Ctx.Provider> : null;
}

export const useStore = () => useContext(Ctx)!;

/** Seconds since the last lap, not counting time spent on a chip or the Eye. Capped, in case the phone was put down. */
export function useStopwatch() {
  const { paused } = useStore();
  const t = useRef({ total: 0, since: 0 });
  useEffect(() => {
    if (paused) return;
    const timer = t.current;
    timer.since = Date.now();
    return () => {
      timer.total += Date.now() - timer.since;
    };
  }, [paused]);
  return function lap() {
    const now = Date.now();
    const ms = t.current.total + (now - t.current.since);
    t.current = { total: 0, since: now };
    return Math.min(ms / 1000, 60);
  };
}
