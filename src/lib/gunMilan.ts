import { calculateKundli, type KundliResult, type PlanetKey } from './vedicEngine';

export interface KootaScore {
  name: string;
  hindiName: string;
  maxPoints: number;
  points: number;
  meaning: string;
  verdict: string;
}

export interface GunMilanResult {
  groom: KundliResult;
  bride: KundliResult;
  totalPoints: number;
  maxPoints: 36;
  badge: string;
  verdictTitle: string;
  verdictSummary: string;
  kootas: KootaScore[];
}

const RASHI_VARNA = [2, 1, 0, 3, 2, 1, 0, 3, 2, 1, 0, 3];
const RASHI_VASHYA = [0, 0, 1, 2, 3, 1, 1, 4, 0, 2, 1, 2];
const VASHYA_MATRIX = [
  [2, 0.5, 1, 0, 1],
  [0.5, 2, 0.5, 0, 1],
  [1, 1, 2, 1, 1],
  [0, 0, 1, 2, 0],
  [1, 1, 1, 0, 2],
];
const NAK_YONI = [0, 1, 2, 3, 3, 4, 5, 2, 5, 6, 6, 7, 8, 9, 8, 9, 10, 10, 4, 11, 13, 11, 12, 0, 12, 7, 1];
const YONI_ENEMIES: Array<[number, number]> = [[0, 8], [1, 12], [2, 11], [3, 13], [4, 10], [5, 6], [7, 9]];
const NAK_GANA = [0, 1, 2, 1, 0, 1, 0, 0, 2, 2, 1, 1, 0, 2, 0, 2, 0, 2, 2, 1, 1, 0, 2, 2, 1, 1, 0];
const NAK_NADI = [0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2];

const FRIENDS: Record<string, string[]> = {
  Sun: ['Moon', 'Mars', 'Jupiter'], Moon: ['Sun', 'Mercury'], Mars: ['Sun', 'Moon', 'Jupiter'],
  Mercury: ['Sun', 'Venus'], Jupiter: ['Sun', 'Moon', 'Mars'], Venus: ['Mercury', 'Saturn'], Saturn: ['Mercury', 'Venus'],
};
const ENEMIES: Record<string, string[]> = {
  Sun: ['Venus', 'Saturn'], Moon: [], Mars: ['Mercury'], Mercury: ['Moon'],
  Jupiter: ['Mercury', 'Venus'], Venus: ['Sun', 'Moon'], Saturn: ['Sun', 'Moon', 'Mars'],
};

function relation(a: PlanetKey, b: PlanetKey): 'F' | 'N' | 'E' {
  if (a === b || FRIENDS[a]?.includes(b)) return 'F';
  if (ENEMIES[a]?.includes(b)) return 'E';
  return 'N';
}

function grahaMaitriScore(l1: PlanetKey, l2: PlanetKey): number {
  if (l1 === l2) return 5;
  const r1 = relation(l1, l2);
  const r2 = relation(l2, l1);
  if (r1 === 'F' && r2 === 'F') return 5;
  if ((r1 === 'F' && r2 === 'N') || (r1 === 'N' && r2 === 'F')) return 4;
  if (r1 === 'N' && r2 === 'N') return 3;
  if ((r1 === 'F' && r2 === 'E') || (r1 === 'E' && r2 === 'F')) return 1;
  if ((r1 === 'N' && r2 === 'E') || (r1 === 'E' && r2 === 'N')) return 0.5;
  return 0;
}

export function calculateGunMilan(
  groomInput: { date: string; time: string; lat: number; lng: number; tz: number },
  brideInput: { date: string; time: string; lat: number; lng: number; tz: number }
): GunMilanResult {
  const groom = calculateKundli(groomInput.date, groomInput.time, groomInput.lat, groomInput.lng, groomInput.tz);
  const bride = calculateKundli(brideInput.date, brideInput.time, brideInput.lat, brideInput.lng, brideInput.tz);
  const gMoon = groom.planets.find((p) => p.key === 'Moon')!;
  const bMoon = bride.planets.find((p) => p.key === 'Moon')!;

  const gSign = gMoon.rashiIndex;
  const bSign = bMoon.rashiIndex;
  const gNak = gMoon.nakshatraIndex;
  const bNak = bMoon.nakshatraIndex;

  const varnaPts = RASHI_VARNA[gSign] >= RASHI_VARNA[bSign] ? 1 : 0;
  const vashyaPts = VASHYA_MATRIX[RASHI_VASHYA[gSign]][RASHI_VASHYA[bSign]];
  const goodTaras = [1, 2, 4, 6, 8, 9];
  const taraPts =
    (goodTaras.includes((((gNak - bNak + 27) % 27) % 9) + 1) ? 1.5 : 0) +
    (goodTaras.includes((((bNak - gNak + 27) % 27) % 9) + 1) ? 1.5 : 0);

  const gy = NAK_YONI[gNak];
  const by = NAK_YONI[bNak];
  let yoniPts = 2;
  if (gy === by) yoniPts = 4;
  else if (YONI_ENEMIES.some(([a, b]) => (a === gy && b === by) || (a === by && b === gy))) yoniPts = 0;
  else if ((gy + by) % 3 === 0) yoniPts = 3;

  const maitriPts = grahaMaitriScore(gMoon.rashi.lord, bMoon.rashi.lord);
  const gg = NAK_GANA[gNak];
  const bg = NAK_GANA[bNak];
  const ganaPts = gg === bg || (gg === 0 && bg === 1) || (gg === 1 && bg === 0) ? 6 : gg === 2 && bg === 0 ? 1 : 0;
  const bhakootPts = [2, 5, 6, 8, 9, 12].includes(((gSign - bSign + 12) % 12) + 1) ? 0 : 7;
  const nadiPts = NAK_NADI[gNak] !== NAK_NADI[bNak] ? 8 : 0;

  const kootas: KootaScore[] = [
    { name: 'Varna', hindiName: 'वर्ण', maxPoints: 1, points: varnaPts, meaning: 'Work ethic & ambition match', verdict: varnaPts === 1 ? 'Aligned' : 'Different pace' },
    { name: 'Vashya', hindiName: 'वश्य', maxPoints: 2, points: vashyaPts, meaning: 'Magnetic pull & mutual sway', verdict: vashyaPts >= 1 ? 'Warm pull' : 'Independent' },
    { name: 'Tara', hindiName: 'तारा', maxPoints: 3, points: taraPts, meaning: 'Destiny rhythm & health luck', verdict: taraPts >= 1.5 ? 'Lucky vibe' : 'Needs care' },
    { name: 'Yoni', hindiName: 'योनि', maxPoints: 4, points: yoniPts, meaning: 'Instinctive & romantic chemistry', verdict: yoniPts >= 2 ? 'Sparky' : 'Contrasting' },
    { name: 'Graha Maitri', hindiName: 'ग्रह मैत्री', maxPoints: 5, points: maitriPts, meaning: 'Mental best-friend score', verdict: maitriPts >= 3 ? 'Same wavelength' : 'Opposites attract' },
    { name: 'Gana', hindiName: 'गण', maxPoints: 6, points: ganaPts, meaning: 'Daily temperament & lifestyle', verdict: ganaPts >= 5 ? 'Smooth flow' : 'Spicy contrast' },
    { name: 'Bhakoot', hindiName: 'भकूट', maxPoints: 7, points: bhakootPts, meaning: 'Household prosperity & joy', verdict: bhakootPts === 7 ? 'Clear & bright' : 'Bhakoot check' },
    { name: 'Nadi', hindiName: 'नाड़ी', maxPoints: 8, points: nadiPts, meaning: 'Vitality & long-term harmony', verdict: nadiPts === 8 ? 'Strong vitality' : 'Nadi Dosha' },
  ];

  const totalPoints = Number(kootas.reduce((a, b) => a + b.points, 0).toFixed(1));
  let badge = 'Cosmic Power Couple';
  let verdictTitle = 'Elite Compatibility';
  let verdictSummary = 'Rare harmony across mental wavelength, lifestyle rhythm, and vitality.';
  if (totalPoints < 18) {
    badge = 'Wildcard Pair';
    verdictTitle = 'Below 18 — Check Full Charts';
    verdictSummary = 'Moon Kootas score low, so look deeper at 7th house rulers, Venus/Jupiter strength, and shared life values.';
  } else if (totalPoints < 24) {
    badge = 'Solid Teammates';
    verdictTitle = 'Good & Workable Match';
    verdictSummary = 'Clears the classic 18-point bar. Honest communication turns this into a reliable partnership.';
  } else if (totalPoints < 31) {
    badge = 'Magnetic Match';
    verdictTitle = 'Very Strong Compatibility';
    verdictSummary = 'High alignment across friendship, temperament, and emotional flow.';
  }

  return { groom, bride, totalPoints, maxPoints: 36, badge, verdictTitle, verdictSummary, kootas };
}
