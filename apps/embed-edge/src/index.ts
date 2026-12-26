// SPDX-License-Identifier: MIT
import { Hono } from 'hono';
import {
  DEFAULT_PLAYER_CONFIG_V1,
  type OcmeChannelV2,
  isSafeRasterUrl,
  isValidChannelSlug,
  isValidOcmeDid,
  normalizeHttpsOrigin,
  normalizeHttpsUrl,
  parseOcmeChannelV2,
  parseOcmePlayerConfigV1,
  sortOcmeChannels
} from '@ocme/player-schemas/runtime';
import { parseOcmePublicTelemetryV1 } from '@ocme/player-schemas/telemetry';
import { ASSET_MANIFEST } from './generated/asset-manifest.js';
import { playbackOptions, playbackQuery } from './playback-options.js';

export interface Env {
  ASSETS?: { fetch(req: Request): Promise<Response> };
  AE?: { writeDataPoint(point: { blobs?: string[]; doubles?: number[]; indexes?: string[] }): void };
  EMBED_CANONICAL_ORIGIN?: string;
  BOOTSTRAP_UPSTREAM_ORIGIN?: string;
  REGISTRY_UPSTREAM_ORIGIN?: string;
  ALLOW_LOCAL_DEV?: string;
}

const KNOWN_CHANNEL_SLUGS = new Set<string>([
  'mvc',
  'dirt-surf-snow',
  'livewell-channel',
  'the-sound-room',
  'solunaria',
  'desert-shack',
  'eacc-tv',
  'ensenada-beach',
  'broadcastcubi-showcase',
  'channel-10'
]);
let hourlySalt = '';
let hourlySaltBucket = 0;
const burstMap = new Map<string, { count: number; windowStart: number }>();

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildStrictCsp(options: { frameAncestors: string; allowLocalDev: boolean }): string {
  const mediaAndConnect = options.allowLocalDev ? "'self' https: http://127.0.0.1:* http://localhost:*" : "'self' https:";
  return [
    "default-src 'none'",
    "script-src 'self'",
    "style-src 'self'",
    "img-src 'self' https:",
    `media-src ${mediaAndConnect} blob:`,
    "worker-src 'self'",
    `connect-src ${mediaAndConnect}`,
    "font-src 'self'",
    "frame-src 'none'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'none'",
    `frame-ancestors ${options.frameAncestors}`
  ].join('; ');
}

function applyEmbedSecurityHeaders(headers: Headers, frameAncestors: string, allowLocalDev: boolean): void {
  headers.set('Content-Security-Policy', buildStrictCsp({ frameAncestors, allowLocalDev }));
  headers.set(
    'Permissions-Policy',
    'camera=(), microphone=(), geolocation=(), payment=(), usb=(), serial=(), hid=(), bluetooth=(), display-capture=(), autoplay=(self), fullscreen=(self), picture-in-picture=(self), encrypted-media=(self)'
  );
  headers.set('Referrer-Policy', 'no-referrer');
  headers.set('Cross-Origin-Resource-Policy', 'cross-origin');
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('X-Robots-Tag', 'noindex, nofollow');
}

async function readBoundedBody(req: Request, maxBytes: number): Promise<string | null> {
  if (!req.body) return '';
  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
    }
  }
  const combined = new Uint8Array(total);
  let offset = 0;
  for (const c of chunks) {
    combined.set(c, offset);
    offset += c.byteLength;
  }
  return new TextDecoder().decode(combined);
}

async function hashIpHourly(ip: string): Promise<string> {
  const bucket = Math.floor(Date.now() / 3_600_000);
  if (bucket !== hourlySaltBucket || !hourlySalt) {
    hourlySaltBucket = bucket;
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    hourlySalt = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
    burstMap.clear();
  }
  const digest = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(`${hourlySalt}:${ip}`)
  );
  return Array.from(new Uint8Array(digest).slice(0, 8), (b) => b.toString(16).padStart(2, '0')).join('');
}

function checkRateLimit(hashedIp: string, limitPerMin = 120): boolean {
  const now = Date.now();
  if (burstMap.size > 5000) burstMap.clear();
  const entry = burstMap.get(hashedIp);
  if (!entry || now - entry.windowStart > 60_000) {
    burstMap.set(hashedIp, { count: 1, windowStart: now });
    return true;
  }
  entry.count++;
  return entry.count <= limitPerMin;
}

export async function fetchBootstrapData(env: Env): Promise<{
  channels: OcmeChannelV2[];
  config: ReturnType<typeof parseOcmePlayerConfigV1>;
  tvGuideBySlug: Record<string, unknown>;
}> {
  const allowLocalDev = env.ALLOW_LOCAL_DEV === '1';
  const bootstrapBase = (env.BOOTSTRAP_UPSTREAM_ORIGIN || 'https://ocmeco.org').replace(/\/+$/, '');
  const registryBase = (env.REGISTRY_UPSTREAM_ORIGIN || 'https://prod.ocmeregistry.com').replace(/\/+$/, '');

  // 1. Prefer canonical ocmeco.org/api/public/player-bootstrap.json when live
  try {
    const res = await fetch(`${bootstrapBase}/api/public/player-bootstrap.json`, {
      signal: AbortSignal.timeout(4000)
    });
    if (res.ok) {
      const data = (await res.json()) as Record<string, unknown>;
      const channels = sortOcmeChannels(
        (Array.isArray(data.channels) ? data.channels : [])
          .map((c) => parseOcmeChannelV2(c, { allowLocalDev }))
          .filter((c): c is OcmeChannelV2 => Boolean(c))
      );
      channels.forEach((c) => {
        if (c.slug) KNOWN_CHANNEL_SLUGS.add(c.slug);
      });
      return {
        channels,
        // First-party reporter settings do not authorize cross-site collection.
        config: { ...parseOcmePlayerConfigV1(data.config, { allowLocalDev }), telemetryEndpoint: null },
        tvGuideBySlug: (data.tvGuideBySlug as Record<string, unknown>) || {}
      };
    }
  } catch {
    // Fallback cleanly below
  }

  // 2. Fallback to ocmeco.org/api/public/channels (or prod.ocmeregistry.com) + /api/public/tv-guide
  let channels: OcmeChannelV2[] = [];
  for (const url of [
    `${bootstrapBase}/api/public/channels?includeComingSoon=1`,
    `${registryBase}/api/public/channels?includeComingSoon=1`
  ]) {
    try {
      const chRes = await fetch(url, { signal: AbortSignal.timeout(4000) });
      if (chRes.ok) {
        const chJson = (await chRes.json()) as { channels?: unknown[] };
        channels = sortOcmeChannels(
          (Array.isArray(chJson.channels) ? chJson.channels : [])
            .map((c) => parseOcmeChannelV2(c, { allowLocalDev }))
            .filter((c): c is OcmeChannelV2 => Boolean(c))
        );
        if (channels.length > 0) break;
      }
    } catch {
      // continue
    }
  }
  channels.forEach((c) => {
    if (c.slug) KNOWN_CHANNEL_SLUGS.add(c.slug);
  });

  const tvGuideBySlug: Record<string, unknown> = {};
  try {
    const tgRes = await fetch(`${bootstrapBase}/api/public/tv-guide`, {
      signal: AbortSignal.timeout(4000)
    });
    if (tgRes.ok) {
      const tgJson = (await tgRes.json()) as { channels?: Record<string, unknown>[] };
      for (const entry of Array.isArray(tgJson.channels) ? tgJson.channels : []) {
        const slug = typeof entry.slug === 'string' ? entry.slug : '';
        if (!slug) continue;
        // Strip buggy tv-guide c2paVerified flag (Board Round 2/3 requirement)
        const np =
          entry.nowPlaying && typeof entry.nowPlaying === 'object'
            ? { ...(entry.nowPlaying as Record<string, unknown>), c2paVerified: undefined }
            : undefined;
        tvGuideBySlug[slug] = {
          nowPlaying: np,
          upcoming: Array.isArray(entry.upcoming) ? entry.upcoming : []
        };
      }
    }
  } catch {
    // ignore tv-guide fallback miss
  }

  return {
    channels,
    config: structuredClone(DEFAULT_PLAYER_CONFIG_V1),
    tvGuideBySlug
  };
}

type CollectionConsent = 'granted' | 'declined' | 'unknown';

// Owner-side decision for this request. Neither v1 JSON nor client headers
// can grant collection. The default Worker has no consent provider.
export interface TelemetryPolicy {
  consent(request: Request): CollectionConsent | Promise<CollectionConsent>;
  // An authenticated synthetic request on an isolated probe deployment.
  // No query string or client-supplied tag is a sufficient decision.
  isSyntheticProbe?(request: Request): boolean;
}

type TelemetryOutcome =
  | 'skipped-consent'
  | 'policy-unavailable'
  | 'sink-unavailable'
  | 'sink-failed'
  | 'submitted';

function telemetryResponse(origin: string, outcome: TelemetryOutcome, probe?: string): Response {
  const submitted = outcome === 'submitted';
  return new Response(null, {
    // Preserve the fire-and-forget v1 contract. A 204 can mean suppression.
    // Only independent readback can establish durable delivery.
    status: submitted || outcome === 'skipped-consent' ? 204 : 503,
    headers: {
      'Cache-Control': 'no-store',
      'Access-Control-Allow-Origin': origin,
      'X-OCME-Telemetry': outcome,
      ...(submitted && probe ? { 'X-OCME-Telemetry-Probe': probe } : {})
    }
  });
}

export function createApp(telemetryPolicy?: TelemetryPolicy) {
  const app = new Hono<{ Bindings: Env }>();

  app.options('*', (c) => {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, HEAD, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Accept, If-None-Match',
        'Access-Control-Max-Age': '86400',
        'Cross-Origin-Resource-Policy': 'cross-origin'
      }
    });
  });

  // 0. Health check
  app.get('/api/health', (c) => {
    const canonicalOrigin = c.env?.EMBED_CANONICAL_ORIGIN || 'https://embed.ocmeco.org';
    return c.json(
      { ok: true, service: 'ocme-embed-edge', canonicalOrigin },
      200,
      { 'Cache-Control': 'no-store' }
    );
  });

  // 1. Studio / Switchboard UI (zero inline CSS/JS)
  app.get('/', (c) => {
    const allowLocalDev = c.env?.ALLOW_LOCAL_DEV === '1';
    const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="ocme-studio-meta" data-worker-path="${escapeHtml(ASSET_MANIFEST.hlsWorker)}" />
  <title>OCME Portable Player — Switchboard &amp; Embed Studio</title>
  <link rel="stylesheet" href="${escapeHtml(ASSET_MANIFEST.studioCss)}" />
</head>
<body>
  <main class="shell">
    <header class="topbar">
      <div class="brand">
        <strong>OCME Portable Player</strong>
        <span class="badge">v0.1.0-beta.1 · Liquid Glass</span>
      </div>
      <span id="studio-status" class="badge">Initializing OCME directory…</span>
    </header>
    <section class="grid">
      <div class="card">
        <div class="stage-wrap">
          <ocme-player id="studio-player" mode="cinema" skin="ocme-liquid-glass" allow-local-dev="${allowLocalDev ? 'true' : 'false'}"></ocme-player>
        </div>
        <div class="row">
          <label class="field">Channel
            <select id="cfg-channel">
              <option value="mvc">CH 01 · The AI Music and Video Channel</option>
              <option value="dirt-surf-snow">CH 02 · Action! Dirt, Surf, Snow</option>
              <option value="livewell-channel">CH 03 · The Live Well Channel</option>
              <option value="the-sound-room">CH 04 · The Sound Room</option>
              <option value="solunaria">CH 05 · The Deep Archive</option>
              <option value="desert-shack">CH 06 · Desert Shack</option>
              <option value="eacc-tv">CH 07 · E/ACC TV</option>
              <option value="ensenada-beach">CH 08 · Ensenada Beach</option>
              <option value="broadcastcubi-showcase">CH 09 · Broadcast Cubi Showcase</option>
              <option value="channel-10">CH 10 · Channel 10</option>
            </select>
          </label>
          <label class="field">Surface Mode
            <select id="cfg-mode">
              <option value="cinema" selected>cinema (Full Theater + Palette)</option>
              <option value="hero-ambient">hero-ambient (Landing Hero)</option>
              <option value="embed">embed (Chromeless Iframe)</option>
              <option value="mini-dock">mini-dock (Floating Dock)</option>
              <option value="audio-card">audio-card (Creator Audio)</option>
            </select>
          </label>
          <label class="field">Verified Skin (OcmeSkinV2)
            <select id="cfg-skin">
              <option value="ocme-liquid-glass" selected>OCME Liquid Glass</option>
              <option value="aimvc-lunar">AIMVC Lunar (Omarchy Rocks)</option>
              <option value="ocme-studio">OCME Studio (High Contrast)</option>
              <option value="solunaria">Solunaria Archive</option>
              <option value="channel-brand">Channel Brand Adaptive</option>
            </select>
          </label>
        </div>
      </div>

      <aside class="card">
        <strong>Central Switchboard &amp; 60-Second Embed Builder</strong>
        <label class="field">Autoplay Policy
          <select id="cfg-autoplay">
            <option value="audible-fallback-muted" selected>audible-fallback-muted</option>
            <option value="muted-autoplay">muted-autoplay</option>
            <option value="user-gesture">user-gesture</option>
          </select>
        </label>
        <div class="toggle-grid">
          <label class="check"><input type="checkbox" id="cfg-switcher" checked /> Channel Switcher</label>
          <label class="check"><input type="checkbox" id="cfg-prov" checked /> Provenance &amp; Splits</label>
          <label class="check"><input type="checkbox" id="cfg-kill" /> Global Kill Switch</label>
        </div>
        <div class="row">
          <button type="button" class="primary" id="copy-iframe">Copy &lt;iframe&gt;</button>
          <button type="button" id="copy-element">Copy &lt;ocme-player&gt;</button>
        </div>
        <div>
          <strong class="snippet-label">1-Line Iframe Embed (oEmbed compatible)</strong>
          <pre id="snippet-iframe" class="code"></pre>
        </div>
        <div>
          <strong class="snippet-label">2-Line Web Component</strong>
          <pre id="snippet-element" class="code"></pre>
        </div>
        <div>
          <strong class="snippet-label">Origin-Pinned SDK (@ocme/player-embed-sdk)</strong>
          <pre id="snippet-sdk" class="code"></pre>
        </div>
      </aside>
    </section>
  </main>
  <script type="module" src="${escapeHtml(ASSET_MANIFEST.studioJs)}"></script>
</body>
</html>`;

    const headers = new Headers({
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=30, stale-while-revalidate=120',
      'CDN-Cache-Control': 'max-age=60, stale-while-revalidate=300'
    });
    applyEmbedSecurityHeaders(headers, "'self'", allowLocalDev);
    return new Response(html, { status: 200, headers });
  });

  // 2. Hardened Channel Embed (/ch/:slugOrNum)
  app.get('/ch/:slugOrNum', (c) => {
    if (!playbackOptions(new URL(c.req.url).searchParams)) {
      return c.json({ error: 'Invalid playback options' }, 400);
    }
    const raw = c.req.param('slugOrNum');
    const isNum = /^\d{1,3}$/.test(raw);
    if (!isNum && !isValidChannelSlug(raw)) {
      return c.json({ error: 'Invalid channel identifier' }, 400);
    }
    const allowLocalDev = c.env?.ALLOW_LOCAL_DEV === '1';
    const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="ocme-embed-meta" data-target-type="channel" data-target-id="${escapeHtml(raw)}" data-allow-local-dev="${allowLocalDev ? '1' : '0'}" data-worker-path="${escapeHtml(ASSET_MANIFEST.hlsWorker)}" />
  <title>OCME Channel ${escapeHtml(raw)}</title>
  <link rel="stylesheet" href="${escapeHtml(ASSET_MANIFEST.embedCss)}" />
</head>
<body>
  <script type="module" src="${escapeHtml(ASSET_MANIFEST.embedBoot)}"></script>
</body>
</html>`;

    const headers = new Headers({
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=30, stale-while-revalidate=120',
      'CDN-Cache-Control': 'max-age=60, stale-while-revalidate=300'
    });
    applyEmbedSecurityHeaders(headers, '*', allowLocalDev);
    return new Response(html, { status: 200, headers });
  });

  // 3. Hardened Work Embed (/w/:did)
  app.get('/w/:did', (c) => {
    if (!playbackOptions(new URL(c.req.url).searchParams)) {
      return c.json({ error: 'Invalid playback options' }, 400);
    }
    const did = c.req.param('did');
    if (!isValidOcmeDid(did)) {
      return c.json({ error: 'Invalid OCME DID' }, 400);
    }
    const allowLocalDev = c.env?.ALLOW_LOCAL_DEV === '1';
    const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="ocme-embed-meta" data-target-type="work" data-target-id="${escapeHtml(did)}" data-allow-local-dev="${allowLocalDev ? '1' : '0'}" data-worker-path="${escapeHtml(ASSET_MANIFEST.hlsWorker)}" />
  <title>OCME Work ${escapeHtml(did)}</title>
  <link rel="stylesheet" href="${escapeHtml(ASSET_MANIFEST.embedCss)}" />
</head>
<body>
  <script type="module" src="${escapeHtml(ASSET_MANIFEST.embedBoot)}"></script>
</body>
</html>`;

    const headers = new Headers({
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=30, stale-while-revalidate=120',
      'CDN-Cache-Control': 'max-age=60, stale-while-revalidate=300'
    });
    applyEmbedSecurityHeaders(headers, '*', allowLocalDev);
    return new Response(html, { status: 200, headers });
  });

  // 4. Hardened oEmbed 1.0
  app.get('/api/oembed', (c) => {
    const rawUrl = c.req.query('url');
    if (!rawUrl) return c.json({ error: 'Missing url parameter' }, 400);

    const allowLocalDev = c.env?.ALLOW_LOCAL_DEV === '1';
    const canonicalOrigin =
      c.env?.EMBED_CANONICAL_ORIGIN || 'https://embed.ocmeco.org';

    let parsed: URL;
    try {
      parsed = new URL(rawUrl);
    } catch {
      return c.json({ error: 'Invalid url' }, 400);
    }

    // Reject userinfo smuggling and non-standard ports
    if (parsed.username !== '' || parsed.password !== '') {
      return c.json({ error: 'Credentials prohibited in oEmbed URL' }, 400);
    }
    if (!allowLocalDev && (parsed.protocol !== 'https:' || (parsed.port !== '' && parsed.port !== '443'))) {
      return c.json({ error: 'oEmbed URL must use HTTPS on standard port' }, 400);
    }
    if (parsed.origin !== canonicalOrigin && !allowLocalDev) {
      return c.json({ error: 'Unsupported oEmbed origin' }, 400);
    }

    const match = /^\/(ch|w)\/([^/]+)$/.exec(parsed.pathname);
    if (!match) return c.json({ error: 'Unsupported oEmbed path' }, 404);
    const kind = match[1]!;
    const target = decodeURIComponent(match[2]!);
    if (kind === 'ch' && !isValidChannelSlug(target) && !/^\d{1,3}$/.test(target)) {
      return c.json({ error: 'Invalid channel slug' }, 400);
    }
    if (kind === 'w' && !isValidOcmeDid(target)) {
      return c.json({ error: 'Invalid work DID' }, 400);
    }

    const maxW = Number(c.req.query('maxwidth'));
    const maxH = Number(c.req.query('maxheight'));
    const width = Number.isFinite(maxW) && maxW > 0 ? Math.min(1920, Math.round(maxW)) : 960;
    const height = Number.isFinite(maxH) && maxH > 0 ? Math.min(1080, Math.round(maxH)) : 540;

    const options = playbackOptions(parsed.searchParams);
    if (!options) return c.json({ error: 'Invalid playback options' }, 400);
    const embedSrc = `${canonicalOrigin}/${kind}/${encodeURIComponent(target)}${playbackQuery(options)}`;
    const thumbCandidate = c.req.query('thumbnail_url');
    const safeThumb =
      thumbCandidate && isSafeRasterUrl(thumbCandidate, allowLocalDev)
        ? normalizeHttpsUrl(thumbCandidate, { allowLocalDev })
        : undefined;

    return new Response(
      JSON.stringify({
        version: '1.0',
        type: 'video',
        provider_name: 'OCME Portable Player',
        provider_url: canonicalOrigin,
        title: `OCME ${kind === 'ch' ? 'Channel' : 'Work'} ${target}`,
        width,
        height,
        ...(safeThumb ? { thumbnail_url: safeThumb, thumbnail_width: 1280, thumbnail_height: 720 } : {}),
        html: `<iframe src="${escapeHtml(embedSrc)}" title="OCME Portable Player" width="${width}" height="${height}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen style="border:0;" loading="lazy"></iframe>`
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Access-Control-Allow-Origin': '*',
          'Cross-Origin-Resource-Policy': 'cross-origin',
          'X-Content-Type-Options': 'nosniff',
          'Cache-Control': 'public, max-age=60, stale-while-revalidate=300',
          'CDN-Cache-Control': 'max-age=60, stale-while-revalidate=300'
        }
      }
    );
  });

  // 5. Cached Bootstrap Projection
  const handleBootstrap = async (c: import('hono').Context<{ Bindings: Env }>) => {
    const data = await fetchBootstrapData(c.env ?? {});
    const body = JSON.stringify({
      success: true,
      schemaVersion: 1,
      ...data
    });
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(body));
    const etag = `"${Array.from(new Uint8Array(digest).slice(0, 8), (b) => b.toString(16).padStart(2, '0')).join('')}"`;

    if (c.req.header('If-None-Match') === etag) {
      return new Response(null, {
        status: 304,
        headers: {
          ETag: etag,
          'Access-Control-Allow-Origin': '*',
          'Cross-Origin-Resource-Policy': 'cross-origin',
          'Cache-Control': 'public, max-age=15, stale-while-revalidate=45',
          'CDN-Cache-Control': 'max-age=15, stale-while-revalidate=45',
          Vary: 'Accept-Encoding'
        }
      });
    }

    return new Response(body, {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        ETag: etag,
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Expose-Headers': 'ETag',
        'Cross-Origin-Resource-Policy': 'cross-origin',
        'Cache-Control': 'public, max-age=15, stale-while-revalidate=45',
        'CDN-Cache-Control': 'max-age=15, stale-while-revalidate=45',
        Vary: 'Accept-Encoding'
      }
    });
  };
  app.get('/api/v1/bootstrap', handleBootstrap);
  app.get('/api/bootstrap.json', handleBootstrap);

  // 6. Non-Settlement QoE Telemetry Sink (Analytics Engine only, zero D1/KV, <= 4 KB)
  app.post('/api/v1/telemetry', async (c) => {
    const allowLocalDev = c.env?.ALLOW_LOCAL_DEV === '1';
    const canonicalOrigin = c.env?.EMBED_CANONICAL_ORIGIN || 'https://embed.ocmeco.org';
    const origin = c.req.header('Origin');
    if (!origin) {
      return c.json({ error: 'Missing Origin' }, 403);
    }
    const safeOrigin = normalizeHttpsOrigin(origin, allowLocalDev);
    if (!safeOrigin || (!allowLocalDev && safeOrigin !== canonicalOrigin)) {
      return c.json({ error: 'Origin not permitted' }, 403);
    }

    const ip = c.req.header('CF-Connecting-IP') || '127.0.0.1';
    const ipHash = await hashIpHourly(ip);
    if (!checkRateLimit(ipHash)) {
      return new Response(null, { status: 429, headers: { 'Cache-Control': 'no-store' } });
    }

    const rawText = await readBoundedBody(c.req.raw, 4096);
    if (rawText === null) {
      return c.json({ error: 'Payload exceeds 4096 bytes' }, 413);
    }

    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(rawText);
    } catch {
      return c.json({ error: 'Invalid JSON' }, 400);
    }

    const telemetry = parseOcmePublicTelemetryV1(parsedJson);
    if (!telemetry) {
      return c.json({ error: 'Invalid telemetry schema' }, 400);
    }

    const optedOut = ['DNT', 'Sec-GPC'].some((name) =>
      c.req.header(name)?.split(',').some((value) => value.trim() === '1')
    );
    if (optedOut || !telemetryPolicy) return telemetryResponse(safeOrigin, 'skipped-consent');
    let isProbe: boolean;
    try {
      if ((await telemetryPolicy.consent(c.req.raw)) !== 'granted') {
        return telemetryResponse(safeOrigin, 'skipped-consent');
      }
      isProbe = telemetryPolicy.isSyntheticProbe?.(c.req.raw) === true;
    } catch {
      return telemetryResponse(safeOrigin, 'policy-unavailable');
    }

    const sink = c.env?.AE;
    if (typeof sink?.writeDataPoint !== 'function') {
      return telemetryResponse(safeOrigin, 'sink-unavailable');
    }

    // No owner-verified public work mapping exists on this route. Keep
    // unverified targets out of the index and free text out of dimension 6.
    const bucketedTarget =
      telemetry.targetType === 'channel' && KNOWN_CHANNEL_SLUGS.has(telemetry.targetId)
        ? telemetry.targetId
        : '__unknown__';
    const version = /^\d{1,3}\.\d{1,3}\.\d{1,3}(?:-(?:alpha|beta|rc)\.\d{1,3})?$/.test(telemetry.playerVersion)
      ? telemetry.playerVersion
      : '__unknown__';
    const probe = isProbe ? crypto.randomUUID() : undefined;
    try {
      await sink.writeDataPoint({
        blobs: [
          telemetry.event,
          telemetry.surfaceMode,
          telemetry.targetType,
          bucketedTarget,
          telemetry.errorCategory ?? 'none',
          version,
          ...(probe ? [probe] : [])
        ],
        doubles: [
          telemetry.startupMs ?? 0,
          telemetry.rebufferCount ?? 0,
          telemetry.stalledMs ?? 0
        ],
        indexes: [bucketedTarget]
      });
    } catch {
      // A failed call can have an unknown outcome. Do not submit a duplicate.
      return telemetryResponse(safeOrigin, 'sink-failed');
    }
    return telemetryResponse(safeOrigin, 'submitted', probe);
  });

  // 7. Static Asset Cache Headers + Fallback
  app.get('/v1/*', async (c) => {
    if (!c.env?.ASSETS) return c.notFound();
    const assetRes = await c.env.ASSETS.fetch(c.req.raw);
    if (!assetRes.ok) return assetRes;
    const headers = new Headers(assetRes.headers);
    const isLoader = c.req.path === '/v1/player.js';
    headers.set(
      'Cache-Control',
      isLoader
        ? 'public, max-age=300, stale-while-revalidate=3600'
        : 'public, max-age=31536000, immutable'
    );
    headers.set('Access-Control-Allow-Origin', '*');
    headers.set('Cross-Origin-Resource-Policy', 'cross-origin');
    headers.set('X-Content-Type-Options', 'nosniff');
    return new Response(assetRes.body, { status: assetRes.status, headers });
  });

  return app;
}

export default createApp();
