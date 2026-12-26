// SPDX-License-Identifier: MIT
import { z } from 'zod/v4';
import {
  isOpaqueHex6,
  isPublicHostname,
  isSafeLocalRelativeAsset,
  isSafeRasterUrl,
  CHANNEL_SLUG_PATTERN,
  isValidOcmeDid,
  normalizeHttpsOrigin,
  normalizeHttpsUrl
} from './runtime.js';

export const PublicHttpsUrlSchema = z
  .string()
  .refine((v) => normalizeHttpsUrl(v) !== null, 'Must be a valid public https:// URL');

export const PublicHttpsOriginSchema = z
  .string()
  .refine((v) => normalizeHttpsOrigin(v) !== null, 'Must be a clean public https:// origin');

export const PublicRasterUrlSchema = z
  .string()
  .refine((v) => isSafeRasterUrl(v), 'Must be a public https:// non-SVG raster URL');

export const OpaqueHex6Schema = z
  .string()
  .refine((v) => isOpaqueHex6(v), 'Must be an opaque #RRGGBB hex color');

const ChannelSlugSchema = z.string().min(1).max(80).regex(new RegExp(CHANNEL_SLUG_PATTERN));

export const OcmeChannelV2Schema = z
  .object({
    id: z.string().min(1).max(128),
    name: z.string().min(1).max(160),
    shortName: z.string().min(1).max(40),
    slug: ChannelSlugSchema.nullable(),
    tagline: z.string().max(200),
    description: z.string().max(500).optional(),
    channelNumber: z.number().int().min(0).max(999_999),
    displayNumber: z.string().min(1).max(24),
    sortOrder: z.number().int().min(0),
    directoryVisibility: z.enum(['public', 'coming_soon', 'unlisted', 'hidden']),
    status: z.string().max(32).optional(),
    category: z.string().max(64).nullable().optional(),
    tags: z.array(z.string().min(1).max(40)).max(24).optional(),
    language: z.string().max(16).nullable().optional(),
    liveState: z
      .object({
        isLive: z.boolean().optional(),
        channelMode: z.string().max(32).optional(),
        lastHeartbeatAt: z.string().max(64).nullable().optional()
      })
      .optional(),
    url: z.union([PublicHttpsUrlSchema, z.literal('')]),
    publicOrigin: PublicHttpsOriginSchema.nullable(),
    broadcasterDid: z.string().max(512),
    hlsUrl: z.union([PublicHttpsUrlSchema, z.literal('')]),
    hlsMasterUrl: z.union([PublicHttpsUrlSchema, z.literal('')]),
    nowPlayingUrl: z.union([PublicHttpsUrlSchema, z.literal('')]),
    tvGuideUrl: z.union([PublicHttpsUrlSchema, z.literal('')]),
    isFeatured: z.boolean(),
    featuredRank: z.number().int().min(1).max(3).nullable(),
    featuredBadge: z.string().max(40).nullable(),
    branding: z.object({
      displayName: z.string().max(160).optional(),
      shortName: z.string().max(40).optional(),
      tagline: z.string().max(200).optional(),
      isFeatured: z.boolean().optional(),
      featuredRank: z.number().int().min(1).max(3).nullable().optional(),
      featuredBadge: z.string().max(40).nullable().optional(),
      logoUrl: PublicRasterUrlSchema.nullable().optional(),
      posterUrl: PublicRasterUrlSchema.nullable().optional(),
      accentColor: OpaqueHex6Schema.nullable().optional(),
      socialLinks: z
        .array(z.object({ platform: z.string().min(1).max(32), url: PublicHttpsUrlSchema }))
        .max(12)
        .optional(),
      originAliases: z.array(PublicHttpsOriginSchema).max(10).optional(),
      placeholder: z.boolean().optional()
    }),
    version: z.number().int().min(1),
    updatedAt: z.string().max(64).optional()
  })
  .superRefine((val, ctx) => {
    if (val.directoryVisibility !== 'coming_soon') {
      if (val.slug === null) {
        ctx.addIssue({
          code: 'custom',
          path: ['slug'],
          message: 'slug is required unless directoryVisibility is coming_soon'
        });
      }
      if (val.publicOrigin === null) {
        ctx.addIssue({
          code: 'custom',
          path: ['publicOrigin'],
          message: 'publicOrigin is required unless directoryVisibility is coming_soon'
        });
      }
      for (const field of ['url', 'hlsUrl', 'hlsMasterUrl', 'nowPlayingUrl', 'tvGuideUrl'] as const) {
        if (val[field] === '') {
          ctx.addIssue({
            code: 'custom',
            path: [field],
            message: `${field} is required unless directoryVisibility is coming_soon`
          });
        }
      }
    }
  });

export const OcmeChannelDirectoryResponseV2Schema = z.object({
  success: z.boolean(),
  channels: z.array(OcmeChannelV2Schema),
  reservations: z
    .array(
      z.object({
        channelNumber: z.number().int().min(1).max(999_999),
        slug: ChannelSlugSchema.optional(),
        label: z.string().max(120).optional(),
        reason: z.string().max(200).optional(),
        reservedFor: z.string().max(120).optional(),
        status: z.string().max(32).optional(),
        createdAt: z.string().max(64).optional()
      })
    )
    .optional(),
  total: z.number().int().min(0),
  page: z.number().int().min(1).optional(),
  limit: z.number().int().min(1).max(1000).optional(),
  cursor: z.string().max(256).nullable().optional(),
  nextCursor: z.string().max(256).nullable().optional(),
  hasMore: z.boolean().optional(),
  generatedAt: z.string().max(64),
  requestId: z.string().max(128).optional()
});

export const OcmePlayerConfigV1Schema = z.object({
  schemaVersion: z.literal(1),
  autoplayPolicy: z.enum(['user-gesture', 'muted-autoplay', 'audible-fallback-muted']),
  defaultSkinId: z.string().regex(/^[a-z0-9-]{2,48}$/),
  castReceiverAppId: z.string().regex(/^[A-F0-9]{8}$/).optional(),
  allowedEmbedOrigins: z.array(PublicHttpsOriginSchema).max(128),
  killSwitch: z.object({
    global: z.boolean(),
    reason: z.string().max(200).optional(),
    disabledChannels: z.array(z.string().max(80)).max(1000).optional(),
    disabledWorks: z.array(z.string().max(512)).max(256).optional(),
    blockedEmbedOrigins: z.array(PublicHttpsOriginSchema).max(128).optional()
  }),
  features: z.object({
    channelSwitcher: z.boolean(),
    pip: z.boolean(),
    airplay: z.boolean(),
    cast: z.boolean(),
    provenanceDrawer: z.boolean(),
    statsHud: z.boolean(),
    commandPalette: z.boolean(),
    webmcp: z.enum(['off', 'readonly', 'transport'])
  }),
  hlsOverrides: z
    .object({
      liveSyncDurationCount: z.number().int().min(2).max(8).optional(),
      liveMaxLatencyDurationCount: z.number().int().min(4).max(16).optional(),
      maxBufferLength: z.number().int().min(10).max(60).optional(),
      maxMaxBufferLength: z.number().int().min(20).max(120).optional(),
      backBufferLength: z.number().int().min(0).max(90).optional(),
      capLevelToPlayerSize: z.boolean().optional(),
      abrEwmaDefaultEstimate: z.number().int().min(250_000).max(15_000_000).optional()
    })
    .strict(),
  telemetryEndpoint: PublicHttpsUrlSchema.nullable()
});

export const OcmePlaybackManifestV1Schema = z.object({
  schemaVersion: z.literal(1),
  kind: z.enum(['live-channel', 'vod-wheel', 'creator-work']),
  authStrategy: z.enum(['public', 'omarchy-sentinel-session', 'cookie-session']),
  status: z.enum(['live', 'vod', 'offline', 'coming_soon', 'preparing']),
  channelNumber: z.number().int().min(1).max(999_999).optional(),
  slug: ChannelSlugSchema.optional(),
  title: z.string().min(1).max(200),
  subtitle: z.string().max(200).optional(),
  sources: z
    .array(
      z.object({
        url: PublicHttpsUrlSchema,
        type: z.enum(['hls', 'mp4', 'm4a', 'opus']),
        mimeType: z.string().max(64).optional(),
        label: z.string().max(48).optional()
      })
    )
    .max(16),
  posterUrl: PublicRasterUrlSchema.optional(),
  artwork: z
    .array(
      z.object({
        src: PublicRasterUrlSchema,
        sizes: z.string().max(32).optional(),
        type: z.string().max(48).optional()
      })
    )
    .max(12)
    .optional(),
  prerollUrl: PublicHttpsUrlSchema.optional(),
  spriteVttUrl: PublicHttpsUrlSchema.optional(),
  captions: z
    .array(
      z.object({
        src: PublicHttpsUrlSchema,
        srclang: z.string().min(2).max(16),
        label: z.string().min(1).max(64),
        default: z.boolean().optional()
      })
    )
    .max(16)
    .optional(),
  peaksUrl: PublicHttpsUrlSchema.optional(),
  telemetryTrackUrl: PublicHttpsUrlSchema.optional(),
  telemetryFormat: z.enum(['ocme-telemetry/v1', 'ocme-telemetry-v1', 'gpx', 'gpmf']).optional(),
  publicMode: z
    .object({
      allowPip: z.boolean().optional(),
      disableDownload: z.boolean().optional(),
      disableStageClickToPlay: z.boolean().optional()
    })
    .optional(),
  provenance: z.object({
    c2paVerificationState: z.enum([
      'verified_cryptographic',
      'registry_attested',
      'self_asserted_unverified',
      'failed',
      'none'
    ]),
    c2paSignerCn: z.string().max(120).optional(),
    c2paClaimGenerator: z.string().max(120).optional(),
    contentDid: z.string().refine(isValidOcmeDid).optional(),
    playlistDid: z.string().refine(isValidOcmeDid).optional(),
    broadcasterDid: z.string().refine(isValidOcmeDid).optional(),
    showrunner: z
      .object({
        name: z.string().min(1).max(120),
        did: z.string().refine(isValidOcmeDid).optional(),
        url: PublicHttpsUrlSchema.optional(),
        didVerified: z.boolean().optional()
      })
      .optional(),
    creators: z.array(
      z.object({
        name: z.string().min(1).max(120),
        did: z.string().refine(isValidOcmeDid).optional(),
        url: PublicHttpsUrlSchema.optional(),
        role: z.string().max(48).optional(),
        itemCount: z.number().int().min(0).optional()
      })
    ),
    splitState: z.enum(['complete', 'unallocated', 'dynamic']),
    splits: z
      .array(
        z.object({
          name: z.string().min(1).max(120),
          role: z.string().min(1).max(48),
          rightsSide: z.enum(['master', 'composition', 'performance', 'unclassified']).optional(),
          shareBps: z.number().int().min(0).max(10000),
          cubiUrl: PublicHttpsUrlSchema.optional()
        })
      )
      .optional()
  })
});

export const OcmeSkinV2Schema = z
  .object({
    schemaVersion: z.literal(2),
    sourceKind: z.enum(['local-package', 'remote-https']),
    id: z.string().regex(/^[a-z0-9-]{2,48}$/),
    name: z.string().min(1).max(80),
    subtitle: z.string().max(140).optional(),
    author: z.string().max(80).optional(),
    core: z.object({
      palette: z.object({
        light: z.boolean(),
        background: OpaqueHex6Schema,
        foreground: OpaqueHex6Schema,
        accent: OpaqueHex6Schema,
        secondary: OpaqueHex6Schema,
        muted: OpaqueHex6Schema,
        red: OpaqueHex6Schema,
        green: OpaqueHex6Schema,
        yellow: OpaqueHex6Schema,
        blue: OpaqueHex6Schema,
        magenta: OpaqueHex6Schema,
        cyan: OpaqueHex6Schema,
        chassis: OpaqueHex6Schema,
        railBg: OpaqueHex6Schema,
        panelBg: OpaqueHex6Schema,
        surfaceHover: OpaqueHex6Schema,
        surfacePressed: OpaqueHex6Schema,
        borderPanel: OpaqueHex6Schema,
        borderIdle: OpaqueHex6Schema,
        inkTitle: OpaqueHex6Schema,
        inkMeta: OpaqueHex6Schema,
        inkDomain: OpaqueHex6Schema,
        accentBright: OpaqueHex6Schema,
        accentDeep: OpaqueHex6Schema
      }),
      typography: z.object({
        displayFamily: z.enum([
          'Inter',
          'Poppins',
          'JetBrains Mono',
          'Space Grotesk',
          'system-ui',
          'ui-monospace'
        ]),
        bodyFamily: z.enum([
          'Inter',
          'Poppins',
          'JetBrains Mono',
          'Space Grotesk',
          'system-ui',
          'ui-monospace'
        ]),
        monoFamily: z.enum([
          'Inter',
          'Poppins',
          'JetBrains Mono',
          'Space Grotesk',
          'system-ui',
          'ui-monospace'
        ])
      }),
      radii: z.object({
        panelPx: z.number().int().min(0).max(28),
        capsulePx: z.number().int().min(0).max(999),
        buttonPx: z.number().int().min(0).max(24)
      }),
      glass: z.object({
        blurPx: z.number().int().min(0).max(32),
        saturatePct: z.number().int().min(100).max(220),
        panelAlpha: z.number().min(0.55).max(0.98),
        specularRimAlpha: z.number().min(0).max(0.45)
      }),
      logoUrl: z.string().optional()
    }),
    extensions: z
      .object({
        omarchyDesktop: z.record(z.string(), z.unknown()).optional()
      })
      .optional()
  })
  .superRefine((val, ctx) => {
    if (val.core.logoUrl) {
      const ok =
        val.sourceKind === 'local-package'
          ? isSafeLocalRelativeAsset(val.core.logoUrl)
          : isSafeRasterUrl(val.core.logoUrl);
      if (!ok) {
        ctx.addIssue({
          code: 'custom',
          message: 'Invalid logoUrl for sourceKind'
        });
      }
    }
    if (val.sourceKind === 'remote-https' && val.extensions?.omarchyDesktop) {
      ctx.addIssue({
        code: 'custom',
        message: 'extensions.omarchyDesktop is only allowed when sourceKind is local-package'
      });
    }
  });

export const OcmePublicTelemetryV1Schema = z
  .object({
    schemaVersion: z.literal(1),
    event: z.enum(['startup', 'rebuffer', 'stall', 'error', 'zap', 'heartbeat']),
    surfaceMode: z.enum(['cinema', 'hero-ambient', 'embed', 'mini-dock', 'audio-card']),
    targetType: z.enum(['channel', 'work']),
    targetId: z.string().regex(/^[a-zA-Z0-9._:-]{1,128}$/),
    playerVersion: z.string().regex(/^[a-zA-Z0-9._-]{1,32}$/),
    startupMs: z.number().int().min(0).max(120_000).optional(),
    rebufferCount: z.number().int().min(0).max(1000).optional(),
    stalledMs: z.number().int().min(0).max(600_000).optional(),
    bitrateKbps: z.number().int().min(0).max(100_000).optional(),
    errorCategory: z.enum(['network', 'media', 'auth', 'manifest', 'ssrf', 'unknown']).optional()
  })
  .strict();

export { isPublicHostname };
