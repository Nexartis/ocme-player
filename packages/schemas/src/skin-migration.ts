// SPDX-License-Identifier: MIT
import {
  type AllowedSkinFont,
  type OcmeSkinDesktopExtension,
  type OcmeSkinV2,
  parseOcmeSkinV2
} from './skin.js';

const ALLOWED_FONTS = new Set<AllowedSkinFont>([
  'Inter',
  'Poppins',
  'JetBrains Mono',
  'Space Grotesk',
  'system-ui',
  'ui-monospace'
]);

function safeFont(raw: unknown, fallback: AllowedSkinFont): AllowedSkinFont {
  if (typeof raw === 'string' && ALLOWED_FONTS.has(raw.trim() as AllowedSkinFont)) {
    return raw.trim() as AllowedSkinFont;
  }
  return fallback;
}

/**
 * Pure migrator converting Omarchy Rocks skin.json v1 into OcmeSkinV2 (local-package).
 */
export function migrateSkinV1ToV2(v1Raw: unknown): OcmeSkinV2 | null {
  if (!v1Raw || typeof v1Raw !== 'object') return null;
  const r = v1Raw as Record<string, unknown>;
  if (r.version !== 1) return null;

  const palRaw = r.palette && typeof r.palette === 'object' ? (r.palette as Record<string, unknown>) : {};
  const typoRaw =
    r.typography && typeof r.typography === 'object' ? (r.typography as Record<string, unknown>) : {};
  const stageRaw = r.stage && typeof r.stage === 'object' ? (r.stage as Record<string, unknown>) : undefined;
  const defPlay =
    r.defaultPlayback && typeof r.defaultPlayback === 'object'
      ? (r.defaultPlayback as OcmeSkinDesktopExtension['defaultPlayback'])
      : undefined;

  const candidate = {
    schemaVersion: 2,
    sourceKind: 'local-package',
    id: r.id,
    name: r.name,
    subtitle: r.subtitle,
    author: r.author,
    core: {
      palette: palRaw,
      typography: {
        displayFamily: safeFont(typoRaw.displayFamily, 'Poppins'),
        bodyFamily: safeFont(typoRaw.bodyFamily, 'Poppins'),
        monoFamily: safeFont(typoRaw.monoFamily, 'JetBrains Mono')
      },
      radii: { panelPx: 16, capsulePx: 999, buttonPx: 12 },
      glass: { blurPx: 18, saturatePct: 160, panelAlpha: 0.76, specularRimAlpha: 0.22 }
    },
    extensions: {
      omarchyDesktop: {
        typography: {
          heroHeadline: typeof typoRaw.heroHeadline === 'string' ? typoRaw.heroHeadline : undefined,
          heroTagline: typeof typoRaw.heroTagline === 'string' ? typoRaw.heroTagline : undefined
        },
        ...(stageRaw ? { stage: stageRaw as OcmeSkinDesktopExtension['stage'] } : {}),
        ...(defPlay ? { defaultPlayback: defPlay } : {})
      }
    }
  };

  return parseOcmeSkinV2(candidate, { enforceSourceKind: 'local-package' });
}
