import * as Astronomy from 'astronomy-engine';

export interface RashiInfo {
  index: number;
  name: string;
  vedicName: string;
  hindiName: string;
  lord: PlanetKey;
  element: 'Fire' | 'Earth' | 'Air' | 'Water';
  symbol: string;
}

export type PlanetKey =
  | 'Sun'
  | 'Moon'
  | 'Mars'
  | 'Mercury'
  | 'Jupiter'
  | 'Venus'
  | 'Saturn'
  | 'Rahu'
  | 'Ketu';

export interface PlanetPosition {
  key: PlanetKey;
  name: string;
  hindiName: string;
  short: string;
  longitude: number;
  rashiIndex: number;
  rashi: RashiInfo;
  degreeInSign: number;
  degreeFormatted: string;
  house: number;
  nakshatraIndex: number;
  nakshatraName: string;
  nakshatraLord: PlanetKey;
  pada: number;
  retrograde: boolean;
  dignity: 'Exalted' | 'Own Sign' | 'Debilitated' | 'Neutral';
  navamsaRashiIndex: number;
  navamsaRashi: RashiInfo;
  navamsaHouse: number;
  navamsaDignity: 'Exalted' | 'Own Sign' | 'Debilitated' | 'Neutral';
  isVargottama: boolean;
}

export interface DashaPeriod {
  lord: PlanetKey;
  hindiLord: string;
  start: Date;
  end: Date;
  years: number;
  isCurrent: boolean;
}

export interface AntardashaPeriod {
  mahadashaLord: PlanetKey;
  antardashaLord: PlanetKey;
  hindiLord: string;
  start: Date;
  end: Date;
  isCurrent: boolean;
}

export interface DoshaReport {
  manglik: {
    present: boolean;
    fromLagna: boolean;
    fromMoon: boolean;
    severity: 'None' | 'Mild / Cancelled' | 'Active';
    marsHouseLagna: number;
    marsHouseMoon: number;
    cancellations: string[];
    summary: string;
  };
  kaalSarp: {
    present: boolean;
    type: string;
    summary: string;
  };
  sadeSati: {
    active: boolean;
    phase: 'None' | 'Rising (1st Phase)' | 'Peak (2nd Phase)' | 'Setting (3rd Phase)';
    transitSaturnRashi: string;
    summary: string;
  };
  yogas: Array<{ name: string; description: string }>;
}

export interface KundliResult {
  birthUtc: Date;
  ayanamsa: number;
  ayanamsaFormatted: string;
  ascendantLongitude: number;
  ascendantRashi: RashiInfo;
  ascendantDegreeFormatted: string;
  ascendantNakshatra: string;
  navamsaAscendantRashi: RashiInfo;
  navamsaAscendantPada: number;
  vargottamaPlanets: PlanetKey[];
  moonRashi: RashiInfo;
  sunRashi: RashiInfo;
  planets: PlanetPosition[];
  mahadashas: DashaPeriod[];
  currentMahadasha: DashaPeriod;
  currentAntardashas: AntardashaPeriod[];
  currentAntardasha: AntardashaPeriod | null;
  doshas: DoshaReport;
}

export interface PanchangResult {
  dateLabel: string;
  vara: string;
  sunrise: string;
  sunset: string;
  tithiName: string;
  paksha: 'Shukla Paksha' | 'Krishna Paksha';
  tithiNumber: number;
  nakshatra: string;
  yoga: string;
  moonSign: string;
  sunSign: string;
  rahuKaal: string;
  yamaganda: string;
  abhijitMuhurat: string;
  liveStatus: string;
  liveTone: 'good' | 'caution' | 'neutral';
}

export const RASHIS: RashiInfo[] = [
  { index: 0, name: 'Aries', vedicName: 'Mesha', hindiName: 'मेष', lord: 'Mars', element: 'Fire', symbol: '♈' },
  { index: 1, name: 'Taurus', vedicName: 'Vrishabha', hindiName: 'वृषभ', lord: 'Venus', element: 'Earth', symbol: '♉' },
  { index: 2, name: 'Gemini', vedicName: 'Mithuna', hindiName: 'मिथुन', lord: 'Mercury', element: 'Air', symbol: '♊' },
  { index: 3, name: 'Cancer', vedicName: 'Karka', hindiName: 'कर्क', lord: 'Moon', element: 'Water', symbol: '♋' },
  { index: 4, name: 'Leo', vedicName: 'Simha', hindiName: 'सिंह', lord: 'Sun', element: 'Fire', symbol: '♌' },
  { index: 5, name: 'Virgo', vedicName: 'Kanya', hindiName: 'कन्या', lord: 'Mercury', element: 'Earth', symbol: '♍' },
  { index: 6, name: 'Libra', vedicName: 'Tula', hindiName: 'तुला', lord: 'Venus', element: 'Air', symbol: '♎' },
  { index: 7, name: 'Scorpio', vedicName: 'Vrishchika', hindiName: 'वृश्चिक', lord: 'Mars', element: 'Water', symbol: '♏' },
  { index: 8, name: 'Sagittarius', vedicName: 'Dhanu', hindiName: 'धनु', lord: 'Jupiter', element: 'Fire', symbol: '♐' },
  { index: 9, name: 'Capricorn', vedicName: 'Makara', hindiName: 'मकर', lord: 'Saturn', element: 'Earth', symbol: '♑' },
  { index: 10, name: 'Aquarius', vedicName: 'Kumbha', hindiName: 'कुंभ', lord: 'Saturn', element: 'Air', symbol: '♒' },
  { index: 11, name: 'Pisces', vedicName: 'Meena', hindiName: 'मीन', lord: 'Jupiter', element: 'Water', symbol: '♓' },
];

export const NAKSHATRAS: Array<{ name: string; slug: string; lord: PlanetKey }> = [
  { name: 'Ashwini', slug: 'ashwini', lord: 'Ketu' },
  { name: 'Bharani', slug: 'bharani', lord: 'Venus' },
  { name: 'Krittika', slug: 'krittika', lord: 'Sun' },
  { name: 'Rohini', slug: 'rohini', lord: 'Moon' },
  { name: 'Mrigashira', slug: 'mrigashira', lord: 'Mars' },
  { name: 'Ardra', slug: 'ardra', lord: 'Rahu' },
  { name: 'Punarvasu', slug: 'punarvasu', lord: 'Jupiter' },
  { name: 'Pushya', slug: 'pushya', lord: 'Saturn' },
  { name: 'Ashlesha', slug: 'ashlesha', lord: 'Mercury' },
  { name: 'Magha', slug: 'magha', lord: 'Ketu' },
  { name: 'Purva Phalguni', slug: 'purva-phalguni', lord: 'Venus' },
  { name: 'Uttara Phalguni', slug: 'uttara-phalguni', lord: 'Sun' },
  { name: 'Hasta', slug: 'hasta', lord: 'Moon' },
  { name: 'Chitra', slug: 'chitra', lord: 'Mars' },
  { name: 'Swati', slug: 'swati', lord: 'Rahu' },
  { name: 'Vishakha', slug: 'vishakha', lord: 'Jupiter' },
  { name: 'Anuradha', slug: 'anuradha', lord: 'Saturn' },
  { name: 'Jyeshtha', slug: 'jyeshtha', lord: 'Mercury' },
  { name: 'Mula', slug: 'mula', lord: 'Ketu' },
  { name: 'Purva Ashadha', slug: 'purva-ashadha', lord: 'Venus' },
  { name: 'Uttara Ashadha', slug: 'uttara-ashadha', lord: 'Sun' },
  { name: 'Shravana', slug: 'shravana', lord: 'Moon' },
  { name: 'Dhanishta', slug: 'dhanishta', lord: 'Mars' },
  { name: 'Shatabhisha', slug: 'shatabhisha', lord: 'Rahu' },
  { name: 'Purva Bhadrapada', slug: 'purva-bhadrapada', lord: 'Jupiter' },
  { name: 'Uttara Bhadrapada', slug: 'uttara-bhadrapada', lord: 'Saturn' },
  { name: 'Revati', slug: 'revati', lord: 'Mercury' },
];

export const PLANET_META: Record<PlanetKey, { name: string; hindiName: string; short: string }> = {
  Sun: { name: 'Sun (Surya)', hindiName: 'सूर्य', short: 'Su' },
  Moon: { name: 'Moon (Chandra)', hindiName: 'चन्द्र', short: 'Mo' },
  Mars: { name: 'Mars (Mangal)', hindiName: 'मंगल', short: 'Ma' },
  Mercury: { name: 'Mercury (Budha)', hindiName: 'बुध', short: 'Me' },
  Jupiter: { name: 'Jupiter (Guru)', hindiName: 'गुरु', short: 'Ju' },
  Venus: { name: 'Venus (Shukra)', hindiName: 'शुक्र', short: 'Ve' },
  Saturn: { name: 'Saturn (Shani)', hindiName: 'शनि', short: 'Sa' },
  Rahu: { name: 'Rahu (North Node)', hindiName: 'राहु', short: 'Ra' },
  Ketu: { name: 'Ketu (South Node)', hindiName: 'केतु', short: 'Ke' },
};

const DASHA_SEQUENCE: PlanetKey[] = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury'];
const DASHA_YEARS: Record<PlanetKey, number> = {
  Ketu: 7, Venus: 20, Sun: 6, Moon: 10, Mars: 7, Rahu: 18, Jupiter: 16, Saturn: 19, Mercury: 17,
};

const DIGNITY_TABLE: Record<PlanetKey, { exalted: number[]; own: number[]; debilitated: number[] }> = {
  Sun: { exalted: [0], own: [4], debilitated: [6] },
  Moon: { exalted: [1], own: [3], debilitated: [7] },
  Mars: { exalted: [9], own: [0, 7], debilitated: [3] },
  Mercury: { exalted: [5], own: [2, 5], debilitated: [11] },
  Jupiter: { exalted: [3], own: [8, 11], debilitated: [9] },
  Venus: { exalted: [11], own: [1, 6], debilitated: [5] },
  Saturn: { exalted: [6], own: [9, 10], debilitated: [0] },
  Rahu: { exalted: [1, 2], own: [10], debilitated: [7, 8] },
  Ketu: { exalted: [7, 8], own: [7], debilitated: [1, 2] },
};

const TITHI_NAMES = [
  'Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami',
  'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami',
  'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Purnima',
];

const PANCHANG_YOGAS = [
  'Vishkambha', 'Priti', 'Ayushman', 'Saubhagya', 'Shobhana',
  'Atiganda', 'Sukarma', 'Dhriti', 'Shula', 'Ganda',
  'Vriddhi', 'Dhruva', 'Vyaghata', 'Harshana', 'Vajra',
  'Siddhi', 'Vyatipata', 'Variyan', 'Parigha', 'Shiva',
  'Siddha', 'Sadhya', 'Shubha', 'Shukla', 'Brahma',
  'Indra', 'Vaidhriti',
];

export function norm360(deg: number): number {
  const m = deg % 360;
  return m < 0 ? m + 360 : m;
}

export function formatDeg(deg: number): string {
  const d = Math.floor(deg);
  const m = Math.floor((deg - d) * 60);
  return `${d}° ${String(m).padStart(2, '0')}'`;
}

export function localToUtcDate(dateStr: string, timeStr: string, tzOffsetMinutes: number): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  const [hh, mm] = timeStr.split(':').map(Number);
  return new Date(Date.UTC(y, m - 1, d, hh, mm, 0) - tzOffsetMinutes * 60_000);
}

export function dateToJD(date: Date): number {
  return date.getTime() / 86400000 + 2440587.5;
}

export function getLahiriAyanamsa(date: Date): number {
  const jd = dateToJD(date);
  const T = (jd - 2451545.0) / 36525.0;
  return 23.853056 + (5028.796195 * T + 1.1054348 * T * T) / 3600.0;
}

function getObliquityDeg(date: Date): number {
  const jd = dateToJD(date);
  const T = (jd - 2451545.0) / 36525.0;
  return 23.4392911 - 0.013004167 * T - 1.63889e-7 * T * T + 5.03611e-7 * T * T * T;
}

function getMeanRahuTropical(date: Date): number {
  const jd = dateToJD(date);
  const T = (jd - 2451545.0) / 36525.0;
  return norm360(
    125.0445479 -
      1934.1362891 * T +
      0.0020754 * T * T +
      (T * T * T) / 467441.0 -
      (T * T * T * T) / 60616000.0
  );
}

function getTropicalLongitude(planet: Exclude<PlanetKey, 'Rahu' | 'Ketu'>, date: Date): number {
  const t = Astronomy.MakeTime(date);
  if (planet === 'Sun') return norm360(Astronomy.SunPosition(t).elon);
  if (planet === 'Moon') return norm360(Astronomy.EclipticGeoMoon(t).lon);
  const bodyMap: Record<'Mars' | 'Mercury' | 'Jupiter' | 'Venus' | 'Saturn', Astronomy.Body> = {
    Mercury: Astronomy.Body.Mercury,
    Venus: Astronomy.Body.Venus,
    Mars: Astronomy.Body.Mars,
    Jupiter: Astronomy.Body.Jupiter,
    Saturn: Astronomy.Body.Saturn,
  };
  return norm360(Astronomy.Ecliptic(Astronomy.GeoVector(bodyMap[planet], t, true)).elon);
}

function checkRetrograde(planet: PlanetKey, date: Date): boolean {
  if (planet === 'Sun' || planet === 'Moon') return false;
  if (planet === 'Rahu' || planet === 'Ketu') return true;
  const before = new Date(date.getTime() - 6 * 3600_000);
  const after = new Date(date.getTime() + 6 * 3600_000);
  let diff = getTropicalLongitude(planet, after) - getTropicalLongitude(planet, before);
  if (diff > 180) diff -= 360;
  if (diff < -180) diff += 360;
  return diff < 0;
}

function getTropicalAscendant(date: Date, latDeg: number, lngDeg: number): number {
  const t = Astronomy.MakeTime(date);
  const lstDeg = norm360(Astronomy.SiderealTime(t) * 15.0 + lngDeg);
  const ramcRad = (lstDeg * Math.PI) / 180;
  const epsRad = (getObliquityDeg(date) * Math.PI) / 180;
  const latRad = (latDeg * Math.PI) / 180;
  const y = Math.cos(ramcRad);
  const x = -(Math.sin(ramcRad) * Math.cos(epsRad) + Math.tan(latRad) * Math.sin(epsRad));
  return norm360((Math.atan2(y, x) * 180) / Math.PI);
}

function getDignity(key: PlanetKey, rashiIndex: number): PlanetPosition['dignity'] {
  const d = DIGNITY_TABLE[key];
  if (d.exalted.includes(rashiIndex)) return 'Exalted';
  if (d.debilitated.includes(rashiIndex)) return 'Debilitated';
  if (d.own.includes(rashiIndex)) return 'Own Sign';
  return 'Neutral';
}

function getNavamsa(rashiIndex: number, degreeInSign: number): { navamsaRashiIndex: number; navamsaPada: number } {
  const navamsaPadaZero = Math.min(8, Math.max(0, Math.floor((degreeInSign * 9) / 30)));
  const startSign = [0, 9, 6, 3][rashiIndex % 4];
  return {
    navamsaRashiIndex: (startSign + navamsaPadaZero) % 12,
    navamsaPada: navamsaPadaZero + 1,
  };
}

function buildAntardashasForMaha(
  maha: DashaPeriod,
  isFirstMaha: boolean,
  birthUtc: Date,
  referenceDate: Date
): AntardashaPeriod[] {
  const msPerYear = 365.2425 * 86400_000;
  const mahaFullYears = DASHA_YEARS[maha.lord];
  const mahaStartIndex = DASHA_SEQUENCE.indexOf(maha.lord);
  const theoreticalMahaStart = isFirstMaha
    ? maha.end.getTime() - mahaFullYears * msPerYear
    : maha.start.getTime();

  const antardashas: AntardashaPeriod[] = [];
  let adCursor = theoreticalMahaStart;

  for (let j = 0; j < 9; j++) {
    const adLord = DASHA_SEQUENCE[(mahaStartIndex + j) % 9];
    const adEnd = adCursor + ((mahaFullYears * DASHA_YEARS[adLord]) / 120.0) * msPerYear;
    if (adEnd > birthUtc.getTime()) {
      const clampedStart = Math.max(adCursor, birthUtc.getTime());
      antardashas.push({
        mahadashaLord: maha.lord,
        antardashaLord: adLord,
        hindiLord: PLANET_META[adLord].hindiName,
        start: new Date(clampedStart),
        end: new Date(adEnd),
        isCurrent: referenceDate.getTime() >= clampedStart && referenceDate.getTime() < adEnd,
      });
    }
    adCursor = adEnd;
  }

  return antardashas;
}

export function getDashaAtDate(
  kundli: KundliResult,
  targetDate: Date
): { mahadasha: DashaPeriod; antardasha: AntardashaPeriod | null; antardashas: AntardashaPeriod[] } {
  const ms = targetDate.getTime();
  const idx = kundli.mahadashas.findIndex((m) => ms >= m.start.getTime() && ms < m.end.getTime());
  const mahaIdx =
    idx !== -1
      ? idx
      : ms < kundli.mahadashas[0].start.getTime()
      ? 0
      : kundli.mahadashas.length - 1;
  const mahadasha = kundli.mahadashas[mahaIdx];
  const antardashas = buildAntardashasForMaha(mahadasha, mahaIdx === 0, kundli.birthUtc, targetDate);
  const antardasha = antardashas.find((a) => a.isCurrent) || antardashas[antardashas.length - 1] || null;
  return { mahadasha, antardasha, antardashas };
}

function buildDashaTimeline(moonSiderealLon: number, birthUtc: Date, now: Date) {
  const nakSpan = 360 / 27;
  const nakIndex = Math.floor(moonSiderealLon / nakSpan);
  const remainingFraction = 1 - (moonSiderealLon - nakIndex * nakSpan) / nakSpan;
  const startSeqIndex = DASHA_SEQUENCE.indexOf(NAKSHATRAS[nakIndex].lord);
  const msPerYear = 365.2425 * 86400_000;
  const mahadashas: DashaPeriod[] = [];
  let cursor = birthUtc.getTime();

  for (let i = 0; i < 9; i++) {
    const lord = DASHA_SEQUENCE[(startSeqIndex + i) % 9];
    const fullYears = DASHA_YEARS[lord];
    const durationYears = i === 0 ? fullYears * remainingFraction : fullYears;
    const endMs = cursor + durationYears * msPerYear;
    mahadashas.push({
      lord,
      hindiLord: PLANET_META[lord].hindiName,
      start: new Date(cursor),
      end: new Date(endMs),
      years: Number(durationYears.toFixed(2)),
      isCurrent: now.getTime() >= cursor && now.getTime() < endMs,
    });
    cursor = endMs;
  }

  const currentMahaIdx = mahadashas.findIndex((m) => m.isCurrent);
  const resolvedIdx = currentMahaIdx !== -1 ? currentMahaIdx : mahadashas.length - 1;
  const currentMahadasha = mahadashas[resolvedIdx];
  const currentAntardashas = buildAntardashasForMaha(currentMahadasha, resolvedIdx === 0, birthUtc, now);

  return {
    mahadashas,
    currentMahadasha,
    currentAntardashas,
    currentAntardasha: currentAntardashas.find((a) => a.isCurrent) || null,
  };
}

function analyzeDoshasAndYogas(planets: PlanetPosition[], now: Date): DoshaReport {
  const byKey = Object.fromEntries(planets.map((p) => [p.key, p])) as Record<PlanetKey, PlanetPosition>;
  const { Mars: mars, Moon: moon, Jupiter: jupiter, Venus: venus } = byKey;
  const manglikHouses = [1, 2, 4, 7, 8, 12];
  const marsHouseLagna = mars.house;
  const marsHouseMoon = ((mars.rashiIndex - moon.rashiIndex + 12) % 12) + 1;
  const fromLagna = manglikHouses.includes(marsHouseLagna);
  const fromMoon = manglikHouses.includes(marsHouseMoon);

  const cancellations: string[] = [];
  if (fromLagna || fromMoon) {
    if (mars.rashiIndex === 0 || mars.rashiIndex === 7)
      cancellations.push('Mars sits in its own sign (Aries/Scorpio), classically neutralizing Manglik harshness.');
    if (mars.rashiIndex === 9)
      cancellations.push('Exalted Mars in Capricorn channels raw fire into focused ambition.');
    if (mars.rashiIndex === 3 || mars.rashiIndex === 4)
      cancellations.push('Mars in Cancer or Leo traditionally softens Kuja Dosha intensity.');
    const jupDist = ((mars.rashiIndex - jupiter.rashiIndex + 12) % 12) + 1;
    if ([1, 5, 7, 9].includes(jupDist))
      cancellations.push('Jupiter either conjoins or casts a protective aspect onto Mars.');
    if ([1, 7].includes(jupiter.house) || [1, 7].includes(venus.house))
      cancellations.push('Strong natural benefics (Jupiter/Venus) anchor the 1st–7th axis.');
  }

  const manglikSeverity: DoshaReport['manglik']['severity'] =
    !(fromLagna || fromMoon) ? 'None' : cancellations.length > 0 ? 'Mild / Cancelled' : 'Active';

  const manglikSummary =
    manglikSeverity === 'None'
      ? `Mars sits in House ${marsHouseLagna} (Lagna) and House ${marsHouseMoon} (Moon) — completely clear of Manglik Dosha.`
      : manglikSeverity === 'Mild / Cancelled'
      ? `Mars occupies a Manglik house (H${marsHouseLagna}), but ${cancellations.length} classical Bhanga rule(s) substantially cancel harsh effects.`
      : `Mars occupies House ${marsHouseLagna} from Lagna (H${marsHouseMoon} from Moon) — fiery, independent energy that thrives with direct communication.`;

  const seven = [byKey.Sun, byKey.Moon, byKey.Mars, byKey.Mercury, byKey.Jupiter, byKey.Venus, byKey.Saturn];
  const kaalSarpPresent =
    seven.every((p) => norm360(p.longitude - byKey.Rahu.longitude) < 180) ||
    seven.every((p) => norm360(p.longitude - byKey.Ketu.longitude) < 180);
  const ksTypes = ['Anant', 'Kulik', 'Vasuki', 'Shankhpal', 'Padma', 'Mahapadma', 'Takshak', 'Karkotak', 'Shankhachood', 'Ghatak', 'Vishdhar', 'Sheshnag'];
  const ksType = kaalSarpPresent ? `${ksTypes[byKey.Rahu.house - 1]} Kaal Sarp` : 'None';

  const transitSatSign = Math.floor(norm360(getTropicalLongitude('Saturn', now) - getLahiriAyanamsa(now)) / 30);
  const diffFromMoon = (transitSatSign - moon.rashiIndex + 12) % 12;
  const sadePhase: DoshaReport['sadeSati']['phase'] =
    diffFromMoon === 11 ? 'Rising (1st Phase)' : diffFromMoon === 0 ? 'Peak (2nd Phase)' : diffFromMoon === 1 ? 'Setting (3rd Phase)' : 'None';
  const transitSaturnName = `${RASHIS[transitSatSign].name} (${RASHIS[transitSatSign].vedicName})`;

  const yogas: Array<{ name: string; description: string }> = [];
  const jupFromMoon = ((jupiter.rashiIndex - moon.rashiIndex + 12) % 12) + 1;
  if ([1, 4, 7, 10].includes(jupFromMoon))
    yogas.push({ name: 'Gajakesari Yoga', description: 'Jupiter in a Kendra from Moon — classic hallmark of wisdom, respect, and lasting resilience.' });
  if (byKey.Sun.rashiIndex === byKey.Mercury.rashiIndex)
    yogas.push({ name: 'Budhaditya Yoga', description: 'Sun + Mercury unite in one sign — razor-sharp intellect, articulation, and leadership.' });
  if (moon.rashiIndex === mars.rashiIndex)
    yogas.push({ name: 'Chandra-Mangala Yoga', description: 'Moon + Mars conjunction — bold financial drive and gut-level hustle.' });

  const mahapurushaChecks: Array<{ key: PlanetKey; name: string; desc: string }> = [
    { key: 'Mars', name: 'Ruchaka Mahapurusha Yoga', desc: 'Strong Kendra Mars — fearless courage, stamina, and decisive command.' },
    { key: 'Mercury', name: 'Bhadra Mahapurusha Yoga', desc: 'Strong Kendra Mercury — standout communication, wit, and strategy.' },
    { key: 'Jupiter', name: 'Hamsa Mahapurusha Yoga', desc: 'Strong Kendra Jupiter — moral magnetism, mentorship, and expansion.' },
    { key: 'Venus', name: 'Malavya Mahapurusha Yoga', desc: 'Strong Kendra Venus — creative flair, charm, and refined abundance.' },
    { key: 'Saturn', name: 'Shasha Mahapurusha Yoga', desc: 'Strong Kendra Saturn — elite discipline and empire-building grit.' },
  ];
  for (const c of mahapurushaChecks) {
    const p = byKey[c.key];
    if ([1, 4, 7, 10].includes(p.house) && (p.dignity === 'Exalted' || p.dignity === 'Own Sign')) {
      yogas.push({ name: c.name, description: c.desc });
    }
  }
  if (yogas.length === 0) {
    yogas.push({
      name: 'Balanced Graha Spread',
      description: 'Planets distribute energy evenly across houses — making your active Mahadasha lord the main lever of breakthroughs.',
    });
  }

  return {
    manglik: { present: fromLagna || fromMoon, fromLagna, fromMoon, severity: manglikSeverity, marsHouseLagna, marsHouseMoon, cancellations, summary: manglikSummary },
    kaalSarp: {
      present: kaalSarpPresent,
      type: ksType,
      summary: kaalSarpPresent
        ? `All 7 planets sit inside one Rahu–Ketu hemisphere (${ksType}) — intense single-minded drive and sudden karmic turns.`
        : 'Planets span both halves of the Rahu–Ketu axis — no Kaal Sarp Dosha.',
    },
    sadeSati: {
      active: sadePhase !== 'None',
      phase: sadePhase,
      transitSaturnRashi: transitSaturnName,
      summary:
        sadePhase !== 'None'
          ? `Saturn currently transits ${transitSaturnName}, activating your ${sadePhase} of Sade Sati. Steady routines pay off big.`
          : `Saturn is in ${transitSaturnName}, clear of your ${moon.rashi.name} Moon. No Sade Sati active right now.`,
    },
    yogas,
  };
}

export function calculateKundli(
  dateStr: string,
  timeStr: string,
  lat: number,
  lng: number,
  tzOffsetMinutes: number,
  referenceNow: Date = new Date()
): KundliResult {
  const birthUtc = localToUtcDate(dateStr, timeStr, tzOffsetMinutes);
  const ayanamsa = getLahiriAyanamsa(birthUtc);
  const sidAsc = norm360(getTropicalAscendant(birthUtc, lat, lng) - ayanamsa);
  const ascRashiIndex = Math.floor(sidAsc / 30);
  const ascDegInSign = sidAsc - ascRashiIndex * 30;
  const { navamsaRashiIndex: navAscIndex, navamsaPada: navAscPada } = getNavamsa(ascRashiIndex, ascDegInSign);
  const rahuSid = norm360(getMeanRahuTropical(birthUtc) - ayanamsa);
  const ketuSid = norm360(rahuSid + 180);

  const keys: PlanetKey[] = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];
  const planets: PlanetPosition[] = keys.map((key) => {
    const sidLon =
      key === 'Rahu' ? rahuSid : key === 'Ketu' ? ketuSid : norm360(getTropicalLongitude(key, birthUtc) - ayanamsa);
    const rashiIndex = Math.floor(sidLon / 30);
    const degreeInSign = sidLon - rashiIndex * 30;
    const nakSpan = 360 / 27;
    const nakshatraIndex = Math.floor(sidLon / nakSpan);
    const { navamsaRashiIndex } = getNavamsa(rashiIndex, degreeInSign);
    return {
      key,
      name: PLANET_META[key].name,
      hindiName: PLANET_META[key].hindiName,
      short: PLANET_META[key].short,
      longitude: sidLon,
      rashiIndex,
      rashi: RASHIS[rashiIndex],
      degreeInSign,
      degreeFormatted: formatDeg(degreeInSign),
      house: ((rashiIndex - ascRashiIndex + 12) % 12) + 1,
      nakshatraIndex,
      nakshatraName: NAKSHATRAS[nakshatraIndex].name,
      nakshatraLord: NAKSHATRAS[nakshatraIndex].lord,
      pada: Math.floor((sidLon - nakshatraIndex * nakSpan) / (nakSpan / 4)) + 1,
      retrograde: checkRetrograde(key, birthUtc),
      dignity: getDignity(key, rashiIndex),
      navamsaRashiIndex,
      navamsaRashi: RASHIS[navamsaRashiIndex],
      navamsaHouse: ((navamsaRashiIndex - navAscIndex + 12) % 12) + 1,
      navamsaDignity: getDignity(key, navamsaRashiIndex),
      isVargottama: rashiIndex === navamsaRashiIndex,
    };
  });

  const moon = planets.find((p) => p.key === 'Moon')!;
  const sun = planets.find((p) => p.key === 'Sun')!;
  const vargottamaPlanets = planets.filter((p) => p.isVargottama).map((p) => p.key);
  return {
    birthUtc,
    ayanamsa,
    ayanamsaFormatted: formatDeg(ayanamsa),
    ascendantLongitude: sidAsc,
    ascendantRashi: RASHIS[ascRashiIndex],
    ascendantDegreeFormatted: formatDeg(ascDegInSign),
    ascendantNakshatra: NAKSHATRAS[Math.floor(sidAsc / (360 / 27))].name,
    navamsaAscendantRashi: RASHIS[navAscIndex],
    navamsaAscendantPada: navAscPada,
    vargottamaPlanets,
    moonRashi: moon.rashi,
    sunRashi: sun.rashi,
    planets,
    ...buildDashaTimeline(moon.longitude, birthUtc, referenceNow),
    doshas: analyzeDoshasAndYogas(planets, referenceNow),
  };
}

function formatLocalTime(utcDate: Date, tzOffsetMinutes: number): string {
  const d = new Date(utcDate.getTime() + tzOffsetMinutes * 60_000);
  const h24 = d.getUTCHours();
  const m = d.getUTCMinutes();
  return `${String(h24 % 12 || 12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${h24 >= 12 ? 'PM' : 'AM'}`;
}

export function calculatePanchang(dateStr: string, lat: number, lng: number, tzOffsetMinutes: number): PanchangResult {
  const [y, m, d] = dateStr.split('-').map(Number);
  const localMidnightUtc = new Date(Date.UTC(y, m - 1, d, 0, 0, 0) - tzOffsetMinutes * 60_000);
  const observer = new Astronomy.Observer(lat, lng, 0);
  const rise = Astronomy.SearchRiseSet(Astronomy.Body.Sun, observer, 1, localMidnightUtc, 1);
  const set = Astronomy.SearchRiseSet(Astronomy.Body.Sun, observer, -1, localMidnightUtc, 1);
  const sunriseUtc = rise ? rise.date : new Date(localMidnightUtc.getTime() + 6 * 3600_000);
  const sunsetUtc = set ? set.date : new Date(localMidnightUtc.getTime() + 18 * 3600_000);

  const ayan = getLahiriAyanamsa(sunriseUtc);
  const sunTrop = getTropicalLongitude('Sun', sunriseUtc);
  const moonTrop = getTropicalLongitude('Moon', sunriseUtc);
  const sunSid = norm360(sunTrop - ayan);
  const moonSid = norm360(moonTrop - ayan);

  const tithiIndex = Math.floor(norm360(moonTrop - sunTrop) / 12);
  const paksha: 'Shukla Paksha' | 'Krishna Paksha' = tithiIndex < 15 ? 'Shukla Paksha' : 'Krishna Paksha';
  const tithiWithin = tithiIndex % 15;
  const dayDurationMs = sunsetUtc.getTime() - sunriseUtc.getTime();
  const eighthMs = dayDurationMs / 8;
  const dow = new Date(Date.UTC(y, m - 1, d, 12, 0, 0)).getUTCDay();
  const varaNames = ['Ravivar (Sun)', 'Somvar (Mon)', 'Mangalvar (Tue)', 'Budhvar (Wed)', 'Guruvar (Thu)', 'Shukravar (Fri)', 'Shanivar (Sat)'];

  const rahuStart = new Date(sunriseUtc.getTime() + ([8, 2, 7, 5, 6, 4, 3][dow] - 1) * eighthMs);
  const rahuEnd = new Date(rahuStart.getTime() + eighthMs);
  const yamaStart = new Date(sunriseUtc.getTime() + ([5, 4, 3, 2, 1, 7, 6][dow] - 1) * eighthMs);
  const yamaEnd = new Date(yamaStart.getTime() + eighthMs);
  const muhurtaMs = dayDurationMs / 15;
  const abhijitStart = new Date(sunriseUtc.getTime() + 7 * muhurtaMs);
  const abhijitEnd = new Date(abhijitStart.getTime() + muhurtaMs);

  const nowMs = Date.now();
  let liveStatus = 'Clear Window — Good for regular work';
  let liveTone: 'good' | 'caution' | 'neutral' = 'neutral';
  if (nowMs >= rahuStart.getTime() && nowMs <= rahuEnd.getTime()) {
    liveStatus = 'Rahu Kaal Active Right Now — Pause new launches';
    liveTone = 'caution';
  } else if (dow !== 3 && nowMs >= abhijitStart.getTime() && nowMs <= abhijitEnd.getTime()) {
    liveStatus = 'Abhijit Muhurat LIVE — Golden auspicious window!';
    liveTone = 'good';
  }

  return {
    dateLabel: `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${y}`,
    vara: varaNames[dow],
    sunrise: formatLocalTime(sunriseUtc, tzOffsetMinutes),
    sunset: formatLocalTime(sunsetUtc, tzOffsetMinutes),
    tithiName: tithiIndex === 29 ? 'Amavasya' : TITHI_NAMES[tithiWithin],
    paksha,
    tithiNumber: tithiWithin + 1,
    nakshatra: NAKSHATRAS[Math.floor(moonSid / (360 / 27))].name,
    yoga: PANCHANG_YOGAS[Math.floor(norm360(sunSid + moonSid) / (360 / 27))],
    moonSign: `${RASHIS[Math.floor(moonSid / 30)].name} (${RASHIS[Math.floor(moonSid / 30)].vedicName})`,
    sunSign: `${RASHIS[Math.floor(sunSid / 30)].name} (${RASHIS[Math.floor(sunSid / 30)].vedicName})`,
    rahuKaal: `${formatLocalTime(rahuStart, tzOffsetMinutes)} – ${formatLocalTime(rahuEnd, tzOffsetMinutes)}`,
    yamaganda: `${formatLocalTime(yamaStart, tzOffsetMinutes)} – ${formatLocalTime(yamaEnd, tzOffsetMinutes)}`,
    abhijitMuhurat:
      dow === 3
        ? 'Not observed on Wednesdays'
        : `${formatLocalTime(abhijitStart, tzOffsetMinutes)} – ${formatLocalTime(abhijitEnd, tzOffsetMinutes)}`,
    liveStatus,
    liveTone,
  };
}
