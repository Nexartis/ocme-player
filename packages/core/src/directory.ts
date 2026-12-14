// SPDX-License-Identifier: MIT
import {
  DEFAULT_PLAYER_CONFIG_V1,
  type OcmeChannelV2,
  type OcmeEpgProgramItem,
  type OcmePlaybackManifestV1,
  type OcmePlayerConfigV1,
  isPlayableChannel,
  mapOriginC2paStatus,
  normalizeAndValidateSplits,
  normalizeHttpsUrl,
  parseOcmeChannelV2,
  parseOcmePlayerConfigV1,
  sortOcmeChannels
} from '@ocme/player-schemas/runtime';

export interface BootstrapPayload {
  channels: OcmeChannelV2[];
  config: OcmePlayerConfigV1;
  tvGuideBySlug: Record<string, { nowPlaying?: OcmeEpgProgramItem; upcoming: OcmeEpgProgramItem[] }>;
  etag?: string;
}

export interface NowPlayingFetchResult {
  nowPlaying?: OcmeEpgProgramItem;
  upcoming: OcmeEpgProgramItem[];
  provenance?: OcmePlaybackManifestV1['provenance'];
  channelMode?: string;
  isGoLive?: boolean;
}

export async function fetchBootstrap(
  endpointUrl: string,
  options: { etag?: string; allowLocalDev?: boolean; signal?: AbortSignal } = {}
): Promise<BootstrapPayload | null> {
  const safeUrl = normalizeHttpsUrl(endpointUrl, { allowLocalDev: options.allowLocalDev === true });
  if (!safeUrl) return null;

  const headers: Record<string, string> = { Accept: 'application/json' };
  if (options.etag) headers['If-None-Match'] = options.etag;

  const res = await fetch(safeUrl, { headers, signal: options.signal });
  if (res.status === 304) return null;
  if (!res.ok) throw new Error(`Bootstrap HTTP ${res.status}`);

  const json = (await res.json()) as Record<string, unknown>;
  const rawChannels = Array.isArray(json.channels) ? json.channels : [];
  const channels = sortOcmeChannels(
    rawChannels
      .map((c) => parseOcmeChannelV2(c, { allowLocalDev: options.allowLocalDev }))
      .filter((c): c is OcmeChannelV2 => Boolean(c))
  );
  const config = json.config
    ? parseOcmePlayerConfigV1(json.config, { allowLocalDev: options.allowLocalDev })
    : structuredClone(DEFAULT_PLAYER_CONFIG_V1);

  const tvGuideBySlug: BootstrapPayload['tvGuideBySlug'] = {};
  if (json.tvGuideBySlug && typeof json.tvGuideBySlug === 'object') {
    for (const [slug, val] of Object.entries(json.tvGuideBySlug as Record<string, unknown>)) {
      if (!val || typeof val !== 'object') continue;
      const entry = val as Record<string, unknown>;
      tvGuideBySlug[slug] = {
        nowPlaying: entry.nowPlaying as OcmeEpgProgramItem | undefined,
        upcoming: Array.isArray(entry.upcoming) ? (entry.upcoming as OcmeEpgProgramItem[]) : []
      };
    }
  }

  return {
    channels,
    config,
    tvGuideBySlug,
    etag: res.headers.get('ETag') ?? undefined
  };
}

export function channelToManifest(
  ch: OcmeChannelV2,
  guide?: { nowPlaying?: OcmeEpgProgramItem; upcoming: OcmeEpgProgramItem[] }
): OcmePlaybackManifestV1 {
  const playable = isPlayableChannel(ch);
  const status =
    ch.directoryVisibility === 'coming_soon'
      ? 'coming_soon'
      : !playable
        ? 'offline'
        : 'live';

  return {
    schemaVersion: 1,
    kind: 'live-channel',
    authStrategy: 'public',
    status,
    channelNumber: ch.channelNumber,
    slug: ch.slug ?? undefined,
    title: guide?.nowPlaying?.title || ch.name,
    subtitle: ch.tagline,
    sources: playable && ch.hlsMasterUrl ? [{ url: ch.hlsMasterUrl, type: 'hls', label: 'Live HLS' }] : [],
    posterUrl: ch.branding.posterUrl ?? undefined,
    provenance: {
      c2paVerificationState: 'none',
      contentDid: guide?.nowPlaying?.contentDid || undefined,
      broadcasterDid: ch.broadcasterDid || undefined,
      creators: [],
      splitState: 'dynamic',
      splits: []
    },
    epg: guide
  };
}

export async function fetchChannelNowPlaying(
  channel: OcmeChannelV2,
  options: { allowLocalDev?: boolean; signal?: AbortSignal } = {}
): Promise<NowPlayingFetchResult | null> {
  const safeUrl = normalizeHttpsUrl(channel.nowPlayingUrl, {
    allowLocalDev: options.allowLocalDev === true
  });
  if (!safeUrl) return null;

  const res = await fetch(safeUrl, { headers: { Accept: 'application/json' }, signal: options.signal });
  if (!res.ok) return null;
  const data = (await res.json()) as Record<string, unknown>;

  const curSlot =
    data.currentSlot && typeof data.currentSlot === 'object'
      ? (data.currentSlot as Record<string, unknown>)
      : null;
  const nextSlot =
    data.nextSlot && typeof data.nextSlot === 'object'
      ? (data.nextSlot as Record<string, unknown>)
      : null;
  const curItem =
    data.currentItem && typeof data.currentItem === 'object'
      ? (data.currentItem as Record<string, unknown>)
      : null;
  const attr =
    data.attribution && typeof data.attribution === 'object'
      ? (data.attribution as Record<string, unknown>)
      : null;

  const programItems = Array.isArray(data.currentProgram)
    ? (data.currentProgram as Record<string, unknown>[])
    : Array.isArray(attr?.programItems)
      ? (attr.programItems as Record<string, unknown>[])
      : [];

  const firstProg = programItems[0];
  const resolvedContentDid =
    (typeof firstProg?.contentDid === 'string' && firstProg.contentDid) ||
    (typeof curItem?.contentDid === 'string' && curItem.contentDid) ||
    (typeof curItem?.mediaDid === 'string' && curItem.mediaDid) ||
    undefined;

  const nowPlaying: OcmeEpgProgramItem = {
    title:
      (typeof firstProg?.title === 'string' && firstProg.title) ||
      (typeof curItem?.title === 'string' && curItem.title) ||
      (typeof curSlot?.broadcastTitle === 'string' && curSlot.broadcastTitle) ||
      channel.name,
    creatorName:
      (typeof firstProg?.creatorName === 'string' && firstProg.creatorName) ||
      (typeof curItem?.creatorName === 'string' && curItem.creatorName) ||
      undefined,
    showName: typeof curSlot?.broadcastTitle === 'string' ? curSlot.broadcastTitle : undefined,
    startedAt: typeof curSlot?.startTime === 'string' ? curSlot.startTime : undefined,
    endsAt: typeof curSlot?.endTime === 'string' ? curSlot.endTime : undefined,
    startTimeMs: typeof curSlot?.startTimeMs === 'number' ? curSlot.startTimeMs : undefined,
    endTimeMs: typeof curSlot?.endTimeMs === 'number' ? curSlot.endTimeMs : undefined,
    durationSeconds:
      typeof curSlot?.durationSeconds === 'number' ? curSlot.durationSeconds : undefined,
    contentDid: resolvedContentDid
  };

  const upcoming: OcmeEpgProgramItem[] = nextSlot
    ? [
        {
          title:
            (typeof nextSlot.broadcastTitle === 'string' && nextSlot.broadcastTitle) || 'Up Next',
          startedAt: typeof nextSlot.startTime === 'string' ? nextSlot.startTime : undefined
        }
      ]
    : [];

  let provenance: OcmePlaybackManifestV1['provenance'] | undefined;
  if (attr) {
    const sr =
      attr.showrunner && typeof attr.showrunner === 'object'
        ? (attr.showrunner as Record<string, unknown>)
        : null;
    const rawCreators = Array.isArray(attr.creators) ? (attr.creators as Record<string, unknown>[]) : [];
    const rawSplits = Array.isArray(firstProg?.splitContributors)
      ? (firstProg.splitContributors as Record<string, unknown>[])
      : [];
    const splitRes = normalizeAndValidateSplits(rawSplits, {
      splitState: rawSplits.length > 0 ? 'complete' : 'dynamic',
      shareScale: 100,
      allowLocalDev: options.allowLocalDev
    });

    // Strictly map C2PA only if explicitly attested; never infer from contentDid presence
    const c2paState = mapOriginC2paStatus(firstProg?.c2paStatus, 'registry');

    provenance = {
      c2paVerificationState: c2paState,
      contentDid: resolvedContentDid,
      playlistDid: typeof attr.playlistDid === 'string' ? attr.playlistDid : undefined,
      broadcasterDid: channel.broadcasterDid || undefined,
      showrunner:
        sr && typeof sr.name === 'string'
          ? {
              name: sr.name,
              did: typeof sr.showrunnerDid === 'string' ? sr.showrunnerDid : undefined,
              url: normalizeHttpsUrl(sr.url, { allowLocalDev: options.allowLocalDev }) ?? undefined,
              didVerified: Boolean(sr.showrunnerDid)
            }
          : undefined,
      creators: rawCreators
        .map((c) =>
          typeof c.name === 'string'
            ? {
                name: c.name,
                did: typeof c.creatorDid === 'string' ? c.creatorDid : undefined,
                url: normalizeHttpsUrl(c.cubiUrl, { allowLocalDev: options.allowLocalDev }) ?? undefined,
                role: typeof c.role === 'string' ? c.role : undefined,
                itemCount: typeof c.itemCount === 'number' ? c.itemCount : undefined
              }
            : null
        )
        .filter((c): c is NonNullable<typeof c> => Boolean(c)),
      splitState: splitRes.splitState,
      splits: splitRes.splits
    };
  } else if (resolvedContentDid) {
    provenance = {
      c2paVerificationState: 'none',
      contentDid: resolvedContentDid,
      broadcasterDid: channel.broadcasterDid || undefined,
      creators: [],
      splitState: 'dynamic',
      splits: []
    };
  }

  return {
    nowPlaying,
    upcoming,
    provenance,
    channelMode: typeof data.channelMode === 'string' ? data.channelMode : undefined,
    isGoLive: Boolean(data.goLive)
  };
}

export function computeEpgLagSec(playingDateMs: number | null, nowMs = Date.now()): number {
  if (!playingDateMs || !Number.isFinite(playingDateMs)) return 0;
  return Math.max(0, Math.round((nowMs - playingDateMs) / 1000));
}
