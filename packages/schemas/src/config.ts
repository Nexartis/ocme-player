// SPDX-License-Identifier: MIT
import { asObj, clampInt, cleanStr } from './helpers.js';
import { normalizeHttpsOrigin, normalizeHttpsUrl } from './url-safety.js';

export type AutoplayPolicy = 'user-gesture' | 'muted-autoplay' | 'audible-fallback-muted';
export type WebMcpMode = 'off' | 'readonly' | 'transport';

export interface OcmeHlsOverridesV1 {
  liveSyncDurationCount?: number;
  liveMaxLatencyDurationCount?: number;
  maxBufferLength?: number;
  maxMaxBufferLength?: number;
  backBufferLength?: number;
  capLevelToPlayerSize?: boolean;
  abrEwmaDefaultEstimate?: number;
}

export interface OcmeKillSwitchV1 {
  global: boolean;
  reason?: string;
  disabledChannels?: string[];
  disabledWorks?: string[];
  blockedEmbedOrigins?: string[];
}

export interface OcmePlayerFeaturesV1 {
  channelSwitcher: boolean;
  pip: boolean;
  airplay: boolean;
  cast: boolean;
  provenanceDrawer: boolean;
  statsHud: boolean;
  commandPalette: boolean;
  webmcp: WebMcpMode;
}

export interface OcmePlayerConfigV1 {
  schemaVersion: 1;
  autoplayPolicy: AutoplayPolicy;
  defaultSkinId: string;
  castReceiverAppId?: string;
  allowedEmbedOrigins: string[];
  killSwitch: OcmeKillSwitchV1;
  features: OcmePlayerFeaturesV1;
  hlsOverrides: OcmeHlsOverridesV1;
  telemetryEndpoint: string | null;
}

export const DEFAULT_PLAYER_CONFIG_V1: OcmePlayerConfigV1 = {
  schemaVersion: 1,
  autoplayPolicy: 'audible-fallback-muted',
  defaultSkinId: 'ocme-liquid-glass',
  allowedEmbedOrigins: [],
  killSwitch: {
    global: false,
    disabledChannels: [],
    disabledWorks: [],
    blockedEmbedOrigins: []
  },
  features: {
    channelSwitcher: true,
    pip: true,
    airplay: true,
    cast: true,
    provenanceDrawer: true,
    statsHud: true,
    commandPalette: true,
    webmcp: 'off'
  },
  hlsOverrides: {
    liveSyncDurationCount: 3,
    liveMaxLatencyDurationCount: 10,
    maxBufferLength: 30,
    maxMaxBufferLength: 60,
    backBufferLength: 30,
    capLevelToPlayerSize: true,
    abrEwmaDefaultEstimate: 2_500_000
  },
  telemetryEndpoint: null
};

function cleanStringList(raw: unknown, maxItems = 64, maxLen = 256): string[] {
  if (!Array.isArray(raw)) return [];
  const out: string[] = [];
  for (const item of raw) {
    const cleaned = cleanStr(item, maxLen);
    if (cleaned) out.push(cleaned);
    if (out.length >= maxItems) break;
  }
  return out;
}

export function parseOcmePlayerConfigV1(
  raw: unknown,
  options: { allowLocalDev?: boolean } = {}
): OcmePlayerConfigV1 {
  const r = asObj(raw);
  if (!r) return structuredClone(DEFAULT_PLAYER_CONFIG_V1);
  const allowLocalDev = options.allowLocalDev === true;

  const d = DEFAULT_PLAYER_CONFIG_V1;
  const f = d.features;
  const h = d.hlsOverrides;

  const autoplayPolicy = (
    r.autoplayPolicy === 'user-gesture' || r.autoplayPolicy === 'muted-autoplay'
      ? r.autoplayPolicy
      : d.autoplayPolicy
  ) as AutoplayPolicy;

  const defaultSkinId =
    typeof r.defaultSkinId === 'string' && /^[a-z0-9-]{2,48}$/.test(r.defaultSkinId.trim())
      ? r.defaultSkinId.trim()
      : d.defaultSkinId;

  const allowedEmbedOrigins = Array.isArray(r.allowedEmbedOrigins)
    ? r.allowedEmbedOrigins
        .map((o) => normalizeHttpsOrigin(o, allowLocalDev))
        .filter((o): o is string => Boolean(o))
        .slice(0, 128)
    : [];

  const ksRaw = asObj(r.killSwitch) ?? {};
  const blockedEmbedOrigins = Array.isArray(ksRaw.blockedEmbedOrigins)
    ? ksRaw.blockedEmbedOrigins
        .map((o) => normalizeHttpsOrigin(o, allowLocalDev))
        .filter((o): o is string => Boolean(o))
        .slice(0, 128)
    : [];

  const fRaw = asObj(r.features) ?? {};
  const webmcp: WebMcpMode =
    fRaw.webmcp === 'readonly' || fRaw.webmcp === 'transport' ? fRaw.webmcp : 'off';

  const hRaw = asObj(r.hlsOverrides) ?? {};
  const boolOr = (v: unknown, def: boolean) => (typeof v === 'boolean' ? v : def);

  // Deliberately omit cmcd from hlsOverrides (Round 3 security/cache condition)
  const hlsOverrides: OcmeHlsOverridesV1 = {
    liveSyncDurationCount: clampInt(hRaw.liveSyncDurationCount, 2, 8, h.liveSyncDurationCount!),
    liveMaxLatencyDurationCount: clampInt(
      hRaw.liveMaxLatencyDurationCount,
      4,
      16,
      h.liveMaxLatencyDurationCount!
    ),
    maxBufferLength: clampInt(hRaw.maxBufferLength, 10, 60, h.maxBufferLength!),
    maxMaxBufferLength: clampInt(hRaw.maxMaxBufferLength, 20, 120, h.maxMaxBufferLength!),
    backBufferLength: clampInt(hRaw.backBufferLength, 0, 90, h.backBufferLength!),
    capLevelToPlayerSize: boolOr(hRaw.capLevelToPlayerSize, h.capLevelToPlayerSize!),
    abrEwmaDefaultEstimate: clampInt(
      hRaw.abrEwmaDefaultEstimate,
      250_000,
      15_000_000,
      h.abrEwmaDefaultEstimate!
    )
  };

  const telemetryEndpoint =
    r.telemetryEndpoint == null ? null : normalizeHttpsUrl(r.telemetryEndpoint, { allowLocalDev });

  const rawCastApp = typeof r.castReceiverAppId === 'string' ? r.castReceiverAppId.trim().toUpperCase() : '';
  const castReceiverAppId = /^[A-F0-9]{8}$/.test(rawCastApp) ? rawCastApp : undefined;

  return {
    schemaVersion: 1,
    autoplayPolicy,
    defaultSkinId,
    ...(castReceiverAppId ? { castReceiverAppId } : {}),
    allowedEmbedOrigins,
    killSwitch: {
      global: Boolean(ksRaw.global),
      reason: cleanStr(ksRaw.reason, 200) || undefined,
      disabledChannels: cleanStringList(ksRaw.disabledChannels, 1000, 80),
      disabledWorks: cleanStringList(ksRaw.disabledWorks, 256, 256),
      blockedEmbedOrigins
    },
    features: {
      channelSwitcher: boolOr(fRaw.channelSwitcher, f.channelSwitcher),
      pip: boolOr(fRaw.pip, f.pip),
      airplay: boolOr(fRaw.airplay, f.airplay),
      cast: boolOr(fRaw.cast, f.cast),
      provenanceDrawer: boolOr(fRaw.provenanceDrawer, f.provenanceDrawer),
      statsHud: boolOr(fRaw.statsHud, f.statsHud),
      commandPalette: boolOr(fRaw.commandPalette, f.commandPalette),
      webmcp
    },
    hlsOverrides,
    telemetryEndpoint
  };
}
