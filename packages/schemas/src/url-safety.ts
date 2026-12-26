// SPDX-License-Identifier: MIT

const BLOCKED_BASES = [
  'localhost',
  'localhost.localdomain',
  'ip6-localhost',
  'ip6-loopback',
  'metadata.goog',
  'metadata.google.internal',
  'instance-data',
  '169.254.169.254',
  '100.100.100.200',
  'nip.io',
  'sslip.io',
  'localtest.me',
  'xip.io',
  'lvh.me',
  'vcap.me',
  'traefik.me',
  'localh.st',
  'local',
  'internal',
  'localdomain',
  'arpa'
];

const NUMERIC_OR_HEX_LABEL_RE = /^(?:\d+|0x[0-9a-f]+|0[0-7]+)$/i;
const CONTROL_OR_SPACE_RE = /[\u0000-\u001f\u007f\s]/;
const DID_RE = /^did:(?:ocme|webvh|web):[A-Za-z0-9._:-]{3,512}$/;
export const CHANNEL_SLUG_PATTERN = '^[a-z0-9-]{1,80}$';
const SLUG_RE = new RegExp(CHANNEL_SLUG_PATTERN);
const LOCAL_ASSET_RE = /^[a-zA-Z0-9._/-]+$/;

function isIpOrNumericHost(host: string): boolean {
  if (host.includes('[') || host.includes(']') || host.includes(':')) return true;
  const labels = host.split('.');
  if (labels.some((l) => l.length === 0)) return true;
  if (labels.every((l) => NUMERIC_OR_HEX_LABEL_RE.test(l))) return true;
  if (/^\d+$/.test(host)) return true;
  return false;
}

export function isPublicHostname(rawHost: string): boolean {
  if (typeof rawHost !== 'string') return false;
  const host = rawHost.trim().replace(/\.+$/, '').toLowerCase();
  if (!host || host.length > 253) return false;
  if (CONTROL_OR_SPACE_RE.test(host)) return false;
  if (/[^\x21-\x7e]/.test(host)) return false;
  if (host.includes('*') || host.includes('xn--')) return false;
  if (isIpOrNumericHost(host)) return false;

  const labels = host.split('.');
  if (labels.length < 2) return false;
  const tld = labels[labels.length - 1] ?? '';
  if (!/^[a-z]{2,}$/.test(tld)) return false;

  if (BLOCKED_BASES.some((b) => host === b || host.endsWith(`.${b}`))) return false;

  return true;
}

export interface NormalizeUrlOptions {
  requireOriginOnly?: boolean;
  allowLocalDev?: boolean;
}

export function normalizeHttpsUrl(raw: unknown, options: NormalizeUrlOptions = {}): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 2048 || CONTROL_OR_SPACE_RE.test(trimmed)) return null;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  const isLocalDevHttp =
    options.allowLocalDev === true &&
    (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
    (parsed.hostname === '127.0.0.1' || parsed.hostname === 'localhost');

  if (!isLocalDevHttp) {
    if (parsed.protocol !== 'https:') return null;
    if (parsed.username !== '' || parsed.password !== '') return null;
    if (parsed.port !== '' && parsed.port !== '443') return null;

    const rawAuthorityMatch = /^https:\/\/([^/?#]+)/i.exec(trimmed);
    if (!rawAuthorityMatch) return null;
    const rawAuthority = rawAuthorityMatch[1] ?? '';
    if (rawAuthority.includes('@')) return null;
    const rawHost = rawAuthority.replace(/:\d+$/, '').toLowerCase();
    if (!isPublicHostname(rawHost) || !isPublicHostname(parsed.hostname)) return null;

    // Never allow internal registry service-binding paths on public player metadata
    if (
      parsed.hostname.endsWith('.ocmeregistry.com') &&
      (parsed.pathname.startsWith('/service-binding') || parsed.pathname.startsWith('/internal'))
    ) {
      return null;
    }
  } else {
    if (parsed.username !== '' || parsed.password !== '') return null;
  }

  if (options.requireOriginOnly) {
    if (parsed.hash !== '' || parsed.search !== '' || (parsed.pathname !== '/' && parsed.pathname !== '')) {
      return null;
    }
    return parsed.origin;
  }

  return parsed.toString();
}

export function normalizeHttpsOrigin(raw: unknown, allowLocalDev = false): string | null {
  return normalizeHttpsUrl(raw, { requireOriginOnly: true, allowLocalDev });
}

export function isSafeRasterUrl(raw: unknown, allowLocalDev = false): boolean {
  const normalized = normalizeHttpsUrl(raw, { allowLocalDev });
  if (!normalized) return false;
  const pathname = new URL(normalized).pathname.toLowerCase();
  if (pathname.endsWith('.svg') || pathname.endsWith('.svgz')) return false;
  return true;
}

export function isSafeLocalRelativeAsset(raw: unknown): boolean {
  if (typeof raw !== 'string') return false;
  const v = raw.trim();
  if (!v || v.length > 256 || !LOCAL_ASSET_RE.test(v)) return false;
  if (v.startsWith('/') || v.startsWith('./') === false && v.includes('//')) return false;
  if (v.includes('..') || v.includes(':')) return false;
  return true;
}

export function isValidOcmeDid(raw: unknown): raw is string {
  if (typeof raw !== 'string') return false;
  if (raw.includes('..') || raw.includes('%') || raw.includes('/') || raw.includes('\\')) return false;
  return DID_RE.test(raw);
}

export function isValidChannelSlug(raw: unknown): raw is string {
  return typeof raw === 'string' && SLUG_RE.test(raw);
}
