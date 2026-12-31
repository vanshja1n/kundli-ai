import {
  RASHIS,
  getDashaAtDate,
  type KundliResult,
  type PlanetKey,
  type PlanetPosition,
} from './vedicEngine';
import type { ChartType } from './chartSvg';

export type LangMode = 'en' | 'hi';
export type PanditTopic = 'overview' | 'career' | 'relationships' | 'dasha' | 'remedies';
export type PanditIntent =
  | 'overview'
  | 'career'
  | 'business_vs_job'
  | 'wealth'
  | 'relationships'
  | 'foreign'
  | 'education'
  | 'property'
  | 'health'
  | 'dasha'
  | 'remedies'
  | 'navamsa'
  | 'planet'
  | 'house';

export interface PanditContext {
  lastIntent: PanditIntent;
  lastPlanet?: PlanetKey;
  lastHouse?: number;
  lastYear?: number;
}

export interface PanditResponse {
  intent: PanditIntent;
  heading: string;
  answer: string;
  bullets: string[];
  badges: string[];
  followUps: string[];
  nextContext: PanditContext;
  focusHouse?: number;
  focusChart?: ChartType;
}

export interface HouseInsight {
  house: number;
  title: string;
  signName: string;
  lord: PlanetKey;
  planetsHere: PlanetPosition[];
  reading: string;
}

export interface PlainEnglishCard {
  tag: string;
  title: string;
  plainSummary: string;
  keyTakeaway: string;
}

export interface PlainEnglishGuide {
  headline: string;
  intro: string;
  cards: PlainEnglishCard[];
  glossaryChips: Array<{ term: string; meaning: string }>;
}

const HOUSE_THEMES: Record<number, { en: string; hi: string; d9En: string; d9Hi: string }> = {
  1: {
    en: 'identity, aura, vitality & first impressions',
    hi: 'vyaktitva, aura, sehat aur life direction',
    d9En: 'soul nature, inner maturity & how your Lagna strengthens after age 30',
    d9Hi: 'aapka asli svabhav, maturity aur 30 ke baad life direction',
  },
  2: {
    en: 'bank balance, family roots & speaking power',
    hi: 'dhan sanchay, parivar aur vaani',
    d9En: 'stored dharma wealth, family values & partner-side resources',
    d9Hi: 'dhan-samriddhi, parivar ke sanskar aur sanchit poonji',
  },
  3: {
    en: 'boldness, side-hustles, skills & siblings',
    hi: 'himmat, naye skills aur khud ki mehnat',
    d9En: 'creative willpower, refined craft & personal courage',
    d9Hi: 'hunar, likhai-padhai aur bhitar ki himmat',
  },
  4: {
    en: 'home base, mother, inner peace & real estate',
    hi: 'ghar, sukoon, mata aur property',
    d9En: 'deep emotional contentment, domestic harmony & heart peace',
    d9Hi: 'dil ka sukoon, ghar ki shanti aur emotional comfort',
  },
  5: {
    en: 'creativity, intelligence, romance & kids',
    hi: 'buddhi, creativity, prem aur santan',
    d9En: 'purva-punya (past-life merit), romance chemistry & higher discernment',
    d9Hi: 'purva-punya, prem mein gehrai aur sahi faisle ki buddhi',
  },
  6: {
    en: 'daily grind, fitness, service & beating rivals',
    hi: 'routine, health aur competition par jeet',
    d9En: 'resilience in hard phases, service karma & handling friction calmly',
    d9Hi: 'mushkilon se ladne ki shakti aur daily discipline',
  },
  7: {
    en: 'marriage, life partner & business deals',
    hi: 'vivah, life partner aur big partnerships',
    d9En: 'actual spouse temperament, marriage longevity & deeper union',
    d9Hi: 'jeevansathi ka asli nature, shaadi ki mithaas aur partnership depth',
  },
  8: {
    en: 'plot twists, research & shared wealth',
    hi: 'gehre badlav, research aur gupt gyan',
    d9En: 'joint finances after marriage, spiritual depth & inner transformation',
    d9Hi: 'shaadi ke baad shared wealth, research aur inner transformation',
  },
  9: {
    en: 'luck (Bhagya), mentors, travel & big philosophy',
    hi: 'bhagya, guru, higher studies aur travel',
    d9En: 'core dharma, divine grace, mentors & long-term fortune',
    d9Hi: 'bhagya ka saath, guru kripa aur dharma ka rasta',
  },
  10: {
    en: 'career peak, fame, karma & authority',
    hi: 'career, status, naam aur karma',
    d9En: 'fruit of karma — whether public success feels fulfilling inside',
    d9Hi: 'karm ka asli fal aur career mein long-term satisfaction',
  },
  11: {
    en: 'big gains, tribe, network & dream fulfillment',
    hi: 'aamdani, network aur bade sapne',
    d9En: 'fulfilled desires, supportive allies & compounding abundance',
    d9Hi: 'icchaon ki poorti, ache dost aur lagatar laabh',
  },
  12: {
    en: 'foreign lands, sleep, spirituality & letting go',
    hi: 'videsh yog, adhyatma, neend aur kharch',
    d9En: 'spiritual liberation, bed pleasures, rest & foreign/distant chapters',
    d9Hi: 'moksha, videsh yog, gehri neend aur aatmik shanti',
  },
};

const LAGNA_VIBES: Record<number, { title: string; en: string; hi: string; luckyDay: string; luckyColor: string }> = {
  0: { title: 'The Trailblazer', en: 'Direct, fearless, and allergic to slow lanes — you figure things out fastest while already in motion.', hi: 'Aap bold aur fast-mover hain — zyada wait karne ke bajay seedha action lekar jeet nikaalte hain.', luckyDay: 'Tuesday', luckyColor: 'Saffron & Coral' },
  1: { title: 'The Unstoppable Builder', en: 'Calm on the outside, tank-level persistence inside — once you lock onto a goal, nobody outlasts you.', hi: 'Bahar se shaant, andar se pakke irade — ek baar thaan lein toh sabse strong result banate hain.', luckyDay: 'Friday', luckyColor: 'Emerald & Cream' },
  2: { title: 'The Quick-Wit Connector', en: 'Curious, sharp, and endlessly adaptable — you turn conversations, ideas, and curiosity into unfair advantages.', hi: 'Tez dimaag aur smart baatcheet aapki superpower hai — naye ideas ko turant opportunity banate hain.', luckyDay: 'Wednesday', luckyColor: 'Mint & Marigold' },
  3: { title: 'The Intuitive Protector', en: 'Your gut instinct reads rooms before anyone speaks — deep loyalty and emotional clarity fuel your biggest wins.', hi: 'Aapka sixth sense kamaal ka hai — jab man shaant hota hai toh aap sabse sharp decisions lete hain.', luckyDay: 'Monday', luckyColor: 'Pearl & Silver' },
  4: { title: 'The Main Character', en: 'Warm, dignified, and naturally magnetic — you thrive when you own the spotlight instead of shrinking to fit in.', hi: 'Natural leadership aur royal self-respect — jab aap lead lete hain toh log khud saath chalte hain.', luckyDay: 'Sunday', luckyColor: 'Solar Gold & Orange' },
  5: { title: 'The Precision Architect', en: 'Detail-obsessed problem solver — you quietly spot the exact flaw everyone missed and fix it cleanly.', hi: 'Detail aur logic mein champion — jahan doosre confuse hote hain, wahan aap clean rasta nikaalte hain.', luckyDay: 'Wednesday', luckyColor: 'Sage & Ivory' },
  6: { title: 'The Aesthetic Diplomat', en: 'Tastemaker and master negotiator — beauty, fairness, and win-win partnerships unlock your biggest doors.', hi: 'Style, balance aur negotiation aapki pehchan hai — sahi partnerships se aapki growth double hoti hai.', luckyDay: 'Friday', luckyColor: 'Sky Blue & White' },
  7: { title: 'The Phoenix Strategist', en: 'Deep, intense, and unbreakable — every plot twist only upgrades your radar and personal power.', hi: 'Gehri soch aur strong comeback energy — har mushkil ke baad aur zyada mazboot hokar nikalte hain.', luckyDay: 'Tuesday', luckyColor: 'Deep Crimson & Rust' },
  8: { title: 'The Big-Picture Seeker', en: 'Optimistic, blunt, and freedom-hungry — big ideas, mentors, and bold horizons keep your fire alive.', hi: 'Bada vision aur azaad soch — seekhna, ghoomna aur bade goals aapke bhagya ko jaldi jagate hain.', luckyDay: 'Thursday', luckyColor: 'Turmeric & Gold' },
  9: { title: 'The Long-Game Mogul', en: 'Structured, realistic, and built to compound — your authority, wealth, and calm only get stronger with time.', hi: 'Discipline aur long-term game ke player — umar ke saath aapki value aur success tezi se badhti hai.', luckyDay: 'Saturday', luckyColor: 'Midnight Blue & Slate' },
  10: { title: 'The Future Rebel', en: 'Original, systems-minded, and proudly unconventional — you prefer inventing the next wave over copying the last one.', hi: 'Alag soch aur modern approach — purani bheed mein chalne ke bajay apna naya trend banate hain.', luckyDay: 'Saturday', luckyColor: 'Electric Teal & Indigo' },
  11: { title: 'The Dream Weaver', en: 'Imaginative, empathetic, and spiritually wired — creativity and intuition take you places pure spreadsheets never could.', hi: 'Creative imagination aur dil ki samajh — aapka intuition aapko sahi samay par sahi jagah le jaata hai.', luckyDay: 'Thursday', luckyColor: 'Saffron & Seafoam' },
};

const PLANET_FLAVOR: Record<PlanetKey, { en: string; hi: string }> = {
  Sun: { en: 'adds spotlight energy, authority, and self-belief', hi: 'confidence, leadership aur limelight laata hai' },
  Moon: { en: 'adds intuition, emotional depth, and creative flow', hi: 'intuition, emotional touch aur creative flow deta hai' },
  Mars: { en: 'injects bold drive, speed, and fearless execution', hi: 'himmat, tez speed aur bold action deta hai' },
  Mercury: { en: 'sharpens wit, deals, writing, and tech agility', hi: 'tez buddhi, communication aur business sense deta hai' },
  Jupiter: { en: 'expands wisdom, luck, mentorship, and protection', hi: 'gyan, vistar, luck aur protective blessing deta hai' },
  Venus: { en: 'brings charm, taste, luxury, and relational warmth', hi: 'charm, creativity, comfort aur rishton mein mithaas laata hai' },
  Saturn: { en: 'builds unshakable structure and compounding rewards', hi: 'pakka discipline aur lambi, tikau safalta deta hai' },
  Rahu: { en: 'supercharges ambition, viral reach, and unconventional jumps', hi: 'badi ambition, digital/videsh jump aur out-of-the-box growth laata hai' },
  Ketu: { en: 'gives razor intuition and freedom from shallow distractions', hi: 'gahri clarity aur bekaar shor se azaadi deta hai' },
};

const DASHA_THEME: Record<PlanetKey, { en: string; hi: string }> = {
  Sun: { en: '6-year spotlight chapter: step into ownership, claim visibility, and lead from the front.', hi: '6 saal ka spotlight phase: apni pehchan aur leadership claim karne ka time hai.' },
  Moon: { en: '10-year flow chapter: trust intuition, build emotional peace, and grow public connection.', hi: '10 saal ka emotional & creative flow phase: ghar, sukoon aur logon se judav badhega.' },
  Mars: { en: '7-year sprint chapter: launch bold moves, level up fitness, and build tangible assets.', hi: '7 saal ka high-energy sprint: bold projects, fitness aur property/assets ke liye best.' },
  Mercury: { en: '17-year builder chapter: monetize skills, communication, code, writing, and smart networks.', hi: '17 saal ka smart-growth daur: skills, tech, business aur networking se bada leap.' },
  Jupiter: { en: '16-year expansion chapter: mentors, higher wisdom, financial breadth, and meaningful growth.', hi: '16 saal ka golden expansion daur: gyan, sahi mentors, parivar aur dhan-vriddhi.' },
  Venus: { en: '20-year glow-up chapter: relationships, creative craft, comfort, and lifestyle upgrades.', hi: '20 saal ka glow-up daur: rishte, creativity, luxury aur life quality mein upgrade.' },
  Saturn: { en: '19-year legacy chapter: slower starts, zero shortcuts, massive long-term authority.', hi: '19 saal ka empire-building daur: shuruat dheemi par result sabse pakka aur bada.' },
  Rahu: { en: '18-year rocket chapter: rapid reinvention, digital/foreign breakthroughs, and breaking ceilings.', hi: '18 saal ka rocket phase: tez badlav, digital/videsh growth aur purani limits todna.' },
  Ketu: { en: '7-year clarity chapter: shed dead weight, sharpen instinct, and align with deeper purpose.', hi: '7 saal ka deep reset: faltu bojh hatakar asli lakshya aur inner clarity paana.' },
};

const PLANET_ALIASES: Array<{ key: PlanetKey; pattern: RegExp }> = [
  { key: 'Sun', pattern: /\b(sun|surya|ravi)\b/i },
  { key: 'Moon', pattern: /\b(moon|chandra|chander|soma)\b/i },
  { key: 'Mars', pattern: /\b(mars|mangal|kuja)\b/i },
  { key: 'Mercury', pattern: /\b(mercury|budh|budha)\b/i },
  { key: 'Jupiter', pattern: /\b(jupiter|guru|brihaspati)\b/i },
  { key: 'Venus', pattern: /\b(venus|shukra)\b/i },
  { key: 'Saturn', pattern: /\b(saturn|shani|shani dev)\b/i },
  { key: 'Rahu', pattern: /\b(rahu)\b/i },
  { key: 'Ketu', pattern: /\b(ketu)\b/i },
];

export function getArchetype(kundli: KundliResult) {
  return LAGNA_VIBES[kundli.ascendantRashi.index];
}

export function getHouseInsight(
  kundli: KundliResult,
  house: number,
  lang: LangMode,
  chartType: ChartType = 'd1'
): HouseInsight {
  const baseIdx =
    chartType === 'd9' ? kundli.navamsaAscendantRashi.index : kundli.ascendantRashi.index;
  const sign = RASHIS[(baseIdx + house - 1) % 12];
  const planetsHere = kundli.planets.filter((p) =>
    chartType === 'd9' ? p.navamsaHouse === house : p.house === house
  );
  const lordPlanet = kundli.planets.find((p) => p.key === sign.lord)!;

  if (chartType === 'd9') {
    const theme = lang === 'en' ? HOUSE_THEMES[house].d9En : HOUSE_THEMES[house].d9Hi;
    const lordHouse = lordPlanet.navamsaHouse;
    const lordSign = lordPlanet.navamsaRashi;
    let reading = '';

    if (lang === 'en') {
      reading = `Navamsa (D-9) House ${house} falls in ${sign.name} (${sign.vedicName}), governing ${theme}. Its D-9 ruler ${sign.lord} sits in D-9 House ${lordHouse} (${lordSign.name}, ${lordPlanet.navamsaDignity}).`;
      reading +=
        planetsHere.length > 0
          ? ` D-9 planets here: ${planetsHere
              .map(
                (p) =>
                  `${p.name} (${p.navamsaDignity}${p.isVargottama ? ', Vargottama ✦' : ''})`
              )
              .join('; ')}.`
          : ` Empty in D-9 — so ${sign.lord}'s Navamsa strength governs how deeply this area matures.`;
    } else {
      reading = `Navamsa (D-9) House ${house} aapki ${sign.name} (${sign.vedicName}) rashi mein hai — yeh "${theme}" dikhata hai. Iske D-9 lord ${sign.lord} D-9 House ${lordHouse} (${lordSign.vedicName}) mein baithe hain.`;
      reading +=
        planetsHere.length > 0
          ? ` Yahan D-9 grah: ${planetsHere
              .map((p) => `${p.name} (${p.navamsaDignity}${p.isVargottama ? ', Vargottama ✦' : ''})`)
              .join('; ')}.`
          : ` D-9 mein yeh ghar khali hai, isliye ${sign.lord} ki Navamsa sthiti iska result decide karti hai.`;
    }

    return {
      house,
      title: `D-9 House ${house} • ${sign.name} (${sign.vedicName})`,
      signName: sign.name,
      lord: sign.lord,
      planetsHere,
      reading,
    };
  }

  const theme = HOUSE_THEMES[house][lang];
  let reading = '';
  if (lang === 'en') {
    reading = `House ${house} sits in ${sign.name} (${sign.vedicName}), ruling ${theme}. Its ruler ${sign.lord} lives in House ${lordPlanet.house} (${lordPlanet.rashi.name}, ${lordPlanet.dignity}), wiring this area straight to ${HOUSE_THEMES[lordPlanet.house].en}.`;
    reading +=
      planetsHere.length > 0
        ? ` Active planets here: ${planetsHere
            .map(
              (p) =>
                `${p.name} (${p.dignity}${p.isVargottama ? ', Vargottama ✦' : ''}) ${PLANET_FLAVOR[p.key].en}`
            )
            .join('; ')}.`
        : ` No planets directly occupy this room — so ${sign.lord}'s timing drives your biggest wins here.`;
  } else {
    reading = `House ${house} aapki ${sign.name} (${sign.vedicName}) rashi mein hai — yeh "${theme}" ka area hai. Iske lord ${sign.lord} House ${lordPlanet.house} (${lordPlanet.rashi.vedicName}) mein baithe hain.`;
    reading +=
      planetsHere.length > 0
        ? ` Yahan maujood grah: ${planetsHere
            .map((p) => `${p.name}${p.isVargottama ? ' (Vargottama ✦)' : ''} ${PLANET_FLAVOR[p.key].hi}`)
            .join('। ')}।`
        : ` Yahan koi planet direct nahi hai, isliye ${sign.lord} ki dasha aur placement is house ka result decide karti hai.`;
  }

  return {
    house,
    title: `House ${house} • ${sign.name} (${sign.vedicName})`,
    signName: sign.name,
    lord: sign.lord,
    planetsHere,
    reading,
  };
}

function fmtMonthYear(d: Date): string {
  return d.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
}

function getSignAndLord(kundli: KundliResult, house: number, chartType: ChartType = 'd1') {
  const baseIdx =
    chartType === 'd9' ? kundli.navamsaAscendantRashi.index : kundli.ascendantRashi.index;
  const sign = RASHIS[(baseIdx + house - 1) % 12];
  const lord = kundli.planets.find((p) => p.key === sign.lord)!;
  const occupants = kundli.planets.filter((p) =>
    chartType === 'd9' ? p.navamsaHouse === house : p.house === house
  );
  return { sign, lord, occupants };
}

function extractTargetYear(q: string): number | undefined {
  const explicit = q.match(/\b(20[2-4]\d)\b/);
  if (explicit) return parseInt(explicit[1], 10);
  const currentYear = new Date().getFullYear();
  if (/\b(next year|agla saal|agle saal|upcoming year)\b/i.test(q)) return currentYear + 1;
  if (/\b(this year|is saal|iss saal|current year)\b/i.test(q)) return currentYear;
  return undefined;
}

function extractHouseNumber(q: string): number | undefined {
  const m1 = q.match(/\b(?:house|ghar|bhava)\s*(\d{1,2})\b/i);
  if (m1) {
    const n = parseInt(m1[1], 10);
    if (n >= 1 && n <= 12) return n;
  }
  const m2 = q.match(/\b(\d{1,2})(?:st|nd|rd|th)\s*(?:house|ghar|bhava)?\b/i);
  if (m2) {
    const n = parseInt(m2[1], 10);
    if (n >= 1 && n <= 12) return n;
  }
  return undefined;
}

function extractPlanet(q: string): PlanetKey | undefined {
  for (const item of PLANET_ALIASES) {
    if (item.pattern.test(q)) return item.key;
  }
  return undefined;
}

function detectIntent(
  query: string,
  context?: PanditContext
): { intent: PanditIntent; planet?: PlanetKey; house?: number; year?: number } {
  const q = query.trim().toLowerCase();
  const year = extractTargetYear(q);
  const house = extractHouseNumber(q);
  const planet = extractPlanet(q);

  if (/\b(navamsa|navamsha|d-?9|vargottama|inner chart|dharma chart)\b/.test(q)) {
    return { intent: 'navamsa', year };
  }
  if (/\b(abroad|foreign|overseas|canada|usa|america|uk|london|europe|germany|australia|dubai|singapore|relocate|move to|moving|settle|visa|pr|immigration|videsh|bahar)\b/.test(q)) {
    return { intent: 'foreign', year };
  }
  if (/\b(business\s+or\s+job|job\s+or\s+business|startup\s+or\s+job|entrepreneur|freelance|self[- ]?employed)\b/.test(q)) {
    return { intent: 'business_vs_job', year };
  }
  if (/\b(remedy|remedies|upay|mantra|gem|gemstone|stone|rudraksha|puja|fix|lucky|color|colour)\b/.test(q)) {
    return { intent: 'remedies', planet: planet || context?.lastPlanet, year };
  }
  if (/\b(love|marriage|married|marry|partner|wife|husband|spouse|shaadi|vivah|pyar|relationship|breakup|crush|manglik|soulmate|match)\b/.test(q)) {
    return { intent: 'relationships', year };
  }
  if (/\b(rich|wealth|money|finance|investment|invest|stock|crypto|salary|income|savings|paisa|dhan|lakshmi|earn)\b/.test(q)) {
    return { intent: 'wealth', year };
  }
  if (/\b(job|career|promotion|switch|work|office|boss|company|startup|business|kaam|naukri|vyapar|fame|status)\b/.test(q)) {
    return { intent: 'career', year };
  }
  if (/\b(study|studies|exam|college|degree|masters|phd|upsc|neet|jee|coding|tech|padhai|education|learn)\b/.test(q)) {
    return { intent: 'education', year };
  }
  if (/\b(property|real estate|buy a house|home|flat|car|vehicle|makan|zameen|gadi)\b/.test(q)) {
    return { intent: 'property', year };
  }
  if (/\b(health|sick|stress|anxiety|sleep|energy|fitness|mental|mind|bimari|sehat|neend|tired)\b/.test(q)) {
    return { intent: 'health', year };
  }
  if (house) {
    return { intent: 'house', house, year };
  }
  if (planet && !/\b(dasha|mahadasha|antardasha|sade sati)\b/.test(q)) {
    return { intent: 'planet', planet, year };
  }
  if (/\b(dasha|mahadasha|antardasha|sade sati|timing|period|kab|samay|when|future)\b/.test(q) || year) {
    if (year && context?.lastIntent && context.lastIntent !== 'overview' && /\b(what about|how about|and in|for|then|kya hoga|kaisa rahega)\b/.test(q)) {
      return { intent: context.lastIntent, planet: context.lastPlanet, house: context.lastHouse, year };
    }
    return { intent: 'dasha', planet, year };
  }
  if (/\b(this|that|it|more|explain|detail|aur batao|elaborate)\b/.test(q) && context?.lastIntent) {
    return {
      intent: context.lastIntent,
      planet: planet || context.lastPlanet,
      house: house || context.lastHouse,
      year: year || context.lastYear,
    };
  }
  return { intent: 'overview', year };
}

export function askInteractivePandit(
  kundli: KundliResult,
  question: string,
  lang: LangMode,
  context?: PanditContext
): PanditResponse {
  const { intent, planet, house, year } = detectIntent(question, context);
  const byKey = Object.fromEntries(kundli.planets.map((p) => [p.key, p])) as Record<PlanetKey, PlanetPosition>;
  const lagna = LAGNA_VIBES[kundli.ascendantRashi.index];
  const targetDate = year ? new Date(Date.UTC(year, 5, 15)) : new Date();
  const dashaWindow = getDashaAtDate(kundli, targetDate);
  const maha = dashaWindow.mahadasha;
  const antar = dashaWindow.antardasha;
  const timeLabel = year ? `${year}` : lang === 'en' ? 'Right Now' : 'Abhi';
  const dashaBadge = `${timeLabel}: ${maha.lord}${antar ? ` / ${antar.antardashaLord}` : ''}`;

  const nextContext: PanditContext = {
    lastIntent: intent,
    lastPlanet: planet,
    lastHouse: house,
    lastYear: year,
  };

  if (intent === 'foreign') {
    const h9 = getSignAndLord(kundli, 9);
    const h12 = getSignAndLord(kundli, 12);
    const h4 = getSignAndLord(kundli, 4);
    const rahu = byKey.Rahu;
    const d9h12 = getSignAndLord(kundli, 12, 'd9');
    const foreignScoreParts: string[] = [];
    if ([9, 12].includes(h4.lord.house)) foreignScoreParts.push(lang === 'en' ? `4th lord ${h4.lord.key} moves to H${h4.lord.house} (away from birthplace)` : `4th lord ${h4.lord.key} House ${h4.lord.house} mein hai (ghar se door shift yog)`);
    if ([9, 12].includes(byKey[kundli.ascendantRashi.lord].house)) foreignScoreParts.push(lang === 'en' ? `Lagna lord sits in H${byKey[kundli.ascendantRashi.lord].house}` : `Lagna lord khud H${byKey[kundli.ascendantRashi.lord].house} mein hai`);
    if ([1, 4, 9, 12].includes(rahu.house)) foreignScoreParts.push(lang === 'en' ? `Rahu in H${rahu.house} fuels cross-border ambition` : `Rahu H${rahu.house} mein videsh ambition badhata hai`);
    if (h12.occupants.length > 0) foreignScoreParts.push(lang === 'en' ? `${h12.occupants.map((p) => p.key).join(' & ')} sit directly in H12` : `H12 mein ${h12.occupants.map((p) => p.key).join(' aur ')} baithe hain`);
    const activeTriggersForeign =
      [9, 12].includes(byKey[maha.lord].house) ||
      (antar ? [9, 12].includes(byKey[antar.antardashaLord].house) : false) ||
      maha.lord === 'Rahu' ||
      antar?.antardashaLord === 'Rahu';

    return {
      intent,
      focusHouse: 12,
      focusChart: 'd1',
      nextContext,
      badges: ['H9 & H12 Analysis', dashaBadge, `D-9 H12: ${d9h12.sign.name}`],
      heading:
        lang === 'en'
          ? `Foreign Move & Abroad Outlook (${timeLabel})`
          : `Videsh Yog & Relocation Reading (${timeLabel})`,
      answer:
        lang === 'en'
          ? `For moving abroad, Jyotish checks your 12th House (foreign settlement: ${h12.sign.name}, lord ${h12.lord.key} in H${h12.lord.house}), 9th House (long travel: ${h9.sign.name}, lord ${h9.lord.key} in H${h9.lord.house}), and 4th House (leaving homeland). In ${timeLabel}, you run ${maha.lord} Mahadasha${antar ? ` / ${antar.antardashaLord} Antardasha` : ''} — ${activeTriggersForeign ? 'which directly activates foreign-travel / Rahu links!' : `activating Houses ${byKey[maha.lord].house}${antar ? ` & ${byKey[antar.antardashaLord].house}` : ''}, so moves work best when tied to work/study.`}`
          : `Videsh jaane ya settle hone ke liye 12th House (${h12.sign.vedicName}, lord ${h12.lord.key} H${h12.lord.house} mein), 9th House (lambi yatra, lord ${h9.lord.key} H${h9.lord.house} mein) aur 4th House dekha jata hai. ${timeLabel} mein ${maha.lord}${antar ? ` / ${antar.antardashaLord}` : ''} Dasha chal rahi hai — ${activeTriggersForeign ? 'jo seedha videsh yog trigger kar rahi hai!' : 'isliye career ya study purpose se move karna zyada smooth rahega.'}`,
      bullets: [
        foreignScoreParts.length > 0
          ? foreignScoreParts.join(' • ')
          : lang === 'en'
          ? `Subtle abroad pull: ${h12.lord.key} in H${h12.lord.house} links foreign lands with ${HOUSE_THEMES[h12.lord.house].en}.`
          : `Videsh link: 12th lord ${h12.lord.key} H${h12.lord.house} mein hai — kaam ya padhai ke zariye bahar jaane ka yog banta hai.`,
        lang === 'en'
          ? `Timing (${timeLabel}): ${maha.lord} (${fmtMonthYear(maha.start)}–${fmtMonthYear(maha.end)})${antar ? ` → ${antar.antardashaLord} (${fmtMonthYear(antar.start)}–${fmtMonthYear(antar.end)})` : ''}.`
          : `Timing (${timeLabel}): ${maha.lord} (${fmtMonthYear(maha.start)}–${fmtMonthYear(maha.end)})${antar ? ` → ${antar.antardashaLord} (${fmtMonthYear(antar.start)}–${fmtMonthYear(antar.end)})` : ''}.`,
        lang === 'en'
          ? `Navamsa (D-9) Check: D-9 12th House is ${d9h12.sign.name} (lord ${d9h12.lord.key} in D-9 H${d9h12.lord.navamsaHouse}), showing how settled you feel far from home.`
          : `Navamsa (D-9) Check: D-9 ka 12th House ${d9h12.sign.vedicName} mein hai (lord ${d9h12.lord.key} D-9 H${d9h12.lord.navamsaHouse} mein) — bahar rehkar sukoon ka level batata hai.`,
      ],
      followUps:
        lang === 'en'
          ? ['How will my career be in 2027?', 'Check my 12th House in detail', 'What about my 2028 Dasha?']
          : ['2027 mein career kaisa rahega?', '12th House detail mein batao', '2028 ki Dasha kaisi hai?'],
    };
  }

  if (intent === 'business_vs_job') {
    const h6 = getSignAndLord(kundli, 6);
    const h7 = getSignAndLord(kundli, 7);
    const h10 = getSignAndLord(kundli, 10);
    const h11 = getSignAndLord(kundli, 11);
    const merc = byKey.Mercury;
    const sat = byKey.Saturn;
    const bizEdge =
      [1, 7, 10, 11].includes(merc.house) ||
      h7.occupants.length > 0 ||
      [1, 10, 11].includes(byKey.Rahu.house);

    return {
      intent,
      focusHouse: bizEdge ? 7 : 6,
      focusChart: 'd1',
      nextContext,
      badges: ['H6 vs H7/H10', `Mercury H${merc.house}`, dashaBadge],
      heading: lang === 'en' ? 'Job vs. Business Verdict' : 'Naukri vs. Business — Chart Verdict',
      answer:
        lang === 'en'
          ? `Your 6th House (${h6.sign.name}, lord ${h6.lord.key} in H${h6.lord.house}) measures structured job growth, while your 7th/10th/11th axis + Mercury (${merc.dignity} in H${merc.house}) measures independent business & deal-making. ${bizEdge ? 'You carry strong entrepreneurial wiring — building your own venture or equity-backed leadership fits you deeply.' : 'Structured roles or high-trust corporate/consulting tracks give you faster compounding early on before branching out.'}`
          : `Naukri ke liye 6th House (${h6.sign.vedicName}, lord ${h6.lord.key} H${h6.lord.house}) aur business ke liye 7th/10th/11th + Mercury (${merc.dignity}, H${merc.house}) dekha jata hai. ${bizEdge ? 'Aapke chart mein khud ka kaam / startup / consulting ki strong energy hai.' : 'Shuruat mein structured job ya specialist role mein stability banakar side-venture start karna sabse smart rahega.'}`,
      bullets: [
        lang === 'en'
          ? `10th Karma House: ${h10.sign.name} (lord ${h10.lord.key} in H${h10.lord.house}; D-9 position: H${h10.lord.navamsaHouse}).`
          : `10th Karma House: ${h10.sign.vedicName} (lord ${h10.lord.key} H${h10.lord.house} mein; D-9 mein H${h10.lord.navamsaHouse}).`,
        lang === 'en'
          ? `Gains (H11) & Discipline (Saturn): 11th lord ${h11.lord.key} in H${h11.lord.house}; Saturn in H${sat.house} (${sat.dignity}).`
          : `Laabh (H11) & Shani: 11th lord ${h11.lord.key} H${h11.lord.house} mein; Saturn H${sat.house} (${sat.dignity}) mein hai.`,
        lang === 'en'
          ? `${timeLabel} Dasha (${maha.lord}${antar ? `/${antar.antardashaLord}` : ''}) favors ${PLANET_FLAVOR[maha.lord].en}.`
          : `${timeLabel} ki ${maha.lord}${antar ? `/${antar.antardashaLord}` : ''} Dasha mein ${PLANET_FLAVOR[maha.lord].hi}.`,
      ],
      followUps:
        lang === 'en'
          ? ['How is my wealth & 11th house?', 'Tell me about my Saturn', 'Check my Navamsa D-9 strength']
          : ['Mera paisa aur 11th house kaisa hai?', 'Saturn ke baare mein batao', 'Navamsa D-9 strength check karo'],
    };
  }

  if (intent === 'career') {
    const h10 = getSignAndLord(kundli, 10);
    const d9h10 = getSignAndLord(kundli, 10, 'd9');
    return {
      intent,
      focusHouse: 10,
      focusChart: 'd1',
      nextContext,
      badges: ['H10 Karma', `D-9 H10: ${d9h10.sign.name}`, dashaBadge],
      heading:
        lang === 'en'
          ? `Career, Status & Momentum (${timeLabel})`
          : `Career, Status aur Growth (${timeLabel})`,
      answer:
        lang === 'en'
          ? `Your 10th House sits in ${h10.sign.name}, ruled by ${h10.lord.key} in House ${h10.lord.house} (${h10.lord.rashi.name}, ${h10.lord.dignity}). That links your professional rise directly to ${HOUSE_THEMES[h10.lord.house].en}. In ${timeLabel}, ${maha.lord}${antar ? ` / ${antar.antardashaLord}` : ''} Dasha steers your momentum.`
          : `Aapka 10th House ${h10.sign.vedicName} mein hai aur iske lord ${h10.lord.key} House ${h10.lord.house} (${h10.lord.rashi.vedicName}) mein baithe hain — career growth "${HOUSE_THEMES[h10.lord.house].hi}" se judi hai. ${timeLabel} mein ${maha.lord}${antar ? ` / ${antar.antardashaLord}` : ''} Dasha active hai.`,
      bullets: [
        h10.occupants.length > 0
          ? lang === 'en'
            ? `10th House planets: ${h10.occupants.map((p) => `${p.name} (${p.dignity})`).join(', ')} — high visibility in your profession.`
            : `10th House mein grah: ${h10.occupants.map((p) => p.name).join(', ')} — kaam mein strong recognition dete hain.`
          : lang === 'en'
          ? `Open 10th House: ${h10.lord.key} in H${h10.lord.house} sets your promotion & breakthrough rhythm.`
          : `10th House khali hai, isliye ${h10.lord.key} ki sthiti aur dasha career jumps laati hai.`,
        lang === 'en'
          ? `Navamsa (D-9) 10th House: ${d9h10.sign.name} (lord ${d9h10.lord.key} in D-9 H${d9h10.lord.navamsaHouse}, ${d9h10.lord.navamsaDignity}) — shows inner career fulfillment.`
          : `Navamsa (D-9) 10th House: ${d9h10.sign.vedicName} (lord ${d9h10.lord.key} D-9 H${d9h10.lord.navamsaHouse} mein) — long-term career satisfaction dikhata hai.`,
        lang === 'en'
          ? `Active ${maha.lord} Mahadasha (${fmtMonthYear(maha.start)}–${fmtMonthYear(maha.end)}) rewards leaning into ${PLANET_FLAVOR[maha.lord].en}.`
          : `${maha.lord} Mahadasha (${fmtMonthYear(maha.start)}–${fmtMonthYear(maha.end)}) mein ${PLANET_FLAVOR[maha.lord].hi}.`,
      ],
      followUps:
        lang === 'en'
          ? ['Should I do a job or business?', 'Can I move abroad for work?', 'How is my wealth in 2027?']
          : ['Job karun ya business?', 'Kya job ke liye videsh ja sakta hoon?', '2027 mein paisa kaisa rahega?'],
    };
  }

  if (intent === 'wealth') {
    const h2 = getSignAndLord(kundli, 2);
    const h11 = getSignAndLord(kundli, 11);
    const jup = byKey.Jupiter;
    const ven = byKey.Venus;
    return {
      intent,
      focusHouse: 11,
      focusChart: 'd1',
      nextContext,
      badges: ['H2 & H11 Dhana', `Jupiter H${jup.house}`, dashaBadge],
      heading: lang === 'en' ? `Wealth, Savings & Gains (${timeLabel})` : `Dhan, Savings aur Laabh (${timeLabel})`,
      answer:
        lang === 'en'
          ? `Cashflow & big gains come from your 11th House (${h11.sign.name}, lord ${h11.lord.key} in H${h11.lord.house}), while saved wealth sits in your 2nd House (${h2.sign.name}, lord ${h2.lord.key} in H${h2.lord.house}). Jupiter (${jup.dignity} in H${jup.house}, D-9 H${jup.navamsaHouse}) acts as your wealth multiplier.`
          : `Income & big gains 11th House (${h11.sign.vedicName}, lord ${h11.lord.key} H${h11.lord.house}) aur bank balance 2nd House (${h2.sign.vedicName}, lord ${h2.lord.key} H${h2.lord.house}) se aata hai. Jupiter (${jup.dignity}, H${jup.house}) aapke dhan ka main booster hai.`,
      bullets: [
        lang === 'en'
          ? `Wealth Planets: Jupiter in H${jup.house} (${jup.rashi.name}) & Venus in H${ven.house} (${ven.rashi.name}).`
          : `Dhan Grah: Jupiter H${jup.house} (${jup.rashi.vedicName}) aur Venus H${ven.house} (${ven.rashi.vedicName}) mein hain.`,
        lang === 'en'
          ? `${timeLabel} Dasha: ${maha.lord}${antar ? ` / ${antar.antardashaLord}` : ''} lights up H${byKey[maha.lord].house}${antar ? ` & H${byKey[antar.antardashaLord].house}` : ''}.`
          : `${timeLabel} Dasha: ${maha.lord}${antar ? ` / ${antar.antardashaLord}` : ''} aapke H${byKey[maha.lord].house}${antar ? ` aur H${byKey[antar.antardashaLord].house}` : ''} ko active karti hai.`,
        lang === 'en'
          ? `Best Money Strategy: Channel earnings through ${HOUSE_THEMES[h11.lord.house].en} and avoid impulsive risk during Rahu/Ketu spikes.`
          : `Money Rule: "${HOUSE_THEMES[h11.lord.house].hi}" se aamdani badhti hai — steady compounding par focus rakhein.`,
      ],
      followUps:
        lang === 'en'
          ? ['Should I buy property soon?', 'How does 2027 look financially?', 'Give me practical upay for wealth']
          : ['Kya property kharidne ka yog hai?', '2027 mein finance kaisa rahega?', 'Dhan ke liye simple upay batao'],
    };
  }

  if (intent === 'relationships') {
    const h7 = getSignAndLord(kundli, 7);
    const d9h7 = getSignAndLord(kundli, 7, 'd9');
    const ven = byKey.Venus;
    const jup = byKey.Jupiter;
    return {
      intent,
      focusHouse: 7,
      focusChart: 'd9',
      nextContext,
      badges: ['H7 D-1 & D-9', `Manglik: ${kundli.doshas.manglik.severity}`, dashaBadge],
      heading:
        lang === 'en'
          ? `Love, Marriage & Navamsa (D-9) Chemistry (${timeLabel})`
          : `Prem, Shaadi aur Navamsa (D-9) Chemistry (${timeLabel})`,
      answer:
        lang === 'en'
          ? `In D-1, your 7th House is ${h7.sign.name} (lord ${h7.lord.key} in H${h7.lord.house}). Crucially, in the marriage-specific Navamsa (D-9) chart, your 7th House shifts to ${d9h7.sign.name} (lord ${d9h7.lord.key} in D-9 H${d9h7.lord.navamsaHouse}, ${d9h7.lord.navamsaDignity}) — showing deep partnership potential.`
          : `D-1 mein aapka 7th House ${h7.sign.vedicName} hai (lord ${h7.lord.key} H${h7.lord.house} mein). Shaadi ke asli chart Navamsa (D-9) mein 7th House ${d9h7.sign.vedicName} hai aur iske lord ${d9h7.lord.key} D-9 H${d9h7.lord.navamsaHouse} (${d9h7.lord.navamsaDignity}) mein baithe hain.`,
      bullets: [
        d9h7.occupants.length > 0
          ? lang === 'en'
            ? `D-9 7th House planets: ${d9h7.occupants.map((p) => `${p.name} (${p.navamsaDignity})`).join(', ')} — strong karmic bond with your partner.`
            : `D-9 7th House mein grah: ${d9h7.occupants.map((p) => p.name).join(', ')} — jeevansathi ke saath deep connection dete hain.`
          : lang === 'en'
          ? `Venus (romance) sits in D-1 H${ven.house} / D-9 H${ven.navamsaHouse}; Jupiter sits in D-1 H${jup.house} / D-9 H${jup.navamsaHouse}.`
          : `Venus (pyar) D-1 H${ven.house} / D-9 H${ven.navamsaHouse} mein aur Jupiter D-1 H${jup.house} / D-9 H${jup.navamsaHouse} mein hain.`,
        lang === 'en'
          ? `Manglik Check: ${kundli.doshas.manglik.severity} — ${kundli.doshas.manglik.summary}`
          : `Manglik Status: ${kundli.doshas.manglik.severity} — ${kundli.doshas.manglik.summary}`,
        lang === 'en'
          ? `${timeLabel} Window: ${maha.lord}${antar ? ` / ${antar.antardashaLord}` : ''} Dasha (${fmtMonthYear(maha.start)}–${fmtMonthYear(maha.end)}).`
          : `${timeLabel} Samay: ${maha.lord}${antar ? ` / ${antar.antardashaLord}` : ''} Dasha chal rahi hai.`,
      ],
      followUps:
        lang === 'en'
          ? ['Tell me about my Venus placement', 'When is my next auspicious Dasha?', 'Explain my D-9 Navamsa chart']
          : ['Mere Venus (Shukra) ke baare mein batao', 'Agli achi Dasha kab aayegi?', 'Mera Navamsa D-9 chart samjhao'],
    };
  }

  if (intent === 'education') {
    const h4 = getSignAndLord(kundli, 4);
    const h5 = getSignAndLord(kundli, 5);
    const h9 = getSignAndLord(kundli, 9);
    const merc = byKey.Mercury;
    const jup = byKey.Jupiter;
    return {
      intent,
      focusHouse: 5,
      focusChart: 'd1',
      nextContext,
      badges: ['H4, H5 & H9 Study Axis', `Mercury H${merc.house}`, dashaBadge],
      heading: lang === 'en' ? `Studies, Exams & Skill Mastery (${timeLabel})` : `Padhai, Exams aur Skills (${timeLabel})`,
      answer:
        lang === 'en'
          ? `Academic & competitive success blends House 5 (${h5.sign.name}, intellect, lord ${h5.lord.key} in H${h5.lord.house}) with House 9 (${h9.sign.name}, higher degrees) and Mercury in H${merc.house} (${merc.dignity}).`
          : `Padhai aur exams ke liye 5th House (${h5.sign.vedicName}, buddhi), 9th House (${h9.sign.vedicName}, higher studies) aur Mercury (H${merc.house}, ${merc.dignity}) sabse important hain.`,
      bullets: [
        lang === 'en'
          ? `Analytical Engine: Mercury in H${merc.house} (${merc.nakshatraName}) + Jupiter in H${jup.house} (${jup.dignity}).`
          : `Buddhi & Gyan: Mercury H${merc.house} (${merc.nakshatraName}) aur Jupiter H${jup.house} (${jup.dignity}) mein hai.`,
        lang === 'en'
          ? `Focus Environment (H4): ${h4.sign.name}, lord ${h4.lord.key} in H${h4.lord.house}.`
          : `Padhai ka Mahol (H4): ${h4.sign.vedicName}, lord ${h4.lord.key} H${h4.lord.house} mein hai.`,
        lang === 'en'
          ? `${timeLabel} Dasha (${maha.lord}${antar ? `/${antar.antardashaLord}` : ''}) supports steady, structured prep.`
          : `${timeLabel} mein ${maha.lord}${antar ? `/${antar.antardashaLord}` : ''} Dasha focus aur regular revision se best result degi.`,
      ],
      followUps:
        lang === 'en'
          ? ['Can I study abroad?', 'Tell me about my Mercury', 'How is 2027 for exams?']
          : ['Kya videsh mein padhai ka yog hai?', 'Mere Mercury ke baare mein batao', '2027 exams ke liye kaisa hai?'],
    };
  }

  if (intent === 'property') {
    const h4 = getSignAndLord(kundli, 4);
    const mars = byKey.Mars;
    const ven = byKey.Venus;
    return {
      intent,
      focusHouse: 4,
      focusChart: 'd1',
      nextContext,
      badges: ['H4 Assets & Home', `Mars H${mars.house}`, dashaBadge],
      heading: lang === 'en' ? `Home, Property & Vehicles (${timeLabel})` : `Ghar, Property aur Gaadi Yog (${timeLabel})`,
      answer:
        lang === 'en'
          ? `Real estate & vehicles flow through House 4 (${h4.sign.name}, lord ${h4.lord.key} in H${h4.lord.house}), Mars (land, H${mars.house}, ${mars.dignity}), and Venus (comfort/vehicles, H${ven.house}).`
          : `Property aur vehicle ke liye 4th House (${h4.sign.vedicName}, lord ${h4.lord.key} H${h4.lord.house}), Mars (zameen, H${mars.house}) aur Venus (sukh/gaadi, H${ven.house}) dekhe jaate hain.`,
      bullets: [
        h4.occupants.length > 0
          ? lang === 'en'
            ? `4th House planets: ${h4.occupants.map((p) => `${p.name} (${p.dignity})`).join(', ')} give strong property focus.`
            : `4th House mein ${h4.occupants.map((p) => p.name).join(', ')} baithe hain — ghar/property ka yog mazboot hai.`
          : lang === 'en'
          ? `4th Lord ${h4.lord.key} in H${h4.lord.house} ties property gains to ${HOUSE_THEMES[h4.lord.house].en}.`
          : `4th Lord ${h4.lord.key} H${h4.lord.house} mein hai — property ka laabh "${HOUSE_THEMES[h4.lord.house].hi}" se judta hai.`,
        lang === 'en'
          ? `In ${timeLabel}, ${maha.lord}${antar ? `/${antar.antardashaLord}` : ''} Dasha is active (${fmtMonthYear(maha.start)}–${fmtMonthYear(maha.end)}).`
          : `${timeLabel} mein ${maha.lord}${antar ? `/${antar.antardashaLord}` : ''} Dasha active hai.`,
      ],
      followUps:
        lang === 'en'
          ? ['How is my wealth overall?', 'Check my 4th House in D-9', 'When is Saturn favorable?']
          : ['Overall wealth kaisi hai?', 'D-9 mein 4th House kaisa hai?', 'Shani kab favorable rahega?'],
    };
  }

  if (intent === 'health') {
    const h1 = getSignAndLord(kundli, 1);
    const h6 = getSignAndLord(kundli, 6);
    const moon = byKey.Moon;
    const sun = byKey.Sun;
    return {
      intent,
      focusHouse: 6,
      focusChart: 'd1',
      nextContext,
      badges: ['H1 Vitality & H6 Routine', `Moon H${moon.house}`, `Sade Sati: ${kundli.doshas.sadeSati.active ? 'Active' : 'Clear'}`],
      heading: lang === 'en' ? 'Vitality, Sleep & Mental Calm' : 'Sehat, Neend aur Mental Peace',
      answer:
        lang === 'en'
          ? `Your baseline vitality rests on Lagna lord ${h1.lord.key} (H${h1.lord.house}, ${h1.lord.dignity}), Sun (immunity, H${sun.house}), and Moon (mind/sleep, H${moon.house} in ${moon.rashi.name}). Daily routine stability comes from House 6 (${h6.sign.name}).`
          : `Aapki energy aur mental peace Lagna lord ${h1.lord.key} (H${h1.lord.house}), Sun (H${sun.house}) aur Moon (man/neend, H${moon.house} ${moon.rashi.vedicName}) par depend karti hai.`,
      bullets: [
        lang === 'en'
          ? `Mind & Sleep: Moon in ${moon.nakshatraName} (H${moon.house}) — protect quiet evening wind-down time.`
          : `Man & Neend: Moon ${moon.nakshatraName} (H${moon.house}) mein hai — raat ko screen se door rehna neend sudharega.`,
        lang === 'en'
          ? `Sade Sati Status: ${kundli.doshas.sadeSati.summary}`
          : `Sade Sati Status: ${kundli.doshas.sadeSati.summary}`,
        lang === 'en'
          ? `Simple Vitality Anchor: Consistent hydration & morning sun support your ${sun.rashi.element} Sun.`
          : `Daily Habit: Subah 10 min dhoop aur fixed sleep time aapki vitality ko charge rakhega.`,
      ],
      followUps:
        lang === 'en'
          ? ['Give me calming Vedic upay', 'Tell me about my Moon', 'How is my current Dasha?']
          : ['Man shaant rakhne ke upay batao', 'Mere Moon ke baare mein batao', 'Abhi ki Dasha kaisi hai?'],
    };
  }

  if (intent === 'navamsa') {
    const vargList = kundli.vargottamaPlanets;
    const d9Moon = byKey.Moon.navamsaRashi;
    const d9h7 = getSignAndLord(kundli, 7, 'd9');
    return {
      intent,
      focusHouse: 1,
      focusChart: 'd9',
      nextContext,
      badges: ['Navamsa (D-9)', `D-9 Lagna: ${kundli.navamsaAscendantRashi.name}`, `${vargList.length} Vargottama`],
      heading:
        lang === 'en'
          ? `Navamsa (D-9) Deep Dive • ${kundli.navamsaAscendantRashi.name} Lagna`
          : `Navamsa (D-9) Vishleshan • ${kundli.navamsaAscendantRashi.vedicName} Lagna`,
      answer:
        lang === 'en'
          ? `While D-1 shows the outer tree, Navamsa (D-9) shows the hidden fruit — marriage, dharma, and how strong planets truly are over time. Your D-9 Lagna rises in ${kundli.navamsaAscendantRashi.name} (${kundli.navamsaAscendantRashi.vedicName}), with D-9 Moon in ${d9Moon.name}.`
          : `Jahan D-1 bahari jeevan dikhata hai, wahin Navamsa (D-9) asli phal — shaadi, dharma aur umar ke saath badhti taakat batata hai. Aapka D-9 Lagna ${kundli.navamsaAscendantRashi.vedicName} aur D-9 Moon ${d9Moon.vedicName} mein hai.`,
      bullets: [
        vargList.length > 0
          ? lang === 'en'
            ? `Vargottama Powerhouse (${vargList.join(', ')}): Same sign in D-1 and D-9 — these planets deliver unusually reliable, enduring results.`
            : `Vargottama Grah (${vargList.join(', ')}): D-1 aur D-9 dono mein ek hi rashi — yeh planets life mein sabse pakke aur strong results dete hain.`
          : lang === 'en'
          ? `No Vargottama planets — meaning each planet evolves across signs between D-1 and D-9, bringing growth through change.`
          : `Koi planet Vargottama nahi hai — yaani experience aur samay ke saath aapki skills aur mindset evolve hote hain.`,
        lang === 'en'
          ? `D-9 7th House (Marriage Core): ${d9h7.sign.name}, ruled by ${d9h7.lord.key} in D-9 H${d9h7.lord.navamsaHouse} (${d9h7.lord.navamsaDignity}).`
          : `D-9 7th House (Shaadi ka Core): ${d9h7.sign.vedicName}, lord ${d9h7.lord.key} D-9 H${d9h7.lord.navamsaHouse} (${d9h7.lord.navamsaDignity}) mein hai.`,
        lang === 'en'
          ? `Switched the chart preview to D-9 Navamsa — tap any house to inspect it!`
          : `Chart ko D-9 Navamsa par switch kar diya gaya hai — kisi bhi house par tap karke detail dekhein!`,
      ],
      followUps:
        lang === 'en'
          ? ['How is marriage in my D-9?', 'Check my D-1 vs D-9 career', 'Which planet is strongest?']
          : ['D-9 mein shaadi kaisi hai?', 'D-1 vs D-9 career check karo', 'Sabse strong grah kaunsa hai?'],
    };
  }

  if (intent === 'planet' && planet) {
    const p = byKey[planet];
    return {
      intent,
      focusHouse: p.house,
      focusChart: 'd1',
      nextContext,
      badges: [p.name, `D-1 H${p.house} (${p.dignity})`, `D-9 H${p.navamsaHouse}${p.isVargottama ? ' • Vargottama ✦' : ''}`],
      heading:
        lang === 'en'
          ? `${p.name} Deep Dive • House ${p.house} (${p.rashi.name})`
          : `${p.name} Detail • House ${p.house} (${p.rashi.vedicName})`,
      answer:
        lang === 'en'
          ? `Your ${p.name} sits in House ${p.house} (${p.rashi.name} at ${p.degreeFormatted}), in ${p.nakshatraName} Nakshatra (Pada ${p.pada}), with ${p.dignity} dignity${p.retrograde && p.key !== 'Rahu' && p.key !== 'Ketu' ? ' and Retrograde motion' : ''}. It ${PLANET_FLAVOR[p.key].en}.`
          : `Aapka ${p.name} House ${p.house} (${p.rashi.vedicName}, ${p.degreeFormatted}) aur ${p.nakshatraName} Nakshatra (Pada ${p.pada}) mein hai (${p.dignity}). Yeh aapke chart mein ${PLANET_FLAVOR[p.key].hi}.`,
      bullets: [
        lang === 'en'
          ? `Navamsa (D-9) Shift: Moves to ${p.navamsaRashi.name} (D-9 House ${p.navamsaHouse}, ${p.navamsaDignity})${p.isVargottama ? ' — VARGOTTAMA ✦ (double strength!)' : ''}.`
          : `Navamsa (D-9) Sthiti: ${p.navamsaRashi.vedicName} (D-9 H${p.navamsaHouse}, ${p.navamsaDignity})${p.isVargottama ? ' — VARGOTTAMA ✦ (double power!)' : ''}.`,
        lang === 'en'
          ? `Life Area Lit Up: House ${p.house} rules ${HOUSE_THEMES[p.house].en}.`
          : `Active Area: House ${p.house} "${HOUSE_THEMES[p.house].hi}" se juda hai.`,
        lang === 'en'
          ? `${p.key === maha.lord ? `You are currently in ${p.key} Mahadasha!` : `Nakshatra Lord: ${p.nakshatraLord} (in H${byKey[p.nakshatraLord].house}).`}`
          : `${p.key === maha.lord ? `Abhi aapki ${p.key} Mahadasha chal rahi hai!` : `Nakshatra Swami: ${p.nakshatraLord} (House ${byKey[p.nakshatraLord].house} mein).`}`,
      ],
      followUps:
        lang === 'en'
          ? [`Any remedies for ${p.key}?`, `When is ${p.key} Dasha active?`, 'Explain my Navamsa D-9 chart']
          : [`${p.key} ke liye koi upay?`, `${p.key} ki Dasha kab chalegi?`, 'Navamsa D-9 chart samjhao'],
    };
  }

  if (intent === 'house' && house) {
    const d1Info = getHouseInsight(kundli, house, lang, 'd1');
    const d9Info = getHouseInsight(kundli, house, lang, 'd9');
    return {
      intent,
      focusHouse: house,
      focusChart: 'd1',
      nextContext,
      badges: [`House ${house}`, `D-1: ${d1Info.signName}`, `D-9: ${d9Info.signName}`],
      heading: lang === 'en' ? `House ${house} (D-1 + D-9 Breakdown)` : `House ${house} (D-1 aur D-9 Detail)`,
      answer: d1Info.reading,
      bullets: [
        d9Info.reading,
        lang === 'en'
          ? `In ${timeLabel}, ${maha.lord} Mahadasha${antar ? ` / ${antar.antardashaLord} Antardasha` : ''} activates H${byKey[maha.lord].house}${antar ? ` & H${byKey[antar.antardashaLord].house}` : ''}.`
          : `${timeLabel} mein ${maha.lord}${antar ? ` / ${antar.antardashaLord}` : ''} Dasha H${byKey[maha.lord].house}${antar ? ` aur H${byKey[antar.antardashaLord].house}` : ''} ko activate kar rahi hai.`,
      ],
      followUps:
        lang === 'en'
          ? [`Tell me about ${d1Info.lord}`, 'How does 2027 look for me?', 'Give me practical remedies']
          : [`${d1Info.lord} ke baare mein batao`, '2027 kaisa rahega?', 'Practical upay batao'],
    };
  }

  if (intent === 'dasha') {
    return {
      intent,
      focusHouse: byKey[maha.lord].house,
      focusChart: 'd1',
      nextContext,
      badges: [dashaBadge, `H${byKey[maha.lord].house}`, `Sade Sati: ${kundli.doshas.sadeSati.active ? kundli.doshas.sadeSati.phase : 'Clear'}`],
      heading:
        lang === 'en'
          ? `${timeLabel}: ${maha.lord} Mahadasha${antar ? ` → ${antar.antardashaLord} Antardasha` : ''}`
          : `${timeLabel}: ${maha.lord} Mahadasha${antar ? ` → ${antar.antardashaLord} Antardasha` : ''}`,
      answer:
        lang === 'en'
          ? `${DASHA_THEME[maha.lord].en} Because ${maha.lord} sits in House ${byKey[maha.lord].house} (${byKey[maha.lord].rashi.name}, D-9 H${byKey[maha.lord].navamsaHouse}), that life room is center stage through ${fmtMonthYear(maha.end)}.`
          : `${DASHA_THEME[maha.lord].hi} Kyunki ${maha.lord} aapke House ${byKey[maha.lord].house} (${byKey[maha.lord].rashi.vedicName}, D-9 H${byKey[maha.lord].navamsaHouse}) mein hain, ${fmtMonthYear(maha.end)} tak yahi area sabse zyada active rahega.`,
      bullets: [
        lang === 'en'
          ? `Main Chapter: ${maha.lord} (${fmtMonthYear(maha.start)} → ${fmtMonthYear(maha.end)})`
          : `Main Daur: ${maha.lord} (${fmtMonthYear(maha.start)} se ${fmtMonthYear(maha.end)})`,
        antar
          ? lang === 'en'
            ? `Sub-Chapter in ${timeLabel}: ${antar.antardashaLord} (${fmtMonthYear(antar.start)} → ${fmtMonthYear(antar.end)}), activating House ${byKey[antar.antardashaLord].house} (${HOUSE_THEMES[byKey[antar.antardashaLord].house].en}).`
            : `${timeLabel} ka Sub-Daur: ${antar.antardashaLord} (${fmtMonthYear(antar.start)} se ${fmtMonthYear(antar.end)}) — House ${byKey[antar.antardashaLord].house} active hai.`
          : lang === 'en'
          ? `See the full 120-year timeline below.`
          : `Neeche poori Dasha timeline dekhein.`,
        lang === 'en'
          ? `Live Sade Sati: ${kundli.doshas.sadeSati.summary}`
          : `Sade Sati Status: ${kundli.doshas.sadeSati.phase} (${kundli.doshas.sadeSati.transitSaturnRashi})`,
      ],
      followUps:
        lang === 'en'
          ? ['How is career during this Dasha?', 'Check 2028 Dasha window', 'Should I move abroad?']
          : ['Is Dasha mein career kaisa rahega?', '2028 ki Dasha check karo', 'Kya videsh jaane ka yog hai?'],
    };
  }

  if (intent === 'remedies') {
    const targetPlanet = planet ? byKey[planet] : byKey[maha.lord];
    const weakPlanets = kundli.planets.filter((p) => p.dignity === 'Debilitated');
    return {
      intent,
      focusHouse: targetPlanet.house,
      focusChart: 'd1',
      nextContext,
      badges: ['Zero-Fear Upay', `Lagna Lord: ${kundli.ascendantRashi.lord}`, `Focus: ${targetPlanet.key}`],
      heading:
        lang === 'en'
          ? `Practical Vedic Alignment (${planet ? planet : `${maha.lord} Dasha`})`
          : `Simple & Practical Vedic Upay (${planet ? planet : `${maha.lord} Dasha`})`,
      answer:
        lang === 'en'
          ? `Real Jyotish remedies are grounded habits, not expensive fear-traps. Tune your week to your Lagna lord (${kundli.ascendantRashi.lord}) and ${targetPlanet.key} in House ${targetPlanet.house}:`
          : `Asli Jyotish upay mehenge totkon se nahi, smart routine se kaam karte hain. Apne Lagna lord (${kundli.ascendantRashi.lord}) aur ${targetPlanet.key} (H${targetPlanet.house}) ke hisaab se yeh follow karein:`,
      bullets: [
        lang === 'en'
          ? `Weekly Power Anchor: Do your highest-leverage work on ${lagna.luckyDay}; accent with ${lagna.luckyColor}.`
          : `Weekly Power Day: ${lagna.luckyDay} ko apna sabse important kaam karein; ${lagna.luckyColor} shades use karein.`,
        lang === 'en'
          ? `Channel ${targetPlanet.key}: Invest intentional action into House ${targetPlanet.house} (${HOUSE_THEMES[targetPlanet.house].en}).`
          : `${targetPlanet.key} Focus: House ${targetPlanet.house} (${HOUSE_THEMES[targetPlanet.house].hi}) ko upgrade karne par dhyaan dein.`,
        weakPlanets.length > 0
          ? lang === 'en'
            ? `Balance Note: ${weakPlanets.map((p) => `${p.key} (H${p.house}${p.navamsaDignity !== 'Debilitated' ? ', recovers in D-9!' : ''})`).join(', ')} — stay patient & consistent there.`
            : `Balance Tip: ${weakPlanets.map((p) => `${p.key} (H${p.house}${p.navamsaDignity !== 'Debilitated' ? ', D-9 mein strong ho raha hai!' : ''})`).join(', ')} ke area mein patience rakhein.`
          : kundli.doshas.sadeSati.active
          ? lang === 'en'
            ? `Sade Sati Playbook (${kundli.doshas.sadeSati.phase}): Keep your word, treat staff/elders kindly, and skip shortcuts.`
            : `Sade Sati Tip (${kundli.doshas.sadeSati.phase}): Discipline, samay ki pabandi aur imaandari sabse best Shani upay hai.`
          : lang === 'en'
          ? `Mental Clarity Habit: 10 mins of morning sunlight + slow breathing keeps your ${kundli.moonRashi.name} Moon razor-steady.`
          : `Daily Reset: Subah 10 minute dhoop aur deep breathing aapke ${kundli.moonRashi.vedicName} Moon ko calm rakhta hai.`,
      ],
      followUps:
        lang === 'en'
          ? ['How is my current Dasha?', 'Explain my Navamsa D-9 chart', 'Tell me about my Moon']
          : ['Abhi ki Dasha kaisi hai?', 'Mera Navamsa D-9 chart samjhao', 'Mere Moon ke baare mein batao'],
    };
  }

  // Overview
  const vargText =
    kundli.vargottamaPlanets.length > 0
      ? lang === 'en'
        ? `Vargottama Power: ${kundli.vargottamaPlanets.join(', ')} (same sign in D-1 & D-9)`
        : `Vargottama Grah: ${kundli.vargottamaPlanets.join(', ')} (D-1 aur D-9 mein same rashi)`
      : lang === 'en'
      ? `D-9 Navamsa Lagna: ${kundli.navamsaAscendantRashi.name} (${kundli.navamsaAscendantRashi.vedicName})`
      : `D-9 Navamsa Lagna: ${kundli.navamsaAscendantRashi.vedicName}`;

  return {
    intent: 'overview',
    focusHouse: 1,
    focusChart: 'd1',
    nextContext,
    badges: [`${kundli.ascendantRashi.name} Lagna`, `${kundli.moonRashi.name} Moon`, `D-9: ${kundli.navamsaAscendantRashi.name}`],
    heading:
      lang === 'en'
        ? `${lagna.title} (${kundli.ascendantRashi.name} Lagna • ${kundli.moonRashi.name} Moon)`
        : `${lagna.title} (${kundli.ascendantRashi.vedicName} Lagna • ${kundli.moonRashi.vedicName} Rashi)`,
    answer:
      lang === 'en'
        ? `${lagna.en} With Moon in ${kundli.moonRashi.name} (${byKey.Moon.nakshatraName}, Pada ${byKey.Moon.pada}), your emotional operating system runs on ${kundli.moonRashi.element} energy.`
        : `${lagna.hi} Aapka Moon ${kundli.moonRashi.vedicName} rashi aur ${byKey.Moon.nakshatraName} Nakshatra (Pada ${byKey.Moon.pada}) mein hai — jo aapki emotional clarity ko unique banata hai.`,
    bullets: [
      lang === 'en'
        ? `Ascendant: ${kundli.ascendantRashi.name} (${kundli.ascendantRashi.vedicName}) at ${kundli.ascendantDegreeFormatted} • Birth Star: ${byKey.Moon.nakshatraName}`
        : `Lagna: ${kundli.ascendantRashi.name} (${kundli.ascendantRashi.vedicName}) ${kundli.ascendantDegreeFormatted} • Nakshatra: ${byKey.Moon.nakshatraName}`,
      vargText,
      lang === 'en'
        ? `Power Day & Palette: ${lagna.luckyDay} • ${lagna.luckyColor}`
        : `Power Day & Colors: ${lagna.luckyDay} • ${lagna.luckyColor}`,
    ],
    followUps:
      lang === 'en'
        ? ['Should I move abroad in 2027?', 'How is my marriage in D-9?', 'Job vs Business for my chart?']
        : ['Kya 2027 mein videsh jaane ka yog hai?', 'D-9 mein shaadi kaisi hai?', 'Job ya Business — mere liye kya best hai?'],
  };
}

export function routeQuestionToTopic(query: string): PanditTopic {
  const q = query.toLowerCase();
  if (/(job|career|money|wealth|business|startup|rich|salary|kaam|paisa|dhan)/.test(q)) return 'career';
  if (/(love|marriage|partner|wife|husband|shaadi|pyar|relationship|manglik|gf|bf)/.test(q)) return 'relationships';
  if (/(when|time|year|2026|2027|dasha|sade sati|saturn|shani|kab|samay|luck)/.test(q)) return 'dasha';
  if (/(remedy|upay|mantra|gem|stone|fix|lucky|color|day)/.test(q)) return 'remedies';
  return 'overview';
}

export function askRuleBasedPandit(kundli: KundliResult, topic: PanditTopic, lang: LangMode) {
  const topicPrompts: Record<PanditTopic, string> = {
    overview: 'personality overview',
    career: 'career and job',
    relationships: 'love and marriage',
    dasha: 'current dasha timing',
    remedies: 'practical remedies',
  };
  return askInteractivePandit(kundli, topicPrompts[topic], lang);
}

export function generatePlainEnglishGuide(
  kundli: KundliResult,
  lang: LangMode
): PlainEnglishGuide {
  const byKey = Object.fromEntries(kundli.planets.map((p) => [p.key, p])) as Record<PlanetKey, PlanetPosition>;
  const lagna = LAGNA_VIBES[kundli.ascendantRashi.index];
  const moon = byKey.Moon;
  const sun = byKey.Sun;
  const h10 = getSignAndLord(kundli, 10);
  const h11 = getSignAndLord(kundli, 11);
  const h7 = getSignAndLord(kundli, 7);
  const d9h7 = getSignAndLord(kundli, 7, 'd9');
  const maha = kundli.currentMahadasha;
  const antar = kundli.currentAntardasha;

  const strongPlanets = kundli.planets.filter(
    (p) => p.dignity === 'Exalted' || p.dignity === 'Own Sign' || p.isVargottama
  );
  const watchPlanets = kundli.planets.filter((p) => p.dignity === 'Debilitated');

  if (lang === 'hi') {
    return {
      headline: 'Aapki Kundli — Seedhe & Aasan Bhasha Mein',
      intro:
        'Bina heavy astrology words ke samjhein ki aapka birth chart aapki personality, career, rishton aur abhi ke samay ke baare mein kya kehta hai:',
      cards: [
        {
          tag: '1. Aapka Swabhav (Personality)',
          title: `${lagna.title} — ${kundli.ascendantRashi.name} Lagna`,
          plainSummary: `${lagna.hi} Aapka Moon ${kundli.moonRashi.name} (${moon.nakshatraName}) mein hai, jo dikhata hai ki aap dil se ${kundli.moonRashi.element.toLowerCase()} nature ke hain — aur Sun ${sun.rashi.name} (House ${sun.house}) aapko andar se confidence deta hai.`,
          keyTakeaway: `Seedhi baat: ${lagna.luckyDay} aapka best action day hai aur ${moon.nakshatraName} star aapki intuitive strength hai.`,
        },
        {
          tag: '2. Kaam, Career & Paisa',
          title: `Career House ${h10.sign.name} • Gains House ${h11.sign.name}`,
          plainSummary: `Aapke kaam ka 10th House ${h10.lord.key} se chalta hai, jo House ${h10.lord.house} mein baithe hain — matlab career growth tab tez hoti hai jab aap "${HOUSE_THEMES[h10.lord.house].hi}" par focus karte hain. Paisa aur network House 11 (${h11.lord.key} in H${h11.lord.house}) se aata hai.`,
          keyTakeaway:
            h10.occupants.length > 0
              ? `10th House mein ${h10.occupants.map((p) => p.key).join(', ')} hone se aapko kaam mein achi pehchan milti hai.`
              : `Jab ${h10.lord.key} ki dasha ya sub-period chalta hai, tab promotion ya career jump milta hai.`,
        },
        {
          tag: '3. Love, Shaadi & D-9 Navamsa',
          title: `D-1 Partner House ${h7.sign.name} → D-9 ${d9h7.sign.name}`,
          plainSummary: `D-1 mein 7th House batata hai ki aap kaise partners attract karte hain, aur Navamsa (D-9) batata hai ki shaadi ke baad rishta kaisa mature hoga. Aapka Manglik status "${kundli.doshas.manglik.severity}" hai — koi darne ki baat nahi.`,
          keyTakeaway: `Venus (H${byKey.Venus.house}) aur Jupiter (H${byKey.Jupiter.house}) rishton mein warmth aur samajhdari ka balance banate hain.`,
        },
        {
          tag: '4. Abhi Life Ka Kaunsa Chapter Chal Raha Hai',
          title: `${maha.lord} Mahadasha${antar ? ` / ${antar.antardashaLord} Antardasha` : ''}`,
          plainSummary: `${DASHA_THEME[maha.lord].hi} Abhi ${maha.lord} House ${byKey[maha.lord].house} mein baitha hai, isliye aapka main focus "${HOUSE_THEMES[byKey[maha.lord].house].hi}" par rahega. Sade Sati: ${kundli.doshas.sadeSati.active ? kundli.doshas.sadeSati.phase : 'Abhi active nahi hai'}.`,
          keyTakeaway: `Current focus: ${fmtMonthYear(maha.end)} tak ${maha.lord} wale life areas ko priority dein.`,
        },
        {
          tag: '5. Aapki Superpower & Watch-Out',
          title:
            strongPlanets.length > 0
              ? `Strongest: ${strongPlanets.map((p) => p.key).slice(0, 3).join(', ')}`
              : `Balanced Chart: ${kundli.doshas.yogas[0]?.name || 'Steady Energy'}`,
          plainSummary:
            strongPlanets.length > 0
              ? `${strongPlanets.map((p) => `${p.key} (${p.isVargottama ? 'Vargottama ✦' : p.dignity})`).join(', ')} aapke chart ke sabse strong pillars hain — yeh aapko natural edge dete hain.`
              : `Aapke chart mein koi ek extreme nahi hai, isliye regular mehnat aur sahi timing se sabse steady result milta hai.`,
          keyTakeaway:
            watchPlanets.length > 0
              ? `Patience tip: ${watchPlanets.map((p) => `${p.key} (H${p.house})`).join(', ')} wale area mein jaldbazi na karein.`
              : `Highlight Yoga: ${kundli.doshas.yogas[0]?.name || 'Balanced Graha Spread'}.`,
        },
      ],
      glossaryChips: [
        { term: 'Lagna (D-1)', meaning: 'Birth ke time aapka rising sign — aapki outer personality aur life path.' },
        { term: 'Navamsa (D-9)', meaning: '9th harmonic chart — shaadi, inner strength aur 30 ki umar ke baad ka phal.' },
        { term: 'Vargottama ✦', meaning: 'Jab koi planet D-1 aur D-9 dono mein same rashi mein ho — double strength!' },
        { term: 'Mahadasha', meaning: '6 se 20 saal ka major life chapter jo ek planet govern karta hai.' },
      ],
    };
  }

  return {
    headline: 'Your Chart Explained in Plain English',
    intro:
      'New to Vedic astrology? Here is what your calculated D-1 Lagna, D-9 Navamsa, and Dasha timeline actually mean for everyday life — no jargon required.',
    cards: [
      {
        tag: '1. Who You Are (Core Wiring)',
        title: `${lagna.title} • ${kundli.ascendantRashi.name} Rising`,
        plainSummary: `${lagna.en} Inside, your ${kundli.moonRashi.name} Moon (${moon.nakshatraName} star) shapes how you process feelings and make gut decisions, while your ${sun.rashi.name} Sun in House ${sun.house} fuels your long-term confidence and purpose.`,
        keyTakeaway: `Everyday translation: You recharge best on ${lagna.luckyDay}s and trust your ${kundli.moonRashi.element.toLowerCase()} emotional radar.`,
      },
      {
        tag: '2. Career, Purpose & Income',
        title: `Work Style (${h10.sign.name}) • Gains (${h11.sign.name})`,
        plainSummary: `Your 10th House of career is guided by ${h10.lord.key} sitting in House ${h10.lord.house} — which means your biggest breakthroughs come through ${HOUSE_THEMES[h10.lord.house].en}. Meanwhile, House 11 (${h11.lord.key} in H${h11.lord.house}) shows how income and opportunities flow in.`,
        keyTakeaway:
          h10.occupants.length > 0
            ? `${h10.occupants.map((p) => p.key).join(' & ')} sit right in your career house — giving you strong public visibility at work.`
            : `Your career accelerates fastest during ${h10.lord.key} and ${h11.lord.key} planetary periods.`,
      },
      {
        tag: '3. Love, Marriage & D-9 Navamsa',
        title: `Attraction (${h7.sign.name}) → Long-Term Bond (${d9h7.sign.name})`,
        plainSummary: `Your main chart (D-1) 7th House shows who you attract, while your Navamsa (D-9) 7th House reveals what your actual partnership feels like over the years. Your Manglik check reads "${kundli.doshas.manglik.severity}" — ${kundli.doshas.manglik.severity === 'None' ? 'completely clear.' : 'nuanced with classical balance factors, not a cause for fear.'}`,
        keyTakeaway: `Venus (H${byKey.Venus.house}) sets your love language; Jupiter (H${byKey.Jupiter.house}) protects long-term wisdom in relationships.`,
      },
      {
        tag: '4. What Chapter You Are Living Right Now',
        title: `${maha.lord} Chapter${antar ? ` → ${antar.antardashaLord} Sub-Chapter` : ''}`,
        plainSummary: `${DASHA_THEME[maha.lord].en} Because ${maha.lord} sits in House ${byKey[maha.lord].house}, your energy until ${fmtMonthYear(maha.end)} naturally centers on ${HOUSE_THEMES[byKey[maha.lord].house].en}. Sade Sati status: ${kundli.doshas.sadeSati.active ? kundli.doshas.sadeSati.phase : 'Not active right now'}.`,
        keyTakeaway: `Right now (${antar ? `until ${fmtMonthYear(antar.end)}` : 'current window'}), lean into ${antar ? `${antar.antardashaLord} (House ${byKey[antar.antardashaLord].house})` : maha.lord} themes.`,
      },
      {
        tag: '5. Your Superpower & Gentle Watch-Out',
        title:
          strongPlanets.length > 0
            ? `Natural Edge: ${strongPlanets.map((p) => p.key).slice(0, 3).join(', ')}`
            : `Standout Pattern: ${kundli.doshas.yogas[0]?.name || 'Balanced Spread'}`,
        plainSummary:
          strongPlanets.length > 0
            ? `${strongPlanets.map((p) => `${p.key} (${p.isVargottama ? 'Vargottama ✦' : p.dignity})`).join(', ')} are unusually well-placed in your chart — giving you reliable strength in those areas without forcing it.`
            : `Your planets are evenly distributed, meaning consistency and timing matter more than relying on one single planet.`,
        keyTakeaway:
          watchPlanets.length > 0
            ? `Patience zone: ${watchPlanets.map((p) => `${p.key} in H${p.house}${p.navamsaDignity !== 'Debilitated' ? ' (strengthens in D-9!)' : ''}`).join(', ')} rewards steady, humble effort.`
            : `Top Yoga unlocked: ${kundli.doshas.yogas[0]?.name || 'Balanced Graha Spread'}.`,
      },
    ],
    glossaryChips: [
      { term: 'Lagna (D-1)', meaning: 'Your rising sign at birth — shapes your personality, body, and life path.' },
      { term: 'Navamsa (D-9)', meaning: 'Your inner blueprint — reveals marriage harmony, dharma, and true planet strength.' },
      { term: 'Vargottama ✦', meaning: 'A planet in the exact same sign in both D-1 & D-9 — extra reliable & strong.' },
      { term: 'Mahadasha / Antardasha', meaning: 'Your multi-year cosmic chapters and shorter sub-chapters showing what activates when.' },
    ],
  };
}
