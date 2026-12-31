/**
 * Curated universal wishes and share messages for 2027 — suitable for everyone, with no individual names.
 */

export const SHARE_MESSAGE =
  'Happy New Year 2027! ✨ Wishing you happiness, good health, peace, success and endless new opportunities. Have a wonderful year ahead!';

export const NEW_YEAR_WISHES: string[] = [
  'May 2027 be the year your dreams become reality.',
  'New opportunities, new achievements and endless possibilities await.',
  'Let go of what holds you back. Make room for everything beautiful.',
  'May your journey be filled with happiness, courage and success.',
  'May every sunrise in 2027 bring fresh clarity, quiet peace and renewed strength.',
  'Here is to bold steps, meaningful connections and moments worth remembering forever.',
  'May the seeds you planted through patience bloom effortlessly throughout 2027.',
  'Wishing you steady health, an untroubled mind and a heart full of gratitude.',
  'May kindness meet you unexpectedly and joy linger in your everyday moments.',
  'Step into 2027 trusting how far you have come and how brightly you can shine.',
  'May your efforts earn quiet pride, genuine respect and extraordinary rewards.',
  'May every challenge ahead refine your wisdom and lead you closer to your purpose.',
  'Wishing you twelve luminous months of laughter, discovery and serene balance.',
  'May 2027 open doors you never even knew to knock on.',
  'Leave the weight of yesterday behind and greet this chapter with open hands.',
  'May your calendar fill with good news, cherished company and unforgettable milestones.',
];

/**
 * Picks a random wish that differs from the previously shown wish index.
 */
export function getNextWish(previousIndex: number | null): { text: string; index: number } {
  if (NEW_YEAR_WISHES.length === 0) {
    return { text: SHARE_MESSAGE, index: 0 };
  }
  if (NEW_YEAR_WISHES.length === 1) {
    return { text: NEW_YEAR_WISHES[0], index: 0 };
  }

  let nextIndex = Math.floor(Math.random() * NEW_YEAR_WISHES.length);
  if (previousIndex !== null && nextIndex === previousIndex) {
    nextIndex = (nextIndex + 1 + Math.floor(Math.random() * (NEW_YEAR_WISHES.length - 1))) % NEW_YEAR_WISHES.length;
  }

  return {
    text: NEW_YEAR_WISHES[nextIndex],
    index: nextIndex,
  };
}
