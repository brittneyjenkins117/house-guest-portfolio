// Editable copy for the Window easter egg. Provisional until Brittney approves final writing.
export type WindowStep = { id: string; kicker?: string; lines: string[]; tone?: 'title' | 'body' | 'close' };

export const windowStory: WindowStep[] = [
  { id: 'years', tone: 'title', lines: ['22 YEARS', 'IN NEW YORK.'] },
  { id: 'reflection', kicker: 'Draft reflection', lines: ["New York isn't just where I live.", "It's part of how I see, create, and move through the world."] },
  { id: 'relationships', kicker: 'A playful train of thought', lines: ['THREE TYPES OF NEW YORKERS.', 'Different relationships. Same city.'] },
  { id: 'native', kicker: 'THE NATIVE', lines: ['New York is the starting point. Simply home.', 'The rhythms and shortcuts were learned by living them.'] },
  { id: 'commuter', kicker: 'THE COMMUTER', lines: ['In and out. Work, opportunity, school, culture.', 'Different zip code. Same ecosystem.'] },
  { id: 'transplant', kicker: 'THE TRANSPLANT', lines: ['I came here intentionally.', 'Somewhere along the way, the city I moved to became home.'] },
  { id: 'close', kicker: 'Draft closing thought', tone: 'close', lines: ['New York keeps changing.', 'So do I.'] },
];
