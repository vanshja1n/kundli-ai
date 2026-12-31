import { RASHIS, type KundliResult, type PlanetPosition } from './vedicEngine';

export type ChartType = 'd1' | 'd9';

function formatPlanetToken(p: PlanetPosition, chartType: ChartType): string {
  const retro = p.retrograde && p.key !== 'Rahu' && p.key !== 'Ketu' ? '*' : '';
  const varg = chartType === 'd9' && p.isVargottama ? '✦' : '';
  return `${p.short}${retro}${varg}`;
}

function groupByHouse(kundli: KundliResult, chartType: ChartType): Record<number, string[]> {
  const map: Record<number, string[]> = {};
  for (let h = 1; h <= 12; h++) map[h] = [];
  for (const p of kundli.planets) {
    const house = chartType === 'd9' ? p.navamsaHouse : p.house;
    map[house].push(formatPlanetToken(p, chartType));
  }
  return map;
}

function groupByRashi(kundli: KundliResult, chartType: ChartType): Record<number, string[]> {
  const map: Record<number, string[]> = {};
  for (let r = 0; r < 12; r++) map[r] = [];
  const ascIdx = chartType === 'd9' ? kundli.navamsaAscendantRashi.index : kundli.ascendantRashi.index;
  map[ascIdx].push('ASC');
  for (const p of kundli.planets) {
    const rashiIdx = chartType === 'd9' ? p.navamsaRashiIndex : p.rashiIndex;
    map[rashiIdx].push(formatPlanetToken(p, chartType));
  }
  return map;
}

function formatPlanetLines(list: string[], narrow: boolean): { lines: string[]; fontSize: number } {
  if (list.length === 0) return { lines: [], fontSize: 12 };
  const perLine = narrow ? 2 : 3;
  const lines: string[] = [];
  for (let i = 0; i < list.length; i += perLine) {
    lines.push(list.slice(i, i + perLine).join(' '));
  }
  const fontSize = list.length >= 5 ? 9.5 : list.length >= 4 && narrow ? 10 : 12;
  return { lines, fontSize };
}

export function renderNorthIndianSvg(
  kundli: KundliResult,
  activeHouse: number | null = null,
  chartType: ChartType = 'd1'
): string {
  const houses = groupByHouse(kundli, chartType);
  const ascIdx = chartType === 'd9' ? kundli.navamsaAscendantRashi.index : kundli.ascendantRashi.index;
  const lagnaLabel = chartType === 'd9' ? 'D-9 LAGNA' : 'LAGNA';
  const ariaLabel = chartType === 'd9' ? 'North Indian Navamsa D-9 Chart' : 'North Indian Janam Kundli Chart';

  const houseDefs: Array<{
    house: number;
    points: string;
    signPos: [number, number];
    planetPos: [number, number];
    narrow: boolean;
  }> = [
    { house: 1, points: '200,12 300,106 200,200 100,106', signPos: [200, 180], planetPos: [200, 108], narrow: false },
    { house: 2, points: '12,12 200,12 100,106', signPos: [100, 86], planetPos: [100, 44], narrow: true },
    { house: 3, points: '12,12 100,106 12,200', signPos: [76, 108], planetPos: [44, 108], narrow: true },
    { house: 4, points: '100,106 200,200 100,294 12,200', signPos: [174, 204], planetPos: [100, 202], narrow: false },
    { house: 5, points: '12,200 100,294 12,388', signPos: [76, 298], planetPos: [44, 298], narrow: true },
    { house: 6, points: '12,388 100,294 200,388', signPos: [100, 324], planetPos: [100, 360], narrow: true },
    { house: 7, points: '200,200 300,294 200,388 100,294', signPos: [200, 232], planetPos: [200, 300], narrow: false },
    { house: 8, points: '200,388 300,294 388,388', signPos: [300, 324], planetPos: [300, 360], narrow: true },
    { house: 9, points: '388,200 300,294 388,388', signPos: [324, 298], planetPos: [356, 298], narrow: true },
    { house: 10, points: '300,106 388,200 300,294 200,200', signPos: [226, 204], planetPos: [300, 202], narrow: false },
    { house: 11, points: '388,12 300,106 388,200', signPos: [324, 108], planetPos: [356, 108], narrow: true },
    { house: 12, points: '200,12 388,12 300,106', signPos: [300, 86], planetPos: [300, 44], narrow: true },
  ];

  const shapes = houseDefs
    .map((h) => {
      const rashiNum = ((ascIdx + h.house - 1) % 12) + 1;
      const { lines, fontSize } = formatPlanetLines(houses[h.house], h.narrow);
      const isAct = activeHouse === h.house;
      const startY = h.planetPos[1] - ((lines.length - 1) * (fontSize + 2)) / 2;

      return `
        <g class="kundli-house" data-house="${h.house}">
          <polygon
            points="${h.points}"
            fill="${isAct ? 'var(--chart-active)' : 'var(--chart-bg)'}"
            stroke="var(--chart-stroke)"
            stroke-width="${isAct ? '2.5' : '1.6'}"
          />
          <text x="${h.signPos[0]}" y="${h.signPos[1]}" text-anchor="middle" font-size="11" font-weight="700" fill="var(--chart-sign)">${rashiNum}</text>
          ${h.house === 1 ? `<text x="200" y="64" text-anchor="middle" font-size="9.5" font-weight="800" letter-spacing="1.2" fill="var(--accent)">${lagnaLabel}</text>` : ''}
          ${lines
            .map(
              (ln, i) =>
                `<text x="${h.planetPos[0]}" y="${startY + i * (fontSize + 3)}" text-anchor="middle" font-size="${fontSize}" font-weight="700" fill="var(--chart-text)">${ln}</text>`
            )
            .join('')}
        </g>
      `;
    })
    .join('');

  return `
    <svg viewBox="0 0 400 400" class="w-full max-w-[400px] mx-auto select-none" role="img" aria-label="${ariaLabel}">
      <rect x="12" y="12" width="376" height="376" fill="var(--chart-bg)" stroke="var(--chart-stroke)" stroke-width="2.6" rx="8"/>
      ${shapes}
    </svg>
  `;
}

export function renderSouthIndianSvg(
  kundli: KundliResult,
  activeHouse: number | null = null,
  chartType: ChartType = 'd1'
): string {
  const byRashi = groupByRashi(kundli, chartType);
  const ascIdx = chartType === 'd9' ? kundli.navamsaAscendantRashi.index : kundli.ascendantRashi.index;
  const moon = kundli.planets.find((p) => p.key === 'Moon')!;
  const centerTitle = chartType === 'd9' ? 'NAVAMSA (D-9)' : 'RASHI CHAKRA';
  const lagnaName = chartType === 'd9' ? kundli.navamsaAscendantRashi.name : kundli.ascendantRashi.name;
  const moonName = chartType === 'd9' ? moon.navamsaRashi.name : kundli.moonRashi.name;
  const centerSub =
    chartType === 'd9'
      ? `${kundli.vargottamaPlanets.length} Vargottama`
      : `Lahiri ${kundli.ayanamsaFormatted}`;
  const ariaLabel = chartType === 'd9' ? 'South Indian Navamsa D-9 Chart' : 'South Indian Rashi Chart';

  const positions: Array<[number, number]> = [
    [1, 0], [2, 0], [3, 0], [3, 1], [3, 2], [3, 3],
    [2, 3], [1, 3], [0, 3], [0, 2], [0, 1], [0, 0],
  ];

  const cells = positions
    .map(([col, row], rashiIdx) => {
      const x = 12 + col * 94;
      const y = 12 + row * 94;
      const houseNum = ((rashiIdx - ascIdx + 12) % 12) + 1;
      const isAct = activeHouse === houseNum;
      const { lines, fontSize } = formatPlanetLines(byRashi[rashiIdx], true);
      const startY = y + 54 - ((lines.length - 1) * (fontSize + 2)) / 2;

      return `
        <g class="kundli-house" data-house="${houseNum}">
          <rect x="${x}" y="${y}" width="94" height="94" fill="${isAct ? 'var(--chart-active)' : 'var(--chart-bg)'}" stroke="var(--chart-stroke)" stroke-width="${isAct ? '2.4' : '1.6'}"/>
          <text x="${x + 7}" y="${y + 16}" font-size="9.5" font-weight="700" fill="var(--chart-sign)">${RASHIS[rashiIdx].vedicName}</text>
          <text x="${x + 87}" y="${y + 16}" text-anchor="end" font-size="9.5" font-weight="600" fill="var(--ink-muted)">H${houseNum}</text>
          ${lines
            .map(
              (ln, i) =>
                `<text x="${x + 47}" y="${startY + i * (fontSize + 3)}" text-anchor="middle" font-size="${fontSize}" font-weight="700" fill="var(--chart-text)">${ln}</text>`
            )
            .join('')}
        </g>
      `;
    })
    .join('');

  return `
    <svg viewBox="0 0 400 400" class="w-full max-w-[400px] mx-auto select-none" role="img" aria-label="${ariaLabel}">
      <rect x="12" y="12" width="376" height="376" fill="var(--chart-bg)" stroke="var(--chart-stroke)" stroke-width="2.6" rx="8"/>
      ${cells}
      <rect x="106" y="106" width="188" height="188" fill="var(--surface-tint)" stroke="var(--chart-stroke)" stroke-width="1.6"/>
      <text x="200" y="178" text-anchor="middle" font-size="13" font-weight="800" fill="var(--accent)">${centerTitle}</text>
      <text x="200" y="202" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--chart-text)">${chartType === 'd9' ? 'D-9 Lagna' : 'Lagna'}: ${lagnaName}</text>
      <text x="200" y="220" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--chart-text)">${chartType === 'd9' ? 'D-9 Moon' : 'Moon'}: ${moonName}</text>
      <text x="200" y="242" text-anchor="middle" font-size="9.5" fill="var(--ink-muted)">${centerSub}</text>
    </svg>
  `;
}
