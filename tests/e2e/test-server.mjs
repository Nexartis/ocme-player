#!/usr/bin/env node
import { createServer } from 'node:http';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bundleControlledPlayer } from '../../examples/sveltekit-ssr-smoke/bundle-client.mjs';
import { createApp } from '../../apps/embed-edge/dist/index.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const PUBLIC_DIR = resolve(ROOT, 'apps/embed-edge/public');
const FIXTURES_DIR = resolve(ROOT, 'tests/fixtures/generated');
const PORT = Number(process.env.E2E_PORT || 4173);
const BASE = `http://127.0.0.1:${PORT}`;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.mp4': 'video/mp4',
  '.m4s': 'video/iso.segment',
  '.ts': 'video/mp2t',
  '.m3u8': 'application/vnd.apple.mpegurl',
  '.vtt': 'text/vtt; charset=utf-8',
  '.jpg': 'image/jpeg'
};

const edgeApp = createApp();
let expiringReloadCount = 0;

function makeMockBootstrap() {
  return {
    channels: [
      {
        id: 'ch-mvc',
        name: 'The AI Music and Video Channel',
        shortName: 'MVC',
        slug: 'mvc',
        tagline: 'Channel 1 · Linear Broadcast Test',
        channelNumber: 1,
        displayNumber: 'CH 01',
        sortOrder: 1,
        directoryVisibility: 'public',
        publicOrigin: BASE,
        broadcasterDid: 'did:webvh:prod.ocmeregistry.com:broadcaster:mvc',
        hlsMasterUrl: `${BASE}/fixtures/modeb/master.m3u8`,
        hlsUrl: `${BASE}/fixtures/modeb/master.m3u8`,
        nowPlayingUrl: `${BASE}/mock-now-playing/mvc`,
        tvGuideUrl: `${BASE}/tv-guide`,
        branding: {
          accentColor: '#818cf8',
          posterUrl: `${BASE}/fixtures/poster.jpg`
        },
        version: 1
      },
      {
        id: 'ch-action',
        name: 'Action! Dirt, Surf, Snow',
        shortName: 'Action!',
        slug: 'dirt-surf-snow',
        tagline: 'Channel 2 · Go-Live TS+fMP4 Splice',
        channelNumber: 2,
        displayNumber: 'CH 02',
        sortOrder: 2,
        directoryVisibility: 'public',
        publicOrigin: BASE,
        broadcasterDid: 'did:webvh:prod.ocmeregistry.com:broadcaster:action',
        hlsMasterUrl: `${BASE}/fixtures/golive-splice/master.m3u8`,
        hlsUrl: `${BASE}/fixtures/golive-splice/master.m3u8`,
        nowPlayingUrl: `${BASE}/mock-now-playing/dirt-surf-snow`,
        tvGuideUrl: `${BASE}/tv-guide`,
        branding: {
          accentColor: '#38bdf8',
          posterUrl: `${BASE}/fixtures/poster.jpg`
        },
        version: 1
      },
      {
        id: 'ch-coming',
        name: 'Future Horizon Channel',
        shortName: 'Horizon',
        slug: 'horizon-coming',
        tagline: 'Launching Soon on OCME',
        channelNumber: 3,
        displayNumber: 'CH 03',
        sortOrder: 3,
        directoryVisibility: 'coming_soon',
        publicOrigin: BASE,
        broadcasterDid: 'did:webvh:prod.ocmeregistry.com:broadcaster:horizon',
        hlsMasterUrl: `${BASE}/fixtures/should-never-fetch.m3u8`,
        hlsUrl: `${BASE}/fixtures/should-never-fetch.m3u8`,
        nowPlayingUrl: `${BASE}/mock-now-playing/horizon`,
        tvGuideUrl: `${BASE}/tv-guide`,
        branding: { accentColor: '#f59e0b' },
        version: 1
      }
    ],
    config: {
      schemaVersion: 1,
      autoplayPolicy: 'muted-autoplay',
      defaultSkinId: 'ocme-liquid-glass',
      allowedEmbedOrigins: [BASE],
      killSwitch: { global: false },
      features: {
        channelSwitcher: true,
        pip: true,
        airplay: true,
        provenanceDrawer: true,
        statsHud: true,
        commandPalette: true,
        webmcp: 'off'
      },
      hlsOverrides: { liveSyncDurationCount: 2, maxBufferLength: 12 },
      telemetryEndpoint: `${BASE}/api/v1/telemetry`
    },
    tvGuideBySlug: {
      mvc: {
        nowPlaying: {
          title: 'Neon Orbital Signal',
          creatorName: 'Mindmatrix',
          showName: 'AIMVC Prime',
          startedAt: '18:00',
          endsAt: '19:00',
          startTimeMs: Date.now() - 600_000,
          endTimeMs: Date.now() + 1_200_000
        },
        upcoming: [{ title: 'Midnight Synth Wave', startedAt: '19:00' }]
      },
      'dirt-surf-snow': {
        nowPlaying: {
          title: 'Kranjska Gora Downhill',
          creatorName: 'Loncke Gauthier',
          showName: 'Prime Gravity'
        },
        upcoming: []
      }
    }
  };
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url || '/', BASE);
  const path = url.pathname;

  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, HEAD, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Range, If-None-Match'
    });
    res.end();
    return;
  }

  // Mock upstream bootstrap + now-playing
  if (path === '/mock-upstream/api/public/player-bootstrap.json') {
    res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
    res.end(JSON.stringify(makeMockBootstrap()));
    return;
  }

  if (path.startsWith('/mock-now-playing/')) {
    const slug = path.split('/').pop();
    res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
    res.end(
      JSON.stringify({
        channelMode: 'live',
        isLive: true,
        currentSlot: {
          broadcastTitle: slug === 'mvc' ? 'AIMVC Prime' : 'Prime Gravity',
          startTime: '18:00',
          endTime: '19:00',
          startTimeMs: Date.now() - 600_000,
          endTimeMs: Date.now() + 1_200_000
        },
        nextSlot: { broadcastTitle: 'Up Next Show', startTime: '19:00' },
        currentProgram: [
          {
            contentDid: 'did:webvh:prod.ocmeregistry.com:content:demo1',
            title: slug === 'mvc' ? 'Neon Orbital Signal' : 'Kranjska Gora Downhill',
            creatorName: slug === 'mvc' ? 'Mindmatrix' : 'Loncke Gauthier',
            c2paStatus: 'verified',
            splitContributors: [
              { name: 'Mindmatrix', role: 'primary', sharePercent: 60 },
              { name: 'Showrunner Studio', role: 'curator', sharePercent: 40 }
            ]
          }
        ],
        attribution: {
          showrunner: { name: 'OCME Flagship', url: `${BASE}/` },
          creators: [{ name: 'Mindmatrix', role: 'primary' }],
          programItems: [
            {
              title: 'Neon Orbital Signal',
              c2paStatus: 'verified',
              splitContributors: [
                { name: 'Mindmatrix', role: 'primary', sharePercent: 60 },
                { name: 'Showrunner Studio', role: 'curator', sharePercent: 40 }
              ]
            }
          ]
        }
      })
    );
    return;
  }

  // Simulated 403 stale-segment recovery playlist
  if (path === '/fixtures/expiring/reset') {
    expiringReloadCount = 0;
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true }));
    return;
  }
  if (path === '/fixtures/expiring/playlist.m3u8') {
    expiringReloadCount++;
    const token = expiringReloadCount === 1 ? 'expired' : 'valid';
    res.writeHead(200, {
      'Content-Type': 'application/vnd.apple.mpegurl',
      'Access-Control-Allow-Origin': '*'
    });
    res.end(
      [
        '#EXTM3U',
        '#EXT-X-VERSION:6',
        '#EXT-X-TARGETDURATION:3',
        '#EXT-X-MEDIA-SEQUENCE:0',
        '#EXTINF:2.0,',
        `${BASE}/fixtures/expiring/seg_000.ts?tok=${token}`,
        '#EXTINF:2.0,',
        `${BASE}/fixtures/expiring/seg_001.ts?tok=${token}`,
        '#EXTINF:2.0,',
        `${BASE}/fixtures/expiring/seg_002.ts?tok=${token}`,
        '#EXT-X-ENDLIST'
      ].join('\n')
    );
    return;
  }
  if (path.startsWith('/fixtures/expiring/seg_')) {
    if (url.searchParams.get('tok') === 'expired') {
      res.writeHead(403, { 'Access-Control-Allow-Origin': '*' });
      res.end('Expired signature');
      return;
    }
    const segName = path.split('/').pop();
    const file = resolve(FIXTURES_DIR, 'modeb', segName);
    res.writeHead(200, { 'Content-Type': 'video/mp2t', 'Access-Control-Allow-Origin': '*' });
    res.end(readFileSync(file));
    return;
  }

  // Go-Live TS <-> fMP4 discontinuity splice
  if (path === '/fixtures/golive-splice/master.m3u8') {
    res.writeHead(200, {
      'Content-Type': 'application/vnd.apple.mpegurl',
      'Access-Control-Allow-Origin': '*'
    });
    res.end(
      [
        '#EXTM3U',
        '#EXT-X-VERSION:7',
        '#EXT-X-INDEPENDENT-SEGMENTS',
        '#EXT-X-STREAM-INF:BANDWIDTH=2000000,RESOLUTION=640x360,FRAME-RATE=30,CODECS="avc1.64001f,mp4a.40.2"',
        `${BASE}/fixtures/golive-splice/playlist.m3u8`
      ].join('\n')
    );
    return;
  }
  if (path === '/fixtures/golive-splice/playlist.m3u8') {
    res.writeHead(200, {
      'Content-Type': 'application/vnd.apple.mpegurl',
      'Access-Control-Allow-Origin': '*'
    });
    res.end(
      [
        '#EXTM3U',
        '#EXT-X-VERSION:7',
        '#EXT-X-TARGETDURATION:3',
        '#EXT-X-MEDIA-SEQUENCE:0',
        '#EXTINF:2.0,',
        `${BASE}/fixtures/modeb/seg_000.ts`,
        '#EXT-X-DISCONTINUITY',
        `#EXT-X-MAP:URI="${BASE}/fixtures/golive/init.mp4"`,
        '#EXTINF:2.0,',
        `${BASE}/fixtures/golive/seg_000.m4s`,
        '#EXTINF:2.0,',
        `${BASE}/fixtures/golive/seg_001.m4s`,
        '#EXT-X-ENDLIST'
      ].join('\n')
    );
    return;
  }

  // Serve generated media fixtures
  if (path.startsWith('/fixtures/')) {
    const rel = path.slice('/fixtures/'.length);
    const full = resolve(FIXTURES_DIR, rel);
    if (!full.startsWith(FIXTURES_DIR) || !existsSync(full)) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    const mime = MIME[extname(full)] || 'application/octet-stream';
    res.writeHead(200, {
      'Content-Type': mime,
      'Access-Control-Allow-Origin': '*',
      'Cross-Origin-Resource-Policy': 'cross-origin'
    });
    res.end(readFileSync(full));
    return;
  }

  if (path === '/svelte-harness') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end('<!doctype html><body><script src="/controlled-player.js"></script></body>');
    return;
  }
  if (path === '/controlled-player.js') {
    res.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8' });
    res.end(await bundleControlledPlayer());
    return;
  }

  // Test harness host page for all 5 modes, rem isolation, keyboard scoping, dual audio lock, and iframe SDK
  if (path === '/test-harness') {
    const rootFontSize = url.searchParams.get('rootFontSize') || '16px';
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(`<!doctype html>
<html lang="en" style="font-size:${rootFontSize}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>OCME E2E Test Harness</title>
  <script type="module" src="/v1/player.js"></script>
</head>
<body style="margin:0;background:#090a10;color:#fff;font-family:Inter,sans-serif;">
  <input id="external-input" type="text" aria-label="External Form Input" placeholder="Type here..." />
  <div id="mount" style="padding:12px;">
    <ocme-player id="p1" mode="cinema" skin="ocme-liquid-glass" allow-local-dev="true" bootstrap-url="${BASE}/api/v1/bootstrap" channel="mvc"></ocme-player>
  </div>
  <div id="sdk-box"></div>
</body>
</html>`);
    return;
  }

  // Delegate everything else to apps/embed-edge Hono Worker with ASSETS shim
  const headers = new Headers();
  for (const [k, v] of Object.entries(req.headers)) {
    if (typeof v === 'string') headers.set(k, v);
  }
  const chunks = [];
  for await (const ch of req) chunks.push(ch);
  const body = req.method === 'GET' || req.method === 'HEAD' ? undefined : Buffer.concat(chunks);

  const workerReq = new Request(url.toString(), {
    method: req.method,
    headers,
    body
  });

  const env = {
    ALLOW_LOCAL_DEV: '1',
    EMBED_CANONICAL_ORIGIN: BASE,
    BOOTSTRAP_UPSTREAM_ORIGIN: `${BASE}/mock-upstream`,
    REGISTRY_UPSTREAM_ORIGIN: `${BASE}/mock-upstream`,
    ASSETS: {
      fetch: async (assetReq) => {
        const assetUrl = new URL(assetReq.url);
        const rel = assetUrl.pathname.replace(/^\/+/, '');
        const full = resolve(PUBLIC_DIR, rel);
        if (!full.startsWith(PUBLIC_DIR) || !existsSync(full)) {
          return new Response('Not found', { status: 404 });
        }
        return new Response(readFileSync(full), {
          status: 200,
          headers: { 'Content-Type': MIME[extname(full)] || 'application/octet-stream' }
        });
      }
    }
  };

  const workerRes = await edgeApp.fetch(workerReq, env);
  const resHeaders = {};
  workerRes.headers.forEach((val, key) => {
    resHeaders[key] = val;
  });
  res.writeHead(workerRes.status, resHeaders);
  const buf = Buffer.from(await workerRes.arrayBuffer());
  res.end(buf);
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`OCME E2E Test Server listening on ${BASE}`);
});
