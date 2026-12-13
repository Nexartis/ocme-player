// SPDX-License-Identifier: MIT

const HEX6_RE = /^#[0-9a-fA-F]{6}$/;

export function isOpaqueHex6(value: unknown): value is string {
  return typeof value === 'string' && HEX6_RE.test(value.trim());
}

export function parseOpaqueHex6(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (HEX6_RE.test(trimmed)) return trimmed.toLowerCase();
  // Expand #RGB to #RRGGBB if passed from external channel branding
  if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) {
    const r = trimmed[1]!;
    const g = trimmed[2]!;
    const b = trimmed[3]!;
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }
  return null;
}

function hexToRgb(hex6: string): [number, number, number] {
  const clean = hex6.slice(1);
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16)
  ];
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return `#${clamp(r)}${clamp(g)}${clamp(b)}`;
}

function channelLum(c255: number): number {
  const s = c255 / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

export function relativeLuminance(hex6: string): number {
  const [r, g, b] = hexToRgb(hex6);
  return 0.2126 * channelLum(r) + 0.7152 * channelLum(g) + 0.0722 * channelLum(b);
}

export function contrastRatio(hexA: string, hexB: string): number {
  const la = relativeLuminance(hexA);
  const lb = relativeLuminance(hexB);
  const lighter = Math.max(la, lb);
  const darker = Math.min(la, lb);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Clamps an arbitrary channel accent color so it meets minimum WCAG contrast
 * against a dark Liquid Glass surface (default #090a10, ratio >= 4.5).
 */
export function clampAccentForDarkSurface(
  rawHex: string,
  surfaceHex = '#090a10',
  minRatio = 4.5
): string {
  const parsed = parseOpaqueHex6(rawHex) ?? '#818cf8';
  const bg = parseOpaqueHex6(surfaceHex) ?? '#090a10';
  if (contrastRatio(parsed, bg) >= minRatio) return parsed;

  const [sr, sg, sb] = hexToRgb(parsed);
  const target: [number, number, number] = [244, 246, 251]; // #f4f6fb
  for (let step = 1; step <= 40; step++) {
    const t = step / 40;
    const candidate = rgbToHex(
      sr + (target[0] - sr) * t,
      sg + (target[1] - sg) * t,
      sb + (target[2] - sb) * t
    );
    if (contrastRatio(candidate, bg) >= minRatio) {
      return candidate;
    }
  }
  return '#818cf8';
}

export function pickContrastingInk(bgHex: string): '#090b10' | '#f3f5f8' {
  const parsed = parseOpaqueHex6(bgHex) ?? '#818cf8';
  const darkInk = '#090b10';
  const lightInk = '#f3f5f8';
  return contrastRatio(parsed, darkInk) >= contrastRatio(parsed, lightInk) ? darkInk : lightInk;
}
