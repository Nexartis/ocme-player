// SPDX-License-Identifier: MIT
import { clampAccentForDarkSurface, parseOpaqueHex6 } from './contrast.js';
import { asObj, clampInt, clampNum, cleanStr } from './helpers.js';
import { isSafeLocalRelativeAsset, isSafeRasterUrl, normalizeHttpsUrl } from './url-safety.js';

export type SkinSourceKind = 'local-package' | 'remote-https';
export type AllowedSkinFont =
  | 'Inter'
  | 'Poppins'
  | 'JetBrains Mono'
  | 'Space Grotesk'
  | 'system-ui'
  | 'ui-monospace';

export interface OcmeSkinPaletteV2 {
  light: boolean;
  // Base + ANSI tokens
  background: string;
  foreground: string;
  accent: string;
  secondary: string;
  muted: string;
  red: string;
  green: string;
  yellow: string;
  blue: string;
  magenta: string;
  cyan: string;
  // 12 Omarchy kSurfaceKeys for lossless C++/Qt parity
  chassis: string;
  railBg: string;
  panelBg: string;
  surfaceHover: string;
  surfacePressed: string;
  borderPanel: string;
  borderIdle: string;
  inkTitle: string;
  inkMeta: string;
  inkDomain: string;
  accentBright: string;
  accentDeep: string;
}

export interface OcmeSkinDesktopExtension {
  typography?: {
    heroHeadline?: string;
    heroTagline?: string;
  };
  stage?: {
    backdrop?: string;
    backdropWidth?: number;
    backdropHeight?: number;
    backdropOpacity?: number;
    backdropBiasXLandscape?: number;
    backdropBiasXPortrait?: number;
    backdropBiasY?: number;
    brandMark?: string;
    emblem?: string;
    tvPlacement?: {
      leftLandmark: number;
      rightLandmark: number;
      topLandmark: number;
      perspectiveAngle: number;
      bezelRadius: number;
      ambientSpill: boolean;
    };
    fractal?: {
      enabled: boolean;
      centerX?: number;
      centerY?: number;
      zoom?: number;
      intensity?: number;
    };
    flag?: {
      enabled: boolean;
      art?: string;
      x?: number;
      y?: number;
      width?: number;
      height?: number;
      amplitude?: number;
      speed?: number;
    };
    celestial?: {
      enabled: boolean;
      art?: string;
      x?: number;
      y?: number;
      ringRadius?: number;
      logoWidth?: number;
      logoHeight?: number;
      logoOffsetY?: number;
      starX?: number;
      starY?: number;
      starRadius?: number;
      speed?: number;
    };
  };
  defaultPlayback?: {
    channelId?: string;
    itemId?: string;
    label?: string;
    title?: string;
    creator?: string;
    sourceUri?: string;
    connector?: string;
    durationSec?: number;
  };
}

export interface OcmeSkinV2 {
  schemaVersion: 2;
  sourceKind: SkinSourceKind;
  id: string;
  name: string;
  subtitle?: string;
  author?: string;
  core: {
    palette: OcmeSkinPaletteV2;
    typography: {
      displayFamily: AllowedSkinFont;
      bodyFamily: AllowedSkinFont;
      monoFamily: AllowedSkinFont;
    };
    radii: {
      panelPx: number;
      capsulePx: number;
      buttonPx: number;
    };
    glass: {
      blurPx: number;
      saturatePct: number;
      panelAlpha: number;
      specularRimAlpha: number;
    };
    logoUrl?: string;
  };
  extensions?: {
    omarchyDesktop?: OcmeSkinDesktopExtension;
  };
}

const ALLOWED_FONTS = new Set<AllowedSkinFont>([
  'Inter',
  'Poppins',
  'JetBrains Mono',
  'Space Grotesk',
  'system-ui',
  'ui-monospace'
]);

const BASE_DEFAULT_HEX: Record<string, string> = {
  background: '#090a10',
  foreground: '#f4f6fb',
  accent: '#818cf8',
  secondary: '#38bdf8',
  muted: '#8e96ad',
  red: '#f43f5e',
  green: '#10b981',
  yellow: '#f59e0b',
  blue: '#6366f1',
  magenta: '#c084fc',
  cyan: '#38bdf8',
  chassis: '#090a10',
  railBg: '#0b0d14',
  panelBg: '#0e101a',
  surfaceHover: '#151826',
  surfacePressed: '#1c2033',
  borderPanel: '#1e2235',
  borderIdle: '#2c324d',
  inkTitle: '#f3f5f8',
  inkMeta: '#94a3b8',
  inkDomain: '#818cf8',
  accentBright: '#38bdf8',
  accentDeep: '#6366f1'
};
export const DEFAULT_PALETTE: OcmeSkinPaletteV2 = { light: false, ...BASE_DEFAULT_HEX } as OcmeSkinPaletteV2;

function safeFont(raw: unknown, fallback: AllowedSkinFont): AllowedSkinFont {
  if (typeof raw === 'string' && ALLOWED_FONTS.has(raw.trim() as AllowedSkinFont)) {
    return raw.trim() as AllowedSkinFont;
  }
  return fallback;
}

function safeHex(raw: unknown, fallback: string): string {
  return parseOpaqueHex6(raw) ?? fallback;
}

function sanitizePalette(raw: Record<string, unknown>): OcmeSkinPaletteV2 {
  const light = Boolean(raw.light);
  const bg = safeHex(raw.background, DEFAULT_PALETTE.background);
  const panelBg = safeHex(raw.panelBg, DEFAULT_PALETTE.panelBg);
  const clampDark = (hex: string, min = 4.5) =>
    light ? hex : clampAccentForDarkSurface(hex, panelBg, min);

  const out: Record<string, unknown> = { light };
  for (const [k, def] of Object.entries(DEFAULT_PALETTE)) {
    if (k === 'light') continue;
    out[k] = safeHex(raw[k], k === 'chassis' ? bg : (def as string));
  }
  out.panelBg = panelBg;
  out.accent = clampDark(out.accent as string, 4.5);
  out.secondary = clampDark(out.secondary as string, 3.5);
  out.muted = clampDark(out.muted as string, 4.5);
  out.inkMeta = clampDark(out.inkMeta as string, 4.5);
  out.inkDomain = clampDark(out.inkDomain as string, 4.5);
  out.accentBright = safeHex(raw.accentBright, out.accent as string);
  return out as unknown as OcmeSkinPaletteV2;
}

export function parseOcmeSkinV2(
  raw: unknown,
  options: { allowLocalDev?: boolean; enforceSourceKind?: SkinSourceKind } = {}
): OcmeSkinV2 | null {
  const r = asObj(raw);
  if (!r) return null;
  if (r.schemaVersion !== 2 && r.version !== 2) return null;

  const id = typeof r.id === 'string' && /^[a-z0-9-]{2,48}$/.test(r.id.trim()) ? r.id.trim() : '';
  const name = cleanStr(r.name, 80);
  if (!id || !name) return null;

  const sourceKind: SkinSourceKind =
    options.enforceSourceKind ??
    (r.sourceKind === 'local-package' || r.sourceKind === 'remote-https'
      ? r.sourceKind
      : 'remote-https');

  const coreRaw = asObj(r.core) ?? {};
  const palRaw = asObj(coreRaw.palette) ?? {};
  const typoRaw = asObj(coreRaw.typography) ?? {};
  const radiiRaw = asObj(coreRaw.radii) ?? {};
  const glassRaw = asObj(coreRaw.glass) ?? {};

  let logoUrl: string | undefined;
  if (typeof coreRaw.logoUrl === 'string' && coreRaw.logoUrl.trim()) {
    if (sourceKind === 'local-package') {
      if (isSafeLocalRelativeAsset(coreRaw.logoUrl)) logoUrl = coreRaw.logoUrl.trim();
    } else if (isSafeRasterUrl(coreRaw.logoUrl, options.allowLocalDev === true)) {
      logoUrl = normalizeHttpsUrl(coreRaw.logoUrl, { allowLocalDev: options.allowLocalDev === true }) ?? undefined;
    }
  }

  // Strictly strip extensions.omarchyDesktop when sourceKind !== 'local-package'
  let extensions: OcmeSkinV2['extensions'];
  if (
    sourceKind === 'local-package' &&
    r.extensions &&
    typeof r.extensions === 'object' &&
    (r.extensions as Record<string, unknown>).omarchyDesktop
  ) {
    extensions = {
      omarchyDesktop: (r.extensions as Record<string, unknown>).omarchyDesktop as OcmeSkinDesktopExtension
    };
  }

  return {
    schemaVersion: 2,
    sourceKind,
    id,
    name,
    subtitle: cleanStr(r.subtitle, 140) || undefined,
    author: cleanStr(r.author, 80) || undefined,
    core: {
      palette: sanitizePalette(palRaw),
      typography: {
        displayFamily: safeFont(typoRaw.displayFamily, 'Inter'),
        bodyFamily: safeFont(typoRaw.bodyFamily, 'Inter'),
        monoFamily: safeFont(typoRaw.monoFamily, 'JetBrains Mono')
      },
      radii: {
        panelPx: clampInt(radiiRaw.panelPx, 0, 28, 16),
        capsulePx: clampInt(radiiRaw.capsulePx, 0, 999, 999),
        buttonPx: clampInt(radiiRaw.buttonPx, 0, 24, 12)
      },
      glass: {
        blurPx: clampInt(glassRaw.blurPx, 0, 32, 18),
        saturatePct: clampInt(glassRaw.saturatePct, 100, 220, 160),
        panelAlpha: clampNum(glassRaw.panelAlpha, 0.55, 0.98, 0.78),
        specularRimAlpha: clampNum(glassRaw.specularRimAlpha, 0, 0.45, 0.22)
      },
      ...(logoUrl ? { logoUrl } : {})
    },
    ...(extensions ? { extensions } : {})
  };
}

