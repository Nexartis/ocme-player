// SPDX-License-Identifier: MIT

export interface SpriteCue {
  startSec: number;
  endSec: number;
  imageUrl: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

function parseVttTimestamp(ts: string): number {
  const parts = ts.trim().split(':');
  if (parts.length === 2) {
    const m = parseFloat(parts[0] ?? '0');
    const s = parseFloat(parts[1] ?? '0');
    return m * 60 + s;
  }
  if (parts.length === 3) {
    const h = parseFloat(parts[0] ?? '0');
    const m = parseFloat(parts[1] ?? '0');
    const s = parseFloat(parts[2] ?? '0');
    return h * 3600 + m * 60 + s;
  }
  return 0;
}

export function parseSpriteVtt(vttText: string, baseUrl: string): SpriteCue[] {
  const cues: SpriteCue[] = [];
  const lines = vttText.replace(/\r/g, '').split('\n');
  let i = 0;
  while (i < lines.length) {
    const line = (lines[i] ?? '').trim();
    if (line.includes('-->')) {
      const [startRaw, endRaw] = line.split('-->');
      const startSec = parseVttTimestamp(startRaw ?? '');
      const endSec = parseVttTimestamp(endRaw ?? '');
      const refLine = (lines[i + 1] ?? '').trim();
      const [rawImg, hashPart] = refLine.split('#xywh=');
      if (rawImg && hashPart) {
        const coords = hashPart.split(',').map((n) => parseInt(n, 10));
        if (coords.length === 4 && coords.every((n) => Number.isFinite(n) && n >= 0)) {
          let imageUrl = rawImg;
          try {
            imageUrl = new URL(rawImg, baseUrl).toString();
          } catch {
            // Keep raw only if valid relative
          }
          cues.push({
            startSec,
            endSec,
            imageUrl,
            x: coords[0]!,
            y: coords[1]!,
            w: coords[2]!,
            h: coords[3]!
          });
        }
      }
      i += 2;
      continue;
    }
    i++;
  }
  return cues;
}

export function findSpriteCueAt(cues: readonly SpriteCue[], timeSec: number): SpriteCue | null {
  for (const cue of cues) {
    if (timeSec >= cue.startSec && timeSec < cue.endSec) return cue;
  }
  return cues[cues.length - 1] ?? null;
}

export function clampTooltipLeftPx(
  hoverRatio: number,
  containerWidthPx: number,
  tooltipWidthPx: number,
  marginPx = 8
): number {
  const rawCenter = Math.max(0, Math.min(1, hoverRatio)) * containerWidthPx;
  const half = tooltipWidthPx / 2;
  const minLeft = marginPx;
  const maxLeft = Math.max(marginPx, containerWidthPx - tooltipWidthPx - marginPx);
  return Math.max(minLeft, Math.min(maxLeft, rawCenter - half));
}
