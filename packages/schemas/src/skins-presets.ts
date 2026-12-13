// SPDX-License-Identifier: MIT
export { parseOcmeSkinV2, type OcmeSkinV2, type OcmeSkinPaletteV2 } from './skin.js';
import { clampAccentForDarkSurface } from './contrast.js';
import {
  type AllowedSkinFont,
  DEFAULT_PALETTE,
  type OcmeSkinPaletteV2,
  type OcmeSkinV2,
  parseOcmeSkinV2
} from './skin.js';

export function makeBuiltInSkin(
  id: string,
  name: string,
  subtitle: string,
  pal: Partial<OcmeSkinPaletteV2>,
  opts: {
    displayFamily?: AllowedSkinFont;
    bodyFamily?: AllowedSkinFont;
    panelPx?: number;
    capsulePx?: number;
    buttonPx?: number;
    blurPx?: number;
    saturatePct?: number;
    panelAlpha?: number;
    specularRimAlpha?: number;
  } = {}
): OcmeSkinV2 {
  return parseOcmeSkinV2(
    {
      schemaVersion: 2,
      sourceKind: 'remote-https',
      id,
      name,
      subtitle,
      core: {
        palette: { ...DEFAULT_PALETTE, ...pal },
        typography: {
          displayFamily: opts.displayFamily ?? 'Inter',
          bodyFamily: opts.bodyFamily ?? 'Inter',
          monoFamily: 'JetBrains Mono'
        },
        radii: {
          panelPx: opts.panelPx ?? 16,
          capsulePx: opts.capsulePx ?? 999,
          buttonPx: opts.buttonPx ?? 12
        },
        glass: {
          blurPx: opts.blurPx ?? 18,
          saturatePct: opts.saturatePct ?? 160,
          panelAlpha: opts.panelAlpha ?? 0.78,
          specularRimAlpha: opts.specularRimAlpha ?? 0.22
        }
      }
    },
    { enforceSourceKind: 'remote-https' }
  )!;
}

export const BUILT_IN_SKINS: Record<string, OcmeSkinV2> = {
  'ocme-liquid-glass': makeBuiltInSkin(
    'ocme-liquid-glass',
    'OCME Liquid Glass',
    'Refractive cinema glass · dark OLED baseline',
    { accent: '#38bdf8', accentBright: '#7dd3fc', accentDeep: '#0284c7' },
    { panelPx: 18, panelAlpha: 0.76, specularRimAlpha: 0.24 }
  ),
  'aimvc-lunar': makeBuiltInSkin(
    'aimvc-lunar',
    'AIMVC Lunar',
    '24/7 Orbital Broadcast · Omarchy Rocks',
    {
      background: '#090a10',
      panelBg: '#0e101a',
      accent: '#818cf8',
      secondary: '#38bdf8',
      accentBright: '#38bdf8',
      accentDeep: '#6366f1'
    },
    { displayFamily: 'Poppins', bodyFamily: 'Poppins', panelAlpha: 0.76 }
  ),
  'ocme-studio': makeBuiltInSkin(
    'ocme-studio',
    'OCME Studio',
    'High-contrast broadcast paper & vermilion ink',
    {
      background: '#0a0a0a',
      chassis: '#0a0a0a',
      railBg: '#0f0f0f',
      panelBg: '#121212',
      surfaceHover: '#1d1d1d',
      surfacePressed: '#262626',
      borderPanel: '#2e2e2e',
      borderIdle: '#3f3f46',
      accent: '#ff6e48',
      secondary: '#f9f5ee',
      inkTitle: '#ffffff',
      inkMeta: '#d4d4d8',
      inkDomain: '#ff8a6b',
      accentBright: '#ff8a6b',
      accentDeep: '#ff582d'
    },
    {
      displayFamily: 'Space Grotesk',
      panelPx: 0,
      capsulePx: 4,
      buttonPx: 0,
      blurPx: 10,
      saturatePct: 120,
      panelAlpha: 0.9,
      specularRimAlpha: 0.14
    }
  ),
  solunaria: makeBuiltInSkin(
    'solunaria',
    'Solunaria Archive',
    'Celestial obsidian & gilded teal',
    {
      background: '#080a0e',
      chassis: '#080a0e',
      panelBg: '#0f1218',
      foreground: '#f2ead9',
      inkTitle: '#f2ead9',
      accent: '#d4a84b',
      secondary: '#2fa89c',
      accentBright: '#2fa89c',
      accentDeep: '#b88c32'
    },
    { displayFamily: 'Poppins', bodyFamily: 'Poppins', saturatePct: 155 }
  ),
  'channel-brand': makeBuiltInSkin(
    'channel-brand',
    'Channel Brand Adaptive',
    'Auto-adapts to channel accentColor with WCAG contrast clamping',
    { accent: '#e11d48', accentBright: '#fb7185', accentDeep: '#be123c' }
  )
};

export function applyChannelBrandToSkin(baseSkin: OcmeSkinV2, accentHex?: string | null): OcmeSkinV2 {
  if (!accentHex) return baseSkin;
  const clamped = clampAccentForDarkSurface(accentHex, baseSkin.core.palette.panelBg, 4.5);
  return {
    ...baseSkin,
    core: {
      ...baseSkin.core,
      palette: {
        ...baseSkin.core.palette,
        accent: clamped,
        accentBright: clamped,
        inkDomain: clamped
      }
    }
  };
}
