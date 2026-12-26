// SPDX-License-Identifier: MIT
import { asObj, cleanStr, pickEnum } from './helpers.js';
import { isValidChannelNumber } from './channel.js';
import { isSafeRasterUrl, isValidChannelSlug, isValidOcmeDid, normalizeHttpsUrl } from './url-safety.js';

export type ManifestKind = 'live-channel' | 'vod-wheel' | 'creator-work';
export type AuthStrategy = 'public' | 'omarchy-sentinel-session' | 'cookie-session';
export type MediaSourceType = 'hls' | 'mp4' | 'm4a' | 'opus';
export type C2paVerificationState =
  | 'verified_cryptographic'
  | 'registry_attested'
  | 'self_asserted_unverified'
  | 'failed'
  | 'none';
export type SplitState = 'complete' | 'unallocated' | 'dynamic';
export type PlaybackStatusState = 'live' | 'vod' | 'offline' | 'coming_soon' | 'preparing';
export type TelemetryFormat = 'ocme-telemetry/v1' | 'ocme-telemetry-v1' | 'gpx' | 'gpmf';

export interface OcmeManifestArtwork {
  src: string;
  sizes?: string;
  type?: string;
}

export interface OcmeManifestSource {
  url: string;
  type: MediaSourceType;
  mimeType?: string;
  label?: string;
}

export interface OcmeCaptionTrack {
  src: string;
  srclang: string;
  label: string;
  default?: boolean;
}

export interface OcmeSplitParticipant {
  name: string;
  role: string;
  rightsSide?: 'master' | 'composition' | 'performance' | 'unclassified';
  shareBps: number;
  cubiUrl?: string;
}

export interface OcmeProvenanceSummary {
  c2paVerificationState: C2paVerificationState;
  c2paSignerCn?: string;
  c2paClaimGenerator?: string;
  contentDid?: string;
  playlistDid?: string;
  broadcasterDid?: string;
  showrunner?: {
    name: string;
    did?: string;
    url?: string;
    didVerified?: boolean;
  };
  creators: {
    name: string;
    did?: string;
    url?: string;
    role?: string;
    itemCount?: number;
  }[];
  splitState: SplitState;
  splits?: OcmeSplitParticipant[];
}

export interface OcmeEpgProgramItem {
  title: string;
  creatorName?: string;
  showName?: string;
  showrunnerName?: string;
  contentDid?: string;
  startedAt?: string;
  endsAt?: string;
  startTimeMs?: number;
  endTimeMs?: number;
  durationSeconds?: number;
}

export interface OcmePlaybackManifestV1 {
  schemaVersion: 1;
  kind: ManifestKind;
  authStrategy: AuthStrategy;
  status: PlaybackStatusState;
  channelNumber?: number;
  slug?: string;
  title: string;
  subtitle?: string;
  sources: OcmeManifestSource[];
  posterUrl?: string;
  artwork?: OcmeManifestArtwork[];
  prerollUrl?: string;
  spriteVttUrl?: string;
  captions?: OcmeCaptionTrack[];
  peaksUrl?: string;
  telemetryTrackUrl?: string;
  telemetryFormat?: TelemetryFormat;
  publicMode?: {
    allowPip?: boolean;
    disableDownload?: boolean;
    disableStageClickToPlay?: boolean;
  };
  provenance: OcmeProvenanceSummary;
  epg?: {
    nowPlaying?: OcmeEpgProgramItem;
    upcoming: OcmeEpgProgramItem[];
  };
}

export function normalizeMimeType(mime?: string | null): string | undefined {
  if (!mime || typeof mime !== 'string') return undefined;
  const clean = mime.trim().toLowerCase();
  if (clean === 'video/quicktime') return 'video/mp4';
  return clean;
}

/**
 * C2PA Honesty Adapter: maps origin-supplied Creator / Registry flags to the
 * player's strict 4-tier + none verification state.
 * Creator 'verified' ALWAYS maps to 'registry_attested', never 'verified_cryptographic'.
 * Never infers C2PA verification from DID presence alone.
 */
export function mapOriginC2paStatus(
  originStatus: unknown,
  source: 'cryptographic-player' | 'registry' | 'creator-self-reported' = 'registry'
): C2paVerificationState {
  if (typeof originStatus !== 'string') return 'none';
  const s = originStatus.trim().toLowerCase();
  if (s === 'failed' || s === 'invalid') return 'failed';
  if (s === 'verified_cryptographic') {
    return source === 'cryptographic-player' ? 'verified_cryptographic' : 'self_asserted_unverified';
  }
  if (s === 'registry_attested' || s === 'verified') {
    return source === 'registry' || source === 'cryptographic-player'
      ? 'registry_attested'
      : 'self_asserted_unverified';
  }
  if (s === 'self_asserted' || s === 'self_asserted_unverified' || s === 'detected') {
    return 'self_asserted_unverified';
  }
  return 'none';
}

export interface RawSplitInput {
  name?: unknown;
  creatorName?: unknown;
  role?: unknown;
  rightsSide?: unknown;
  shares?: unknown;
  shareBps?: unknown;
  sharePercent?: unknown;
  cubiUrl?: unknown;
  creatorCubiUrl?: unknown;
  // Intentionally ignored PII fields if present in raw input:
  creatorEmail?: unknown;
  email?: unknown;
  stripeAccountId?: unknown;
  walletAddress?: unknown;
}

export function normalizeAndValidateSplits(
  rawSplits: readonly RawSplitInput[],
  options: { splitState?: SplitState; shareScale?: 100 | 10000; allowLocalDev?: boolean } = {}
): { splitState: SplitState; splits: OcmeSplitParticipant[]; valid: boolean; reason?: string } {
  const scale = options.shareScale === 100 ? 100 : 10000;
  const allowLocalDev = options.allowLocalDev === true;

  const splits: OcmeSplitParticipant[] = [];
  for (const item of rawSplits) {
    const obj = asObj(item);
    if (!obj) continue;
    const name = cleanStr(obj.name ?? obj.creatorName, 120);
    if (!name) continue;

    const role = cleanStr(obj.role, 48) || 'contributor';
    const rs =
      obj.rightsSide === 'master' ||
      obj.rightsSide === 'composition' ||
      obj.rightsSide === 'performance' ||
      obj.rightsSide === 'unclassified'
        ? obj.rightsSide
        : undefined;

    let bps = 0;
    if (typeof obj.shareBps === 'number' && Number.isFinite(obj.shareBps)) {
      bps = Math.round(obj.shareBps);
    } else if (typeof obj.shares === 'number' && Number.isFinite(obj.shares)) {
      bps = scale === 100 ? Math.round(obj.shares * 100) : Math.round(obj.shares);
    } else if (typeof obj.sharePercent === 'number' && Number.isFinite(obj.sharePercent)) {
      bps = Math.round(obj.sharePercent * 100);
    }
    if (bps < 0 || bps > 10000) {
      return { splitState: 'unallocated', splits: [], valid: false, reason: 'split_bps_out_of_range' };
    }

    const cubiUrl =
      normalizeHttpsUrl(obj.cubiUrl ?? obj.creatorCubiUrl, { allowLocalDev }) ?? undefined;

    splits.push({
      name,
      role,
      ...(rs ? { rightsSide: rs } : {}),
      shareBps: bps,
      ...(cubiUrl ? { cubiUrl } : {})
    });
  }

  const targetState = options.splitState ?? (splits.length > 0 ? 'complete' : 'unallocated');
  if (targetState !== 'complete') {
    return { splitState: targetState, splits, valid: true };
  }
  if (splits.length === 0) {
    return { splitState: 'unallocated', splits: [], valid: false, reason: 'empty_complete_splits' };
  }

  // Validate 10,000 bps per rightsSide pool when pools exist (or total when unclassified)
  const poolSums = new Map<string, number>();
  for (const s of splits) {
    const key = s.rightsSide ?? 'default';
    poolSums.set(key, (poolSums.get(key) ?? 0) + s.shareBps);
  }
  for (const [pool, sum] of poolSums) {
    if (sum !== 10000) {
      return {
        splitState: 'unallocated',
        splits,
        valid: false,
        reason: `split_pool_${pool}_sum_${sum}_expected_10000`
      };
    }
  }

  return { splitState: 'complete', splits, valid: true };
}

export function parseOcmePlaybackManifestV1(
  raw: unknown,
  options: { allowLocalDev?: boolean } = {}
): OcmePlaybackManifestV1 | null {
  const r = asObj(raw);
  if (!r) return null;
  const allowLocalDev = options.allowLocalDev === true;
  const u = (v: unknown) => normalizeHttpsUrl(v, { allowLocalDev }) ?? undefined;

  const kind = pickEnum(r.kind, ['live-channel', 'vod-wheel', 'creator-work'] as const, 'live-channel');
  const authStrategy = pickEnum(
    r.authStrategy,
    ['public', 'omarchy-sentinel-session', 'cookie-session'] as const,
    'public'
  );
  const status = pickEnum(
    r.status,
    ['live', 'vod', 'offline', 'coming_soon', 'preparing'] as const,
    kind === 'live-channel' ? 'live' : 'vod'
  );

  const title = cleanStr(r.title, 200);
  if (!title) return null;
  // Never turn a long or malformed identity into a different, valid target.
  if (r.slug != null && !isValidChannelSlug(r.slug)) return null;
  // V2 directories use zero for unnumbered rows. V1 manifests omit the number.
  if (r.channelNumber != null && r.channelNumber !== 0 && !isValidChannelNumber(r.channelNumber)) return null;

  const rawSources = Array.isArray(r.sources) ? r.sources : [];
  const sources: OcmeManifestSource[] = [];
  for (const s of rawSources) {
    const so = asObj(s);
    if (!so) continue;
    const url = normalizeHttpsUrl(so.url, { allowLocalDev });
    if (!url) continue;
    const type = pickEnum(
      so.type,
      ['hls', 'mp4', 'm4a', 'opus'] as const,
      url.includes('.m3u8') ? 'hls' : 'mp4'
    );
    sources.push({
      url,
      type,
      mimeType: normalizeMimeType(typeof so.mimeType === 'string' ? so.mimeType : undefined),
      label: cleanStr(so.label, 48) || undefined
    });
  }

  const pRaw = asObj(r.provenance) ?? {};
  const splitRes = Array.isArray(pRaw.splits)
    ? normalizeAndValidateSplits(pRaw.splits as RawSplitInput[], {
        splitState:
          pRaw.splitState === 'complete' ||
          pRaw.splitState === 'unallocated' ||
          pRaw.splitState === 'dynamic'
            ? pRaw.splitState
            : undefined,
        allowLocalDev
      })
    : {
        splitState: (kind === 'live-channel' ? 'dynamic' : 'unallocated') as SplitState,
        splits: [],
        valid: true
      };

  const c2paState = pickEnum(
    pRaw.c2paVerificationState,
    ['verified_cryptographic', 'registry_attested', 'self_asserted_unverified', 'failed', 'none'] as const,
    'none'
  );

  const d = (v: unknown) => (isValidOcmeDid(v) ? v : undefined);
  const creators = Array.isArray(pRaw.creators)
    ? pRaw.creators
        .map((c) => {
          const co = asObj(c);
          if (!co) return null;
          const name = cleanStr(co.name, 120);
          if (!name) return null;
          return {
            name,
            did: d(co.did),
            url: u(co.url),
            role: cleanStr(co.role, 48) || undefined,
            itemCount: typeof co.itemCount === 'number' ? co.itemCount : undefined
          };
        })
        .filter((c): c is NonNullable<typeof c> => Boolean(c))
    : [];

  const showrunnerRaw = asObj(pRaw.showrunner);

  const provenance: OcmeProvenanceSummary = {
    c2paVerificationState: c2paState,
    c2paSignerCn: cleanStr(pRaw.c2paSignerCn, 120) || undefined,
    c2paClaimGenerator: cleanStr(pRaw.c2paClaimGenerator, 120) || undefined,
    contentDid: d(pRaw.contentDid),
    playlistDid: d(pRaw.playlistDid),
    broadcasterDid: d(pRaw.broadcasterDid),
    showrunner:
      showrunnerRaw && cleanStr(showrunnerRaw.name, 120)
        ? {
            name: cleanStr(showrunnerRaw.name, 120),
            did: d(showrunnerRaw.did),
            url: u(showrunnerRaw.url),
            didVerified: Boolean(showrunnerRaw.didVerified)
          }
        : undefined,
    creators,
    splitState: splitRes.splitState,
    splits: splitRes.splits
  };

  const pubRaw = asObj(r.publicMode);
  const epgRaw = asObj(r.epg);

  return {
    schemaVersion: 1,
    kind,
    authStrategy,
    status,
    channelNumber: r.channelNumber || undefined,
    slug: r.slug ?? undefined,
    title,
    subtitle: cleanStr(r.subtitle, 200) || undefined,
    sources,
    posterUrl: isSafeRasterUrl(r.posterUrl, allowLocalDev) ? u(r.posterUrl) : undefined,
    artwork: Array.isArray(r.artwork)
      ? r.artwork
          .map((a): OcmeManifestArtwork | null => {
            const ao = asObj(a);
            if (!ao) return null;
            const src = isSafeRasterUrl(ao.src, allowLocalDev) ? u(ao.src) : undefined;
            if (!src) return null;
            const sizes = cleanStr(ao.sizes, 32) || undefined;
            const type = cleanStr(ao.type, 48) || undefined;
            return { src, ...(sizes ? { sizes } : {}), ...(type ? { type } : {}) };
          })
          .filter((a): a is OcmeManifestArtwork => a !== null)
          .slice(0, 12)
      : undefined,
    prerollUrl: u(r.prerollUrl),
    spriteVttUrl: u(r.spriteVttUrl),
    captions: Array.isArray(r.captions)
      ? r.captions
          .map((c): OcmeCaptionTrack | null => {
            const co = asObj(c);
            if (!co) return null;
            const src = u(co.src);
            const srclang = cleanStr(co.srclang, 16);
            const label = cleanStr(co.label, 64);
            return src && srclang && label
              ? { src, srclang, label, default: Boolean(co.default) }
              : null;
          })
          .filter((c): c is OcmeCaptionTrack => c !== null)
      : undefined,
    peaksUrl: u(r.peaksUrl),
    telemetryTrackUrl: u(r.telemetryTrackUrl),
    telemetryFormat:
      r.telemetryFormat === 'ocme-telemetry/v1' ||
      r.telemetryFormat === 'ocme-telemetry-v1' ||
      r.telemetryFormat === 'gpx' ||
      r.telemetryFormat === 'gpmf'
        ? r.telemetryFormat
        : undefined,
    publicMode: pubRaw
      ? {
          allowPip: typeof pubRaw.allowPip === 'boolean' ? pubRaw.allowPip : true,
          disableDownload: Boolean(pubRaw.disableDownload),
          disableStageClickToPlay: Boolean(pubRaw.disableStageClickToPlay)
        }
      : undefined,
    provenance,
    epg: epgRaw
      ? {
          nowPlaying: epgRaw.nowPlaying as OcmeEpgProgramItem | undefined,
          upcoming: Array.isArray(epgRaw.upcoming)
            ? (epgRaw.upcoming as OcmeEpgProgramItem[])
            : []
        }
      : undefined
  };
}
