export type Lesson = { id: number; app: string; emoji: string; kind: string; teaches: string; adds: string; color: string };

export const LESSONS: Lesson[] = [
  { id: 1, app: 'Joinish', emoji: '👋', kind: 'Sign-up', teaches: 'You are profiled before you do anything.', adds: 'your phone, region and age', color: '#3448F0' },
  { id: 2, app: 'Scrollish', emoji: '🌀', kind: 'Social feed', teaches: 'Pausing counts as much as liking.', adds: 'your interests', color: '#7A2FF2' },
  { id: 3, app: 'Mapish', emoji: '🗺️', kind: 'Maps', teaches: 'A few places reveal your whole routine.', adds: 'your home and routine', color: '#0B7A4B' },
  { id: 4, app: 'Buyish', emoji: '🛒', kind: 'Shopping', teaches: 'Hesitation reveals what you will pay.', adds: 'how you spend', color: '#C2410C' },
  { id: 5, app: 'Dateish', emoji: '✨', kind: 'Dating', teaches: 'Your choices describe you, not just others.', adds: 'your social side', color: '#C01A5B' },
  { id: 6, app: 'Fitish', emoji: '👟', kind: 'Fitness', teaches: 'Routine data says more than fitness.', adds: 'your sleep and habits', color: '#0A6E86' },
  { id: 7, app: 'Snapish', emoji: '📸', kind: 'Photos', teaches: 'A photo carries more than the picture.', adds: 'your favourite places and hours', color: '#6D28D9' },
  { id: 8, app: 'Peoplish', emoji: '📇', kind: 'Contacts', teaches: 'Your contacts describe you, and them.', adds: 'the people around you', color: '#0F766E' },
  { id: 9, app: 'Askish', emoji: '🎙️', kind: 'Voice assistant', teaches: 'Small requests add up to a diary.', adds: 'your mornings and evenings', color: '#334E8A' },
];
