// SPDX-License-Identifier: MIT
import { describe, expect, it, vi } from 'vitest';
import { buildEmbedUrl } from '@ocme/player-embed-sdk';
import { createApp } from '../src/index.js';

const app = createApp();
const origin = 'https://embed.ocmeco.org';
const oembed = (url: string) => app.request(origin + '/api/oembed?url=' + encodeURIComponent(url));

describe('portable playback options', () => {
  it('strips first-party QoE destinations without weakening bootstrap policy', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Response.json({
      config: {
        schemaVersion: 1, killSwitch: { global: true }, autoplayPolicy: 'user-gesture',
        telemetryEndpoint: 'https://collector.example/quality'
      }
    })));
    try {
      for (const path of ['/api/v1/bootstrap', '/api/bootstrap.json']) {
        const response = await app.request(origin + path);
        expect(await response.json()).toMatchObject({
          config: { telemetryEndpoint: null, killSwitch: { global: true }, autoplayPolicy: 'user-gesture' }
        });
      }
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it.each(['embed', 'cinema', 'hero-ambient'] as const)(
    'round trips %s from the SDK through oEmbed without carrying arbitrary query fields',
    async mode => {
      for (const target of [
        { targetType: 'channel', targetId: 'mvc' },
        { targetType: 'work', targetId: 'did:ocme:work:test' }
      ] as const) {
        for (const autoplay of [true, false]) {
          const expected = buildEmbedUrl({ ...target, mode, autoplay, muted: !autoplay });
          const response = await oembed(expected + '&intent=deliberate&viewer=hidden&dial=1#fragment');
          expect(response.status).toBe(200);
          const { html } = await response.json() as { html: string };
          const src = html.match(/src="([^"]+)"/)?.[1];
          expect(src).toBe(expected.replaceAll('&', '&amp;'));
          expect((await app.request(expected)).status).toBe(200);
        }
      }
    }
  );

  it('retains a preview restriction while dropping caller intent and consent claims', async () => {
    const response = await oembed(origin + '/ch/mvc?preview=1&intent=deliberate&consent=granted');
    const { html } = await response.json() as { html: string };
    expect(html).toContain('src="' + origin + '/ch/mvc?preview=1"');
  });

  it.each(['mode=preview', 'mode=embed&mode=hero-ambient', 'autoplay=yes', 'muted=1&muted=0', 'preview=0&preview=1'])(
    'rejects ambiguous or unsupported controls on both routes (%s)', async query => {
      for (const path of ['/ch/mvc', '/w/did:ocme:work:test']) {
        const url = origin + path + '?' + query;
        expect((await oembed(url)).status).toBe(400);
        expect((await app.request(url)).status).toBe(400);
      }
    }
  );
});
