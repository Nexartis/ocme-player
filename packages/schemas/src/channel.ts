// SPDX-License-Identifier: MIT
import { asObj, cleanStr } from './helpers.js';
import {
  isSafeRasterUrl,
  isValidChannelSlug,
  normalizeHttpsOrigin,
  normalizeHttpsUrl
} from './url-safety.js';
import { parseOpaqueHex6 } from './contrast.js';

export type OcmeChannelVisibility = 'public' | 'coming_soon' | 'unlisted' | 'hidden';

export interface OcmeChannelStreamOverridesV2 {
  hlsMasterUrl?: string;
  hlsUrl?: string;
  nowPlayingUrl?: string;
  tvGuideUrl?: string;
}

export interface OcmeChannelBrandingV2 {
  displayName?: string;
  shortName?: string;
  tagline?: string;
  isFeatured?: boolean;
  featuredRank?: number | null;
  featuredBadge?: string | null;
  logoUrl?: string | null;
  posterUrl?: string | null;
  accentColor?: string | null;
  socialLinks?: { platform: string; url: string }[];
  originAliases?: string[];
  streamOverrides?: OcmeChannelStreamOverridesV2 | null;
  placeholder?: boolean;
}

export interface OcmeChannelLiveStateV2 {
  isLive?: boolean;
  channelMode?: string;
  lastHeartbeatAt?: string | null;
}

export interface OcmeChannelV2 {
  id: string;
  name: string;
  shortName: string;
  slug: string | null;
  tagline: string;
  description?: string;
  channelNumber: number;
  displayNumber: string;
  sortOrder: number;
  directoryVisibility: OcmeChannelVisibility;
  status?: string;
  category?: string | null;
  tags?: string[];
  language?: string | null;
  liveState?: OcmeChannelLiveStateV2;
  url: string;
  publicOrigin: string | null;
  broadcasterDid: string;
  hlsUrl: string;
  hlsMasterUrl: string;
  nowPlayingUrl: string;
  tvGuideUrl: string;
  isFeatured: boolean;
  featuredRank: number | null;
  featuredBadge: string | null;
  branding: OcmeChannelBrandingV2;
  version: number;
  updatedAt?: string;
}

export interface OcmeChannelReservationV2 {
  channelNumber: number;
  slug?: string;
  label?: string;
  reason?: string;
  reservedFor?: string;
  status?: string;
  createdAt?: string;
}

export interface OcmeChannelDirectoryResponseV2 {
  success: boolean;
  channels: OcmeChannelV2[];
  reservations?: OcmeChannelReservationV2[];
  total: number;
  page?: number;
  limit?: number;
  cursor?: string | null;
  nextCursor?: string | null;
  hasMore?: boolean;
  generatedAt: string;
  requestId?: string;
}

export function formatChannelNumber(num: number): string {
  const n = Math.max(1, Math.min(999_999, Math.trunc(num)));
  return `CH ${String(n).padStart(2, '0')}`;
}

export function isPlayableChannel(ch: OcmeChannelV2): boolean {
  if (ch.directoryVisibility === 'coming_soon' || ch.directoryVisibility === 'hidden') {
    return false;
  }
  const st = (ch.status ?? 'active').toLowerCase();
  if (st === 'inactive' || st === 'draft' || st === 'archived' || st === 'offline') {
    return false;
  }
  return Boolean(ch.hlsMasterUrl || ch.hlsUrl);
}

export function sortOcmeChannels(channels: readonly OcmeChannelV2[]): OcmeChannelV2[] {
  return [...channels].sort((a, b) => {
    if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
    const na = a.channelNumber > 0 ? a.channelNumber : Number.MAX_SAFE_INTEGER;
    const nb = b.channelNumber > 0 ? b.channelNumber : Number.MAX_SAFE_INTEGER;
    if (na !== nb) return na - nb;
    return a.name.localeCompare(b.name);
  });
}

function asVisibility(v: unknown): OcmeChannelVisibility {
  if (v === 'public' || v === 'coming_soon' || v === 'unlisted' || v === 'hidden') return v;
  return 'public';
}

export function parseOcmeChannelV2(
  raw: unknown,
  options: { allowLocalDev?: boolean } = {}
): OcmeChannelV2 | null {
  const r = asObj(raw);
  if (!r) return null;
  const allowLocalDev = options.allowLocalDev === true;
  const u = (v: unknown) => normalizeHttpsUrl(v, { allowLocalDev });
  const o = (v: unknown) => normalizeHttpsOrigin(v, allowLocalDev);

  const visibility = asVisibility(r.directoryVisibility);
  const isComingSoon = visibility === 'coming_soon';

  const id = cleanStr(r.id, 128);
  const name = cleanStr(r.name, 160);
  const slugStr = cleanStr(r.slug, 80).toLowerCase();
  if (slugStr && !isValidChannelSlug(slugStr)) return null;
  const slug: string | null = slugStr || (isComingSoon ? null : '');
  if (!id || !name || (!slug && !isComingSoon)) return null;

  const publicOrigin = o(r.publicOrigin) ?? o(r.url);
  if (!publicOrigin && !isComingSoon) return null;

  const rawBranding = asObj(r.branding) ?? {};
  const rawOverrides = asObj(rawBranding.streamOverrides) ?? {};

  const hlsMasterUrl =
    u(r.hlsMasterUrl) ??
    u(rawOverrides.hlsMasterUrl) ??
    u(r.hlsUrl) ??
    u(rawOverrides.hlsUrl) ??
    (publicOrigin ? `${publicOrigin}/api/hls/channel/master.m3u8` : '');

  const hlsUrl = u(r.hlsUrl) ?? u(rawOverrides.hlsUrl) ?? hlsMasterUrl;
  const nowPlayingUrl =
    u(r.nowPlayingUrl) ??
    u(rawOverrides.nowPlayingUrl) ??
    (publicOrigin ? `${publicOrigin}/api/broadcasts/schedule/weekly/now-playing?source=mini-player` : '');
  const tvGuideUrl =
    u(r.tvGuideUrl) ?? u(rawOverrides.tvGuideUrl) ?? (publicOrigin ? `${publicOrigin}/tv-guide` : '');

  const channelNumber =
    typeof r.channelNumber === 'number' &&
    Number.isInteger(r.channelNumber) &&
    r.channelNumber >= 1 &&
    r.channelNumber <= 999_999
      ? r.channelNumber
      : 0;

  const sortOrder =
    typeof r.sortOrder === 'number' && Number.isInteger(r.sortOrder) ? r.sortOrder : 100;

  const originAliases = Array.isArray(rawBranding.originAliases)
    ? rawBranding.originAliases.map(o).filter((a): a is string => Boolean(a)).slice(0, 10)
    : undefined;

  const socialLinks = Array.isArray(rawBranding.socialLinks)
    ? rawBranding.socialLinks
        .map((s) => {
          const obj = asObj(s);
          if (!obj) return null;
          const platform = cleanStr(obj.platform, 32);
          const url = u(obj.url);
          return platform && url ? { platform, url } : null;
        })
        .filter((s): s is { platform: string; url: string } => Boolean(s))
        .slice(0, 12)
    : undefined;

  const logoUrl = isSafeRasterUrl(rawBranding.logoUrl, allowLocalDev) ? u(rawBranding.logoUrl) : null;
  const posterUrl = isSafeRasterUrl(rawBranding.posterUrl, allowLocalDev) ? u(rawBranding.posterUrl) : null;
  const accentColor = parseOpaqueHex6(rawBranding.accentColor);

  const isFeatured = Boolean(r.isFeatured ?? rawBranding.isFeatured);
  const featuredRankRaw = r.featuredRank ?? rawBranding.featuredRank;
  const featuredRank =
    typeof featuredRankRaw === 'number' &&
    Number.isInteger(featuredRankRaw) &&
    featuredRankRaw >= 1 &&
    featuredRankRaw <= 3
      ? featuredRankRaw
      : null;

  const branding: OcmeChannelBrandingV2 = {
    displayName: cleanStr(rawBranding.displayName, 160) || name,
    shortName: cleanStr(rawBranding.shortName, 40) || cleanStr(r.shortName, 40) || name,
    tagline:
      cleanStr(rawBranding.tagline, 200) ||
      cleanStr(r.tagline, 200) ||
      '24/7 Open Creator Broadcast',
    isFeatured,
    featuredRank,
    featuredBadge: cleanStr(r.featuredBadge ?? rawBranding.featuredBadge, 40) || null,
    logoUrl,
    posterUrl,
    accentColor,
    originAliases,
    socialLinks,
    placeholder: Boolean(rawBranding.placeholder)
  };

  const category =
    r.category === null ? null : cleanStr(r.category, 64) || undefined;
  const tags = Array.isArray(r.tags)
    ? r.tags
        .map((t) => cleanStr(t, 40))
        .filter((t): t is string => Boolean(t))
        .slice(0, 24)
    : undefined;
  const language =
    r.language === null ? null : cleanStr(r.language, 16) || undefined;
  const rawLive = asObj(r.liveState);
  const liveState: OcmeChannelLiveStateV2 | undefined = rawLive
    ? {
        ...(typeof rawLive.isLive === 'boolean' ? { isLive: rawLive.isLive } : {}),
        ...(cleanStr(rawLive.channelMode, 32) ? { channelMode: cleanStr(rawLive.channelMode, 32) } : {}),
        ...(rawLive.lastHeartbeatAt === null
          ? { lastHeartbeatAt: null }
          : cleanStr(rawLive.lastHeartbeatAt, 64)
            ? { lastHeartbeatAt: cleanStr(rawLive.lastHeartbeatAt, 64) }
            : {})
      }
    : undefined;

  return {
    id,
    name,
    shortName: branding.shortName!,
    slug,
    tagline: branding.tagline!,
    description: cleanStr(r.description, 500) || undefined,
    channelNumber,
    displayNumber:
      cleanStr(r.displayNumber, 24) ||
      (channelNumber > 0 ? formatChannelNumber(channelNumber) : 'CH --'),
    sortOrder,
    directoryVisibility: visibility,
    status: cleanStr(r.status, 32) || undefined,
    ...(category !== undefined ? { category } : {}),
    ...(tags ? { tags } : {}),
    ...(language !== undefined ? { language } : {}),
    ...(liveState ? { liveState } : {}),
    url: u(r.url) ?? publicOrigin ?? '',
    publicOrigin,
    broadcasterDid: cleanStr(r.broadcasterDid, 256),
    hlsUrl,
    hlsMasterUrl,
    nowPlayingUrl,
    tvGuideUrl,
    isFeatured,
    featuredRank,
    featuredBadge: branding.featuredBadge ?? null,
    branding,
    version: typeof r.version === 'number' && Number.isInteger(r.version) ? r.version : 1,
    updatedAt: cleanStr(r.updatedAt, 64) || undefined
  };
}
