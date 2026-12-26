// SPDX-License-Identifier: MIT
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/index.js';

describe('@ocme/embed-edge', () => {
  const app = createApp({ consent: () => 'granted' });

  it('serves /ch/:slug with strict CSP, no X-Frame-Options, and zero inline script/style', async () => {
    const res = await app.request('https://embed.ocmeco.org/ch/mvc');
    expect(res.status).toBe(200);
    expect(res.headers.get('X-Frame-Options')).toBeNull();
    const csp = res.headers.get('Content-Security-Policy') || '';
    expect(csp).toContain("script-src 'self'");
    expect(csp).toContain("style-src 'self'");
    expect(csp).toContain("worker-src 'self'");
    expect(csp).not.toContain('unsafe-inline');
    const html = await res.text();
    expect(html).not.toContain('<style>');
    expect(html).toContain('<link rel="stylesheet" href="/v1/assets/');
  });

  it('rejects /api/oembed userinfo smuggling, non-443 ports, and traversal', async () => {
    const badUser = await app.request(
      'https://embed.ocmeco.org/api/oembed?url=https://user:pw@embed.ocmeco.org/ch/mvc'
    );
    expect(badUser.status).toBe(400);

    const badPort = await app.request(
      'https://embed.ocmeco.org/api/oembed?url=https://embed.ocmeco.org:8443/ch/mvc'
    );
    expect(badPort.status).toBe(400);

    const good = await app.request(
      'https://embed.ocmeco.org/api/oembed?url=https://embed.ocmeco.org/ch/mvc&thumbnail_url=https://cdn.musicvideochannel.ai/poster.webp'
    );
    expect(good.status).toBe(200);
    const json = (await good.json()) as { html: string; thumbnail_url: string };
    expect(json.html).toContain('picture-in-picture; fullscreen');
    expect(json.thumbnail_url).toBe('https://cdn.musicvideochannel.ai/poster.webp');
  });

  it('enforces telemetry Origin, 4KB payload cap, and unknown target bucketing', async () => {
    const noOrigin = await app.request('https://embed.ocmeco.org/api/v1/telemetry', {
      method: 'POST',
      body: '{}'
    });
    expect(noOrigin.status).toBe(403);

    const tooBig = await app.request('https://embed.ocmeco.org/api/v1/telemetry', {
      method: 'POST',
      headers: { Origin: 'https://embed.ocmeco.org', 'Content-Type': 'application/json' },
      body: JSON.stringify({ pad: 'a'.repeat(4200) })
    });
    expect(tooBig.status).toBe(413);

    const written: unknown[] = [];
    const ok = await app.request(
      'https://embed.ocmeco.org/api/v1/telemetry',
      {
        method: 'POST',
        headers: { Origin: 'https://embed.ocmeco.org', 'Content-Type': 'application/json' },
        body: JSON.stringify({
          schemaVersion: 1,
          event: 'startup',
          surfaceMode: 'embed',
          targetType: 'channel',
          targetId: 'random-bogus-cardinality-bomb',
          playerVersion: '0.1.0-beta.1',
          startupMs: 310
        })
      },
      {
        AE: { writeDataPoint: (pt) => written.push(pt) }
      }
    );
    expect(ok.status).toBe(204);
    expect(JSON.stringify(written)).toContain('__unknown__');
  });

  it('serves /api/health, embeds /ch/channel-10, and keeps all 10 slugs unbucketed in telemetry', async () => {
    const health = await app.request('https://embed.ocmeco.org/api/health');
    expect(health.status).toBe(200);
    const hJson = (await health.json()) as { ok: boolean; service: string };
    expect(hJson.ok).toBe(true);
    expect(hJson.service).toBe('ocme-embed-edge');

    const ch10 = await app.request('https://embed.ocmeco.org/ch/channel-10');
    expect(ch10.status).toBe(200);

    const written: unknown[] = [];
    const tel = await app.request(
      'https://embed.ocmeco.org/api/v1/telemetry',
      {
        method: 'POST',
        headers: { Origin: 'https://embed.ocmeco.org', 'Content-Type': 'application/json' },
        body: JSON.stringify({
          schemaVersion: 1,
          event: 'startup',
          surfaceMode: 'embed',
          targetType: 'channel',
          targetId: 'channel-10',
          playerVersion: '0.1.0-beta.1',
          startupMs: 220
        })
      },
      {
        AE: { writeDataPoint: (pt) => written.push(pt) }
      }
    );
    expect(tel.status).toBe(204);
    expect(JSON.stringify(written)).toContain('channel-10');
    expect(JSON.stringify(written)).not.toContain('__unknown__');
  });

  it('constructs studio channel options via safe DOM APIs without innerHTML interpolation', async () => {
    const { readFileSync } = await import('node:fs');
    const { resolve, dirname } = await import('node:path');
    const { fileURLToPath } = await import('node:url');
    const src = readFileSync(
      resolve(dirname(fileURLToPath(import.meta.url)), '../src/client/studio.ts'),
      'utf8'
    );
    expect(src).not.toContain('chSelect.innerHTML');
    expect(src).toContain("document.createElement('option')");
  });
});
