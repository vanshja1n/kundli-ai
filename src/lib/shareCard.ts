import type { KundliResult } from './vedicEngine';
import { getArchetype } from './panditRules';

function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, w, h, radius);
  } else {
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }
}

function drawFittedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  weight: string,
  family: string,
  maxSize: number,
  minSize: number,
  maxWidth: number
) {
  let size = maxSize;
  while (size > minSize) {
    ctx.font = `${weight} ${size}px ${family}`;
    if (ctx.measureText(text).width <= maxWidth) break;
    size -= 2;
  }
  ctx.font = `${weight} ${size}px ${family}`;
  let output = text;
  if (ctx.measureText(output).width > maxWidth) {
    while (output.length > 3 && ctx.measureText(`${output}…`).width > maxWidth) {
      output = output.slice(0, -1);
    }
    output = `${output}…`;
  }
  ctx.fillText(output, x, y);
}

export async function downloadCosmicCardPng(kundli: KundliResult, userName: string) {
  try {
    if (typeof document !== 'undefined' && document.fonts) {
      await Promise.allSettled([
        document.fonts.ready,
        document.fonts.load('800 72px "Fraunces"'),
        document.fonts.load('700 28px "Space Grotesk"'),
        document.fonts.load('500 22px "JetBrains Mono"'),
      ]);
    }
  } catch {
    // Fallback to system serif/sans gracefully
  }

  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1080;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const moon = kundli.planets.find((p) => p.key === 'Moon')!;
  const arch = getArchetype(kundli);
  const displayFamily = '"Fraunces", Georgia, serif';
  const sansFamily = '"Space Grotesk", ui-sans-serif, system-ui, sans-serif';
  const monoFamily = '"JetBrains Mono", ui-monospace, monospace';

  // Background gradient (Cosmic Indigo)
  const bg = ctx.createLinearGradient(0, 0, 1080, 1080);
  bg.addColorStop(0, '#140D26');
  bg.addColorStop(0.55, '#25154A');
  bg.addColorStop(1, '#3D1740');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 1080);

  // Decorative glowing orbs
  const orb1 = ctx.createRadialGradient(900, 160, 20, 900, 160, 320);
  orb1.addColorStop(0, 'rgba(255,184,0,0.38)');
  orb1.addColorStop(1, 'rgba(255,184,0,0)');
  ctx.fillStyle = orb1;
  ctx.fillRect(500, 0, 580, 580);

  const orb2 = ctx.createRadialGradient(180, 920, 20, 180, 920, 340);
  orb2.addColorStop(0, 'rgba(255,90,31,0.35)');
  orb2.addColorStop(1, 'rgba(255,90,31,0)');
  ctx.fillStyle = orb2;
  ctx.fillRect(0, 540, 580, 540);

  // Outer bold gold rounded frame
  ctx.strokeStyle = '#FFB800';
  ctx.lineWidth = 6;
  drawRoundRect(ctx, 48, 48, 984, 984, 34);
  ctx.stroke();

  // Top Pill (rounded)
  ctx.fillStyle = '#FF5A1F';
  drawRoundRect(ctx, 92, 94, 412, 54, 27);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 22px ${sansFamily}`;
  ctx.fillText('KUNDLI AI • COSMIC CARD', 120, 129);

  // D-9 Pill on top right
  ctx.fillStyle = 'rgba(255,184,0,0.16)';
  drawRoundRect(ctx, 704, 94, 284, 54, 27);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,184,0,0.65)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#FFB800';
  ctx.font = `700 20px ${monoFamily}`;
  ctx.fillText(`D-9: ${kundli.navamsaAscendantRashi.name}`, 732, 128);

  // Name & Auto-Fitted Archetype Title
  ctx.fillStyle = '#FFB800';
  const chartOwner = userName ? `${userName.toUpperCase()}'S CHART` : 'MY JANAM KUNDLI';
  drawFittedText(ctx, chartOwner, 92, 218, '700', sansFamily, 32, 22, 896);

  ctx.fillStyle = '#FFF9F0';
  drawFittedText(ctx, arch.title, 92, 306, '800', displayFamily, 72, 42, 896);

  ctx.fillStyle = '#E5D4BA';
  const subtitle = `${kundli.ascendantRashi.name} Lagna  •  ${kundli.moonRashi.name} Moon  •  ${moon.nakshatraName} Star`;
  drawFittedText(ctx, subtitle, 92, 368, '500', sansFamily, 27, 19, 896);

  // 4 Rounded Stat Tiles
  const tiles = [
    { k: 'D-1 LAGNA & D-9', v: `${kundli.ascendantRashi.name} / ${kundli.navamsaAscendantRashi.name}` },
    { k: 'MOON RASHI & STAR', v: `${kundli.moonRashi.name} • ${moon.nakshatraName} P${moon.pada}` },
    {
      k: 'ACTIVE MAHADASHA',
      v: `${kundli.currentMahadasha.lord}${kundli.currentAntardasha ? ' / ' + kundli.currentAntardasha.antardashaLord : ''}`,
    },
    { k: 'STANDOUT YOGA', v: kundli.doshas.yogas[0]?.name || 'Balanced Graha Spread' },
  ];

  tiles.forEach((t, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = 92 + col * 460;
    const y = 432 + row * 198;

    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    drawRoundRect(ctx, x, y, 436, 168, 22);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,184,0,0.6)';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#FFB800';
    ctx.font = `700 19px ${sansFamily}`;
    ctx.fillText(t.k, x + 28, y + 54);

    ctx.fillStyle = '#FFFFFF';
    drawFittedText(ctx, t.v, x + 28, y + 114, '700', displayFamily, 31, 20, 380);
  });

  // Bottom bar
  ctx.fillStyle = '#FFB800';
  drawFittedText(
    ctx,
    `Power Day: ${arch.luckyDay}   •   Palette: ${arch.luckyColor}`,
    92,
    894,
    '700',
    sansFamily,
    26,
    18,
    896
  );

  ctx.fillStyle = 'rgba(255,249,240,0.68)';
  drawFittedText(
    ctx,
    'Calculated 100% in-browser • Lahiri Ayanamsa • Kundli AI',
    92,
    974,
    '500',
    monoFamily,
    22,
    16,
    896
  );

  const link = document.createElement('a');
  link.download = `${(userName || 'my').toLowerCase().replace(/[^a-z0-9]+/g, '-')}-kundli-ai-card.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
