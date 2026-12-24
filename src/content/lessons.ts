export type Lesson = { id: number; app: string; emoji: string; kind: string; teaches: string; color: string };

export const LESSONS: Lesson[] = [
  { id: 1, app: 'Joinly', emoji: '👋', kind: 'Sign-up', teaches: 'You are profiled before you do anything.', color: '#3448F0' },
  { id: 2, app: 'Scrollr', emoji: '🌀', kind: 'Social feed', teaches: 'Pausing counts as much as liking.', color: '#7A2FF2' },
  { id: 3, app: 'Wayto', emoji: '🗺️', kind: 'Maps', teaches: 'A few places reveal your whole routine.', color: '#0B7A4B' },
  { id: 4, app: 'Cartly', emoji: '🛒', kind: 'Shopping', teaches: 'Hesitation reveals what you will pay.', color: '#C2410C' },
  { id: 5, app: 'Sparkd', emoji: '✨', kind: 'Dating', teaches: 'Your choices describe you, not just others.', color: '#C01A5B' },
  { id: 6, app: 'Stridely', emoji: '👟', kind: 'Fitness', teaches: 'Routine data says more than fitness.', color: '#0A6E86' },
];
