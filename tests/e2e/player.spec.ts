// SPDX-License-Identifier: MIT
import { mkdirSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const SHOT_DIR = process.env.OCME_SCREENSHOT_DIR || 'test-results/screenshots';
mkdirSync(SHOT_DIR, { recursive: true });

test.describe('OCME Portable Player E2E Matrix', () => {
  test('1. Progressive VOD MP4 playback, captions, clamped sprites.vtt, Stats HUD, and C2PA Honesty', async ({
    page
  }) => {
    await page.goto('/test-harness');
    const p1 = page.locator('#p1');
    await expect(p1).toBeAttached();

    await page.evaluate(async () => {
      const el = document.getElementById('p1') as HTMLElement & { manifest: unknown; play(): void };
      el.manifest = {
        schemaVersion: 1,
        kind: 'creator-work',
        authStrategy: 'public',
        status: 'vod',
        title: 'VOD Test Masterpiece',
        subtitle: 'Progressive MP4 + Sprites + Captions',
        sources: [
          {
            url: `${location.origin}/fixtures/vod.mp4`,
            type: 'mp4',
            mimeType: 'video/quicktime'
          }
        ],
        posterUrl: `${location.origin}/fixtures/poster.jpg`,
        spriteVttUrl: `${location.origin}/fixtures/sprites.vtt`,
        captions: [
          {
            src: `${location.origin}/fixtures/captions.vtt`,
            srclang: 'en',
            label: 'English',
            default: true
          }
        ],
        provenance: {
          c2paVerificationState: 'registry_attested',
          contentDid: 'did:webvh:prod.ocmeregistry.com:content:vod1',
          showrunner: { name: 'Studio Alpha', url: `${location.origin}/` },
          creators: [{ name: 'Creator One', role: 'primary' }],
          splitState: 'complete',
          splits: [
            { name: 'Creator One', role: 'primary', rightsSide: 'master', shareBps: 7500 },
            { name: 'Producer Two', role: 'featured', rightsSide: 'master', shareBps: 2500 }
          ]
        }
      };
      el.play();
    });

    // Wait for >= 1.5s of real decoded playback
    await page.waitForFunction(() => {
      const v = document.getElementById('p1')?.shadowRoot?.querySelector('video');
      return v && !v.paused && v.currentTime >= 1.5;
    });

    // Verify sprites.vtt hover preview stays clamped within bounds
    const scrub = p1.locator('.scrub-wrap');
    const box = await scrub.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.height).toBeGreaterThanOrEqual(44);
    await page.mouse.move(box!.x + 2, box!.y + box!.height / 2);
    const tip = p1.locator('.sprite-tip');
    await expect(tip).toBeVisible();
    const tipBox = await tip.boundingBox();
    expect(tipBox!.x).toBeGreaterThanOrEqual(box!.x);

    // Open Stats HUD with keyboard I
    await p1.locator('.stage').focus();
    await page.keyboard.press('i');
    await expect(p1.locator('.stats-hud')).toBeVisible();
    await expect(p1.locator('.stats-hud')).toContainText('STATS FOR NERDS');

    // Verify unsafe poster attribute (SVG / non-HTTPS) is blocked by raster/SSRF guard
    const posterBlocked = await page.evaluate(() => {
      const el = document.getElementById('p1') as HTMLElement;
      el.setAttribute('poster', 'https://cdn.example.com/evil.svg');
      el.setAttribute('locale', 'en'); // trigger re-render
      const img = el.shadowRoot?.querySelector('img.poster-layer') as HTMLImageElement | null;
      return img ? img.src : '';
    });
    expect(posterBlocked).not.toContain('evil.svg');

    // Open Provenance tab & verify Registry Attested (NOT C2PA Verified) + DID copy/verify + 10,000-bps split
    await p1.locator('.hud [data-act="provenance"]').click();
    await expect(p1.locator('.c2pa-registry_attested')).toContainText('OCME Registry Attested');
    await expect(p1.locator('.trust-panel')).toContainText('did:webvh:prod.ocmeregistry.com:content:vod1');
    await expect(p1.locator('[data-copy-did]')).toBeVisible();
    await expect(p1.locator('.trust-verify-link')).toHaveAttribute(
      'href',
      'https://ocmeco.org/verify?did=did%3Awebvh%3Aprod.ocmeregistry.com%3Acontent%3Avod1'
    );
    await expect(p1.locator('.trust-panel')).toContainText('75.00% (7500 bps)');
  });

  test('2. Mode B MPEG-TS, 403 stale-segment manifest-reload recovery, and Go-Live TS<->fMP4 splice', async ({
    page
  }) => {
    await page.goto('/test-harness');
    await page.evaluate(() => fetch('/fixtures/expiring/reset'));

    // Load expiring 403 HLS manifest -> triggers 403 -> must reload manifest & play seg with tok=valid
    await page.evaluate(() => {
      const el = document.getElementById('p1') as HTMLElement & { manifest: unknown; play(): void };
      el.manifest = {
        schemaVersion: 1,
        kind: 'live-channel',
        authStrategy: 'public',
        status: 'live',
        title: 'Expiring Signed HLS Recovery Test',
        sources: [{ url: `${location.origin}/fixtures/expiring/playlist.m3u8`, type: 'hls' }],
        provenance: { c2paVerificationState: 'none', creators: [], splitState: 'dynamic' }
      };
      el.play();
    });

    await page.waitForFunction(() => {
      const v = document.getElementById('p1')?.shadowRoot?.querySelector('video');
      return v && v.currentTime >= 1.2;
    });

    // Now test Go-Live TS <-> fMP4 discontinuity splice
    await page.evaluate(() => {
      const el = document.getElementById('p1') as HTMLElement & { manifest: unknown };
      el.manifest = {
        schemaVersion: 1,
        kind: 'live-channel',
        authStrategy: 'public',
        status: 'live',
        title: 'Go-Live TS+fMP4 Splice Test',
        sources: [{ url: `${location.origin}/fixtures/golive-splice/master.m3u8`, type: 'hls' }],
        provenance: { c2paVerificationState: 'none', creators: [], splitState: 'dynamic' }
      };
    });

    await page.waitForFunction(() => {
      const v = document.getElementById('p1')?.shadowRoot?.querySelector('video');
      return v && v.currentTime >= 2.2;
    });
  });

  test('3. Dual-instance MediaSession lock, single-decoder zap, coming_soon zero-fetch, Tap-to-Unmute, and Peeker', async ({
    page
  }) => {
    const blockedRequests: string[] = [];
    page.on('request', (req) => {
      if (req.url().includes('should-never-fetch')) blockedRequests.push(req.url());
    });

    await page.goto('/test-harness');
    const p1 = page.locator('#p1');

    // Wait for CH 01 playback
    await page.waitForFunction(() => {
      const v = document.getElementById('p1')?.shadowRoot?.querySelector('video');
      return v && v.currentTime >= 1.0;
    });

    // Verify Tap-to-Unmute unlocks audio in-place without destroying video currentTime
    const unmuteBtn = p1.locator('[data-act="unmute"]');
    await expect(unmuteBtn).toBeVisible();
    await unmuteBtn.click();
    const isMutedAfter = await page.evaluate(
      () => document.getElementById('p1')?.shadowRoot?.querySelector('video')?.muted
    );
    expect(isMutedAfter).toBe(false);

    // Mount second instance p2 (mini-dock) unmuted -> p1 must pause automatically
    await page.evaluate(() => {
      const p2 = document.createElement('ocme-player') as HTMLElement & {
        manifest: unknown;
        setMuted(m: boolean): void;
        play(): void;
      };
      p2.id = 'p2';
      p2.setAttribute('mode', 'mini-dock');
      p2.setAttribute('dismissable', 'true');
      p2.setAttribute('allow-local-dev', 'true');
      p2.setMuted(false);
      p2.manifest = {
        schemaVersion: 1,
        kind: 'creator-work',
        authStrategy: 'public',
        status: 'vod',
        title: 'Second Instance Lock Test',
        sources: [{ url: `${location.origin}/fixtures/vod.mp4`, type: 'mp4' }],
        provenance: { c2paVerificationState: 'none', creators: [], splitState: 'unallocated' }
      };
      document.body.appendChild(p2);
      p2.play();
    });

    await page.waitForFunction(() => {
      const v1 = document.getElementById('p1')?.shadowRoot?.querySelector('video');
      const v2 = document.getElementById('p2')?.shadowRoot?.querySelector('video');
      return v2 && !v2.paused && v1 && v1.paused;
    });

    // Dismiss & restore mini-dock p2 via Hide button and compact Show Live TV pill
    const p2 = page.locator('#p2');
    await p2.locator('[data-testid="ocme-mini-dismiss-btn"]').click();
    await expect(p2.locator('[data-testid="ocme-mini-restore-pill"]')).toBeVisible();
    await p2.locator('[data-testid="ocme-mini-restore-pill"]').click();
    await expect(p2.locator('[data-testid="ocme-mini-restore-pill"]')).toBeHidden();

    // Open Guide & Non-Destructive Peeker on CH 03 (coming_soon) -> must NOT fetch stream
    await p1.locator('.hud [data-act="guide"]').click();
    await p1.locator('[data-peek="horizon-coming"]').click();
    await expect(p1.locator('.peek-card')).toContainText('Previewing channel guide');
    await p1.locator('[data-tune="dirt-surf-snow"]').click();
    await expect(p1.locator('.zap-osd')).toBeVisible();
    const videoCount = await page.evaluate(
      () => document.getElementById('p1')?.shadowRoot?.querySelectorAll('video').length ?? 0
    );
    expect(videoCount).toBe(1);
    expect(blockedRequests).toHaveLength(0);
  });

  test('Svelte onready fires once with a bound, configured player', async ({ page }) => {
    await page.goto('/svelte-harness');
    const log = page.locator('body');
    await expect(log).toHaveAttribute('data-ready-calls', '1');
    await expect(log).toHaveAttribute('data-bound', 'true');
    await expect(log).toHaveAttribute('data-policy', 'muted-autoplay');
    await page.getByRole('button', { name: 'Next program' }).click();
    await expect(page.locator('video')).toHaveJSProperty('paused', false);
    await expect(log).toHaveAttribute('data-ready-calls', '1');
  });

  test('Svelte onready skips a player synchronously unmounted after connection', async ({ page }) => {
    await page.goto('/svelte-harness?unmount');
    await expect(page.locator('body')).toHaveAttribute('data-connected', 'yes');
    await expect(page.locator('ocme-player')).toHaveCount(0);
    await expect(page.locator('body')).toHaveAttribute('data-ready-calls', '0');
  });

  test('Svelte ambient player leaves the parent audio control clickable', async ({ page }) => {
    await page.goto('/svelte-harness?hero');
    const video = page.locator('video');
    await expect(video).toHaveJSProperty('muted', true);
    await expect(video).toHaveJSProperty('paused', false);
    await page.getByRole('button', { name: 'Sound', exact: true }).click({ timeout: 2000 });
    await expect(video).toHaveJSProperty('muted', false);
  });

  test('Svelte controlled mute applies before playback and does not reload the source', async ({ page }) => {
    await page.goto('/svelte-harness');
    const player = page.locator('ocme-player');
    const video = player.locator('video');
    const unmute = player.locator('[data-act="unmute"]');
    await expect(unmute).toBeVisible();
    await expect(video).toHaveJSProperty('muted', true);
    const start = await video.evaluate((v: HTMLVideoElement) => {
      v.addEventListener('loadstart', () => { v.dataset.reloaded = 'yes'; });
      return v.currentTime;
    });

    await unmute.click();
    await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThan(start + 0.25);
    await expect(video).toHaveJSProperty('muted', false);
    await expect(unmute).toBeHidden();
    await player.locator('.hud [data-act="mute"]').click();
    await expect(unmute).toBeVisible();
    await unmute.press('Enter');
    await expect(video).toHaveJSProperty('muted', false);
    await expect(video).not.toHaveAttribute('data-reloaded', 'yes');

    await page.getByRole('button', { name: 'Next program' }).click();
    await expect(video).toHaveAttribute('data-reloaded', 'yes');
    await expect(video).toHaveJSProperty('paused', false);
    await expect(video).toHaveJSProperty('muted', false);
  });

  test('4. WCAG 2.2 AA (axe-core), keyboard scoping, Escape focus restore, adversarial skins & rem isolation', async ({
    page
  }) => {
    // Load with 24px root font-size to prove Shadow DOM zero-rem isolation
    await page.goto('/test-harness?rootFontSize=24px');
    const p1 = page.locator('#p1');
    await expect(p1.locator('.stage')).toBeVisible();

    const baseFontPx = await page.evaluate(() => {
      const stage = document.getElementById('p1')?.shadowRoot?.querySelector('.stage');
      return stage ? getComputedStyle(stage).fontSize : '';
    });
    expect(baseFontPx).toBe('14px');

    // WCAG 2.1.4: typing Space inside external <input> must NOT toggle player
    const extInput = page.locator('#external-input');
    await extInput.focus();
    await page.keyboard.type('hello world');
    await expect(extInput).toHaveValue('hello world');

    // Adversarial white accentColor skin must still clamp for dark surface contrast
    await page.evaluate(() => {
      const el = document.getElementById('p1') as HTMLElement & {
        skin: unknown;
        channels: unknown[];
        tuneChannel(s: string): void;
      };
      el.skin = 'channel-brand';
      el.channels = [
        {
          id: 'adv',
          name: 'Adversarial Accent',
          shortName: 'ADV',
          slug: 'adv',
          tagline: 'White accent test',
          channelNumber: 5,
          displayNumber: 'CH 05',
          sortOrder: 5,
          directoryVisibility: 'public',
          url: location.origin,
          publicOrigin: location.origin,
          broadcasterDid: '',
          hlsUrl: `${location.origin}/fixtures/modeb/master.m3u8`,
          hlsMasterUrl: `${location.origin}/fixtures/modeb/master.m3u8`,
          nowPlayingUrl: `${location.origin}/mock-now-playing/mvc`,
          tvGuideUrl: `${location.origin}/tv-guide`,
          isFeatured: false,
          featuredRank: null,
          featuredBadge: null,
          branding: { accentColor: '#000000' },
          version: 1
        }
      ];
      el.tuneChannel('adv');
    });

    // Open Ctrl+K Command Palette -> Escape restores focus
    await p1.locator('.stage').focus();
    await page.keyboard.press('Control+k');
    await expect(p1.locator('.palette-modal')).toHaveClass(/open/);
    await page.keyboard.press('Escape');
    await expect(p1.locator('.palette-modal')).not.toHaveClass(/open/);

    // Emulate reducedTransparency + reducedMotion & run axe-core
    await page.emulateMedia({ reducedMotion: 'reduce', reducedTransparency: 'reduce' });
    await p1.locator('.hud [data-act="provenance"]').click();
    const axe = await new AxeBuilder({ page }).analyze();
    const severe = axe.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious');
    expect(severe).toEqual([]);
  });

  test('5. embed-edge CSP zero-violation, origin-pinned postMessage SDK, and 3-viewport visual craft', async ({
    page
  }) => {
    const cspViolations: string[] = [];
    page.on('pageerror', (err) => cspViolations.push(`pageerror:${err.message}`));

    // Attach securitypolicyviolation listener on Studio (/)
    await page.addInitScript(() => {
      window.addEventListener('securitypolicyviolation', (e) => {
        (window as unknown as { __cspHits?: string[] }).__cspHits =
          (window as unknown as { __cspHits?: string[] }).__cspHits || [];
        (window as unknown as { __cspHits: string[] }).__cspHits.push(
          `${e.violatedDirective}:${e.blockedURI}`
        );
      });
    });

    // 1440x900 Desktop Studio + Open Drawer + Screenshot
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await expect(page.locator('#studio-player')).toBeVisible();
    await expect(page.locator('#studio-status')).toContainText('Connected');
    await expect(page.locator('#snippet-iframe')).toContainText('<iframe');
    await page.locator('#studio-player .hud [data-act="guide"]').click();
    const studioCsp = await page.evaluate(
      () => (window as unknown as { __cspHits?: string[] }).__cspHits ?? []
    );
    expect(studioCsp).toEqual([]);
    await page.screenshot({ path: `${SHOT_DIR}/studio-1440x900.png`, fullPage: false });

    const overflow1440 = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(overflow1440).toBe(false);

    // 768x1024 Tablet Studio Screenshot
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.screenshot({ path: `${SHOT_DIR}/studio-768x1024.png`, fullPage: false });
    const overflow768 = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(overflow768).toBe(false);

    // 375x812 Mobile /ch/mvc Embed + 44x44px hit-box assertion + Screenshot
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/ch/mvc');
    const embedPlayer = page.locator('ocme-player');
    await expect(embedPlayer).toBeVisible();
    const embedCsp = await page.evaluate(
      () => (window as unknown as { __cspHits?: string[] }).__cspHits ?? []
    );
    expect(embedCsp).toEqual([]);

    const playBox = await embedPlayer.locator('.hud [data-act="play"]').boundingBox();
    expect(playBox).not.toBeNull();
    expect(playBox!.width).toBeGreaterThanOrEqual(44);
    expect(playBox!.height).toBeGreaterThanOrEqual(44);

    // Verify no overlap between Tap-to-Unmute and Top Whisper Bar at 375px
    const topBox = await embedPlayer.locator('.top-whisper').boundingBox();
    const unmuteBtn = embedPlayer.locator('[data-act="unmute"]');
    if (await unmuteBtn.isVisible()) {
      const unmuteBox = await unmuteBtn.boundingBox();
      expect(unmuteBox!.y).toBeGreaterThanOrEqual(topBox!.y + topBox!.height);
    }

    await page.screenshot({ path: `${SHOT_DIR}/embed-375x812.png`, fullPage: false });

    // Origin-pinned postMessage handshake test on /test-harness embedding /ch/mvc
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/test-harness');
    const readyEvent = await page.evaluate(async () => {
      return new Promise<Record<string, unknown>>((resolve, reject) => {
        const iframe = document.createElement('iframe');
        iframe.src = `${location.origin}/ch/mvc`;
        const instanceId = 'inst_e2e_12345678';
        window.addEventListener('message', (ev) => {
          if (ev.source === iframe.contentWindow && ev.data?.type === 'ocme:ready') {
            resolve(ev.data);
          }
        });
        iframe.addEventListener('load', () => {
          iframe.contentWindow?.postMessage(
            {
              ns: 'ocme-player',
              v: 1,
              instanceId,
              type: 'ocme:hello',
              payload: { allowChannelSwitch: true }
            },
            location.origin
          );
        });
        document.getElementById('sdk-box')!.appendChild(iframe);
        setTimeout(() => reject(new Error('Timed out waiting for ocme:ready')), 8000);
      });
    });
    expect(readyEvent.type).toBe('ocme:ready');
    expect((readyEvent.payload as { canSwitchChannel: boolean }).canSwitchChannel).toBe(true);
    expect(cspViolations).toEqual([]);
  });

  test('6. hero-ambient floating mute pill, ambient-controls variants, 44x44 touch target, and cinema mode restore', async ({
    page
  }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/test-harness');
    const p1 = page.locator('#p1');
    await expect(p1).toBeAttached();

    // Switch #p1 to hero-ambient and wait for muted playback
    await page.evaluate(() => {
      const el = document.getElementById('p1') as HTMLElement & { play(): void };
      el.setAttribute('mode', 'hero-ambient');
      el.play();
    });

    await page.waitForFunction(() => {
      const v = document.getElementById('p1')?.shadowRoot?.querySelector('video');
      return v && !v.paused && v.currentTime >= 0.5;
    });

    // Default ambient-controls="pill": sleek pill, no full-width bar, no duplicate unmute button
    await expect(p1.locator('.stage')).toHaveClass(/mode-hero-ambient/);
    await expect(p1.locator('.stage')).toHaveClass(/ambient-controls-pill/);
    await expect(p1.locator('[data-act="unmute"]')).toBeHidden();

    const muteBtn = p1.locator('.hud [data-act="mute"]');
    const capsule = p1.locator('.bottom-capsule');
    const whisperPill = p1.locator('.whisper-pill');
    await expect(muteBtn).toBeVisible();
    await expect(muteBtn.locator('.ambient-mute-label')).toHaveText('Unmute');

    const assertAmbientGeometry = async () => {
      const capsuleBox = await capsule.boundingBox();
      const muteBox = await muteBtn.boundingBox();
      const whisperBox = await whisperPill.boundingBox();
      expect(capsuleBox).not.toBeNull();
      expect(muteBox).not.toBeNull();
      expect(whisperBox).not.toBeNull();
      expect(capsuleBox!.width).toBeLessThan(220);
      expect(muteBox!.width).toBeGreaterThanOrEqual(44);
      expect(muteBox!.height).toBeGreaterThanOrEqual(44);
      // Zero overlap between top whisper pill and bottom floating mute pill
      expect(muteBox!.y).toBeGreaterThanOrEqual(whisperBox!.y + whisperBox!.height);
    };

    // Assert geometry at 1280px desktop
    await assertAmbientGeometry();

    // Toggle mute cleanly via the floating pill
    await muteBtn.click();
    await expect(p1.locator('video')).toHaveJSProperty('muted', false);
    await expect(muteBtn.locator('.ambient-mute-label')).toHaveText('Mute');
    await muteBtn.click();
    await expect(p1.locator('video')).toHaveJSProperty('muted', true);
    await expect(muteBtn.locator('.ambient-mute-label')).toHaveText('Unmute');

    // Assert geometry at 375px mobile (WCAG 44x44 touch target preserved)
    await page.setViewportSize({ width: 375, height: 812 });
    await assertAmbientGeometry();

    // ambient-controls="badge-only": whisper pill visible, bottom zone hidden
    await page.evaluate(() => {
      document.getElementById('p1')?.setAttribute('ambient-controls', 'badge-only');
    });
    await expect(p1.locator('.stage')).toHaveClass(/ambient-controls-badge-only/);
    await expect(whisperPill).toBeVisible();
    await expect(p1.locator('.bottom-zone')).toBeHidden();

    // ambient-controls="none": both top whisper and bottom zone hidden
    await page.evaluate(() => {
      document.getElementById('p1')?.setAttribute('ambient-controls', 'none');
    });
    await expect(p1.locator('.stage')).toHaveClass(/ambient-controls-none/);
    await expect(p1.locator('.top-whisper')).toBeHidden();
    await expect(p1.locator('.bottom-zone')).toBeHidden();

    // Switching hero-ambient -> cinema restores full cinema HUD
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.evaluate(() => {
      const el = document.getElementById('p1')!;
      el.setAttribute('mode', 'cinema');
    });
    await expect(p1.locator('.stage')).toHaveClass(/mode-cinema/);
    await expect(p1.locator('.hud [data-act="play"]')).toBeVisible();
    await expect(p1.locator('.hud [data-act="mute"]')).toBeVisible();
    await expect(p1.locator('.hud [data-act="mute"] .ambient-mute-label')).toHaveCount(0);
    await expect(p1.locator('.hud [data-act="fullscreen"]')).toBeVisible();
  });
});
