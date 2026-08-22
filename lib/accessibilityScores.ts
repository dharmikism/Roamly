import { AccessNeed } from './types';

export type AccessibilityScoreProfile = {
  scores: Record<AccessNeed, number>;
  basis: 'demo' | 'dataset-plus-demo';
  note: string;
};

const scores = (
  mobility: number,
  vision: number,
  hearing: number,
  communication: number,
): Record<AccessNeed, number> => ({ mobility, vision, hearing, communication });

/**
 * Hackathon/demo estimates. They are useful for ranking and UI demonstrations, but are not
 * accessibility certifications. Barcelona and Lisbon mobility scores are derived from the
 * local accessibility-latest.csv rows; their other dimensions remain demo estimates.
 */
export const accessibilityScoresBySlug: Record<string, AccessibilityScoreProfile> = {
  bali: { scores: scores(42, 28, 35, 40), basis: 'demo', note: 'Demo estimate.' },
  goa: { scores: scores(55, 30, 27, 35), basis: 'demo', note: 'Demo estimate.' },
  jaipur: { scores: scores(38, 24, 20, 31), basis: 'demo', note: 'Demo estimate.' },
  dubai: { scores: scores(88, 75, 82, 70), basis: 'demo', note: 'Demo estimate.' },
  tokyo: { scores: scores(82, 80, 72, 75), basis: 'demo', note: 'Demo estimate.' },
  switzerland: { scores: scores(78, 64, 60, 58), basis: 'demo', note: 'Demo estimate.' },
  singapore: { scores: scores(94, 88, 90, 87), basis: 'demo', note: 'Demo estimate.' },
  london: { scores: scores(76, 84, 83, 80), basis: 'demo', note: 'Demo estimate.' },
  paris: { scores: scores(55, 72, 75, 76), basis: 'demo', note: 'Demo estimate.' },
  'new-york': { scores: scores(70, 78, 82, 75), basis: 'demo', note: 'Demo estimate.' },
  sydney: { scores: scores(90, 86, 88, 80), basis: 'demo', note: 'Demo estimate.' },
  seoul: { scores: scores(72, 77, 70, 65), basis: 'demo', note: 'Demo estimate.' },
  bangkok: { scores: scores(58, 52, 42, 40), basis: 'demo', note: 'Demo estimate.' },
  'cape-town': { scores: scores(65, 54, 38, 42), basis: 'demo', note: 'Demo estimate.' },
  'hyderabad-telangana': { scores: scores(40, 30, 35, 38), basis: 'demo', note: 'Demo estimate.' },
  mumbai: { scores: scores(48, 34, 41, 39), basis: 'demo', note: 'Demo estimate.' },
  delhi: { scores: scores(44, 32, 38, 36), basis: 'demo', note: 'Demo estimate.' },
  bengaluru: { scores: scores(56, 43, 48, 45), basis: 'demo', note: 'Demo estimate.' },
  chennai: { scores: scores(50, 39, 44, 42), basis: 'demo', note: 'Demo estimate.' },
  kolkata: { scores: scores(41, 35, 40, 37), basis: 'demo', note: 'Demo estimate.' },
  barcelona: {
    scores: scores(94, 61, 66, 64),
    basis: 'dataset-plus-demo',
    note: 'Mobility: 183 local dataset venues (162 yes, 21 limited). Other scores are demo estimates.',
  },
  lisbon: {
    scores: scores(85, 58, 62, 60),
    basis: 'dataset-plus-demo',
    note: 'Mobility: 179 local dataset venues (125 yes, 54 limited). Other scores are demo estimates.',
  },
};

export function accessibilityScore(slug: string, need: AccessNeed) {
  return accessibilityScoresBySlug[slug]?.scores[need] ?? 0;
}
