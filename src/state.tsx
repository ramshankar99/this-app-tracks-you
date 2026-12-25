import { createContext, useContext, useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from 'react';

import { LESSONS } from './content/lessons.ts';
import { guessesFrom, type Guess } from './content/rules.ts';
import { SIGNALS, cardFor, type Card, type SignalId, type Signals } from './content/signals.ts';
import { forget, load, save, type Saved } from './save';

// Everything lives here, in memory. Closing the app erases it, unless the user turned on `keep`.
type State = {
  started: boolean;
  signals: Signals;
  queue: Card[]; // cards waiting to be shown, one at a time
  done: number[];
  quick: boolean; // finished the quick version
  playing: number | null; // the open lesson, 0 for the quick version
  before: Signals | null; // what was known before the open lesson, to go back to if it is left early
  told: string[]; // guess ids already shown in a "What it knows now"
  wrong: string[]; // guess ids marked "That's not me"
  keep: boolean; // save finished lessons on this phone
  trouble: string | null; // saving or deleting failed, in words for the user
};

type Action =
  | { type: 'start' }
  | { type: 'enter'; lesson?: number } // no lesson means the quick version
  | { type: 'record'; signals: Signals; cards: Card[] }
  | { type: 'chipSeen' }
  | { type: 'finish'; lesson: number; told: string[] }
  | { type: 'finishQuick' }
  | { type: 'leave'; lesson: number }
  | { type: 'wrong'; id: string } // marks a guess wrong, or right again
  | { type: 'keep'; on: boolean }
  | { type: 'restore'; saved: Saved }
  | { type: 'trouble'; text: string }
  | { type: 'erase' };

const EMPTY: State = { started: false, signals: {}, queue: [], done: [], quick: false, playing: null, before: null, told: [], wrong: [], keep: false, trouble: null };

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
        queue: [...state.queue, ...a.cards],
      };
    }
    case 'chipSeen':
      return { ...state, queue: state.queue.slice(1) };
    case 'finish':
      return { ...state, playing: null, before: null, done: [...new Set([...state.done, a.lesson])], told: [...state.told, ...a.told] };
    case 'finishQuick':
      return { ...state, playing: null, before: null, quick: true };
    case 'leave': // an unfinished lesson leaves nothing behind. By now the next one may be open, so check which it is.
      return state.before && state.playing === a.lesson ? { ...state, queue: [], signals: state.before, playing: null, before: null } : state;
    case 'wrong':
      return { ...state, wrong: state.wrong.includes(a.id) ? state.wrong.filter((id) => id !== a.id) : [...state.wrong, a.id] };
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
  paused: boolean; // a card covers the lesson
  dispatch: (a: Action) => void;
  /** Only signals in `show` interrupt with a card, or `guess` does in their place. */
  record: (signals: Signals, show?: SignalId[], guess?: Guess) => void;
};

const Ctx = createContext<Store | null>(null);

export function Provider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, EMPTY);
  const [loaded, setLoaded] = useState(false);
  const { keep, before, signals, done, quick, told, wrong } = state;

  useEffect(() => {
    load().then((saved) => {
      if (saved) dispatch({ type: 'restore', saved });
      setLoaded(true);
    });
  }, []);
  useEffect(() => {
    if (!loaded || !keep || before) return; // an open lesson is not saved until it is finished
    save({ signals, done, quick, told, wrong }).catch(() => dispatch({ type: 'trouble', text: 'Saving failed. Closing the app erases everything new.' }));
  }, [loaded, keep, before, signals, done, quick, told, wrong]);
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
      paused: state.queue.length > 0,
      dispatch,
      record: (signals, show = [], guess) => dispatch({
        type: 'record',
        signals,
        cards: guess
          ? [{ heading: 'IT GUESSED', text: guess.guess, why: guess.because, open: true }]
          : show.map((id) => cardFor(id, signals)).filter((c) => c !== undefined),
      }),
    }),
    [state],
  );
  return loaded ? <Ctx.Provider value={store}>{children}</Ctx.Provider> : null;
}

export const useStore = () => useContext(Ctx)!;

/** Seconds since the last lap, not counting time spent on a card. Capped, in case the phone was put down. */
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

/** The step of a lesson. A new step waits until the card about the last answer is closed. */
export function useStep() {
  const { paused } = useStore();
  const [step, setStep] = useState(0);
  const [next, setNext] = useState(0);
  if (!paused && step !== next) setStep(next);
  return [step, setNext] as const;
}
