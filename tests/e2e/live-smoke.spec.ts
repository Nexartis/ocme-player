// SPDX-License-Identifier: MIT
import { expect, test } from '@playwright/test';

test.describe('Live Production OCME Network Read-Only Smoke', () => {
  test('reads live prod.ocmeregistry.com channels and boots CH 01 HLS playback without errors', async ({
    page
  }) => {
    const chRes = await page.request.get(
      'https://prod.ocmeregistry.com/api/public/channels?includeComingSoon=1'
    );
    expect(chRes.ok()).toBe(true);
    const chJson = (await chRes.json()) as { success: boolean; channels: { slug: string; hlsMasterUrl: string }[] };
    expect(chJson.success).toBe(true);
    expect(chJson.channels.length).toBeGreaterThanOrEqual(1);

    const ch01 = chJson.channels[0]!;
    await page.goto('/test-harness');
    await page.evaluate((channelData) => {
      const el = document.getElementById('p1') as HTMLElement & {
        channels: unknown[];
        tuneChannel(s: string): void;
      };
      el.channels = channelData;
      el.tuneChannel((channelData[0] as { slug: string }).slug);
    }, chJson.channels);

    // Wait up to 15s for real live HLS frame decode from musicvideochannel.ai
    await page.waitForFunction(
      () => {
        const v = document.getElementById('p1')?.shadowRoot?.querySelector('video');
        return v && v.readyState >= 2 && v.currentTime >= 0.5;
      },
      null,
      { timeout: 15_000 }
    );
    expect(ch01.hlsMasterUrl).toContain('https://');
  });
});
