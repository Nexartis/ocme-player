// SPDX-License-Identifier: MIT
import { describe, expect, it } from 'vitest';
import { buildEmbedUrl, buildIframeMarkup } from '../src/index.js';

describe('@ocme/player-embed-sdk', () => {
  it('builds safe embed URLs without instanceId query strings and includes required iframe allow permissions', () => {
    const url = buildEmbedUrl({
      targetType: 'channel',
      targetId: 'mvc',
      skin: 'aimvc-lunar',
      dial: true
    });
    expect(url).toBe('https://embed.ocmeco.org/ch/mvc?skin=aimvc-lunar&dial=1');
    expect(url).not.toContain('instanceId');

    const html = buildIframeMarkup({ targetType: 'channel', targetId: 'mvc' });
    expect(html).toContain('allow="autoplay; encrypted-media; picture-in-picture; fullscreen"');
  });
});
