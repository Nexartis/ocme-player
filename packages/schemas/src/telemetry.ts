// SPDX-License-Identifier: MIT

export type TelemetryEventType = 'startup' | 'rebuffer' | 'stall' | 'error' | 'zap' | 'heartbeat';
export type TelemetryErrorCategory = 'network' | 'media' | 'auth' | 'manifest' | 'ssrf' | 'unknown';
export type PlayerSurfaceMode = 'cinema' | 'hero-ambient' | 'embed' | 'mini-dock' | 'audio-card';

export interface OcmePublicTelemetryV1 {
  schemaVersion: 1;
  event: TelemetryEventType;
  surfaceMode: PlayerSurfaceMode;
  targetType: 'channel' | 'work';
  targetId: string;
  playerVersion: string;
  startupMs?: number;
  rebufferCount?: number;
  stalledMs?: number;
  bitrateKbps?: number;
  errorCategory?: TelemetryErrorCategory;
}

const VALID_EVENTS = new Set<TelemetryEventType>([
  'startup',
  'rebuffer',
  'stall',
  'error',
  'zap',
  'heartbeat'
]);
const VALID_MODES = new Set<PlayerSurfaceMode>([
  'cinema',
  'hero-ambient',
  'embed',
  'mini-dock',
  'audio-card'
]);
const VALID_ERRS = new Set<TelemetryErrorCategory>([
  'network',
  'media',
  'auth',
  'manifest',
  'ssrf',
  'unknown'
]);

const TARGET_ID_RE = /^[a-zA-Z0-9._:-]{1,128}$/;
const VERSION_RE = /^[a-zA-Z0-9._-]{1,32}$/;

function optBoundedInt(v: unknown, min: number, max: number): number | undefined {
  if (v === undefined) return undefined;
  if (typeof v !== 'number' || !Number.isFinite(v)) return undefined;
  return Math.max(min, Math.min(max, Math.round(v)));
}

export function parseOcmePublicTelemetryV1(raw: unknown): OcmePublicTelemetryV1 | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  // Reject unknown keys to keep strict cardinality & schema firewall
  const allowedKeys = new Set([
    'schemaVersion',
    'event',
    'surfaceMode',
    'targetType',
    'targetId',
    'playerVersion',
    'startupMs',
    'rebufferCount',
    'stalledMs',
    'bitrateKbps',
    'errorCategory'
  ]);
  for (const k of Object.keys(r)) {
    if (!allowedKeys.has(k)) return null;
  }

  if (r.schemaVersion !== 1) return null;
  if (!VALID_EVENTS.has(r.event as TelemetryEventType)) return null;
  if (!VALID_MODES.has(r.surfaceMode as PlayerSurfaceMode)) return null;
  if (r.targetType !== 'channel' && r.targetType !== 'work') return null;
  if (typeof r.targetId !== 'string' || !TARGET_ID_RE.test(r.targetId)) return null;
  if (typeof r.playerVersion !== 'string' || !VERSION_RE.test(r.playerVersion)) return null;
  if (r.errorCategory !== undefined && !VALID_ERRS.has(r.errorCategory as TelemetryErrorCategory)) {
    return null;
  }

  return {
    schemaVersion: 1,
    event: r.event as TelemetryEventType,
    surfaceMode: r.surfaceMode as PlayerSurfaceMode,
    targetType: r.targetType,
    targetId: r.targetId,
    playerVersion: r.playerVersion,
    ...(r.startupMs !== undefined ? { startupMs: optBoundedInt(r.startupMs, 0, 120_000) } : {}),
    ...(r.rebufferCount !== undefined
      ? { rebufferCount: optBoundedInt(r.rebufferCount, 0, 1000) }
      : {}),
    ...(r.stalledMs !== undefined ? { stalledMs: optBoundedInt(r.stalledMs, 0, 600_000) } : {}),
    ...(r.bitrateKbps !== undefined ? { bitrateKbps: optBoundedInt(r.bitrateKbps, 0, 100_000) } : {}),
    ...(r.errorCategory !== undefined
      ? { errorCategory: r.errorCategory as TelemetryErrorCategory }
      : {})
  };
}
