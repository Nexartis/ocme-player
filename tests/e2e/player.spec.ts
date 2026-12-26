// SPDX-License-Identifier: MIT
import { mkdirSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const SHOT_DIR = process.env.OCME_SCREENSHOT_DIR || 'test-results/screenshots';
mkdirSync(SHOT_DIR, { recursive: true });

test.describe('OCME Portable Player E2E Matrix', () => {
  test('1. Progressive VOD MP4 playback, captions, clamped sprites.vtt, quiet options, and C2PA Honesty', async ({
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

    // Diagnostics are not part of the viewer experience.
    await p1.locator('.stage').focus();
    await page.keyboard.press('i');
    await expect(p1.locator('.stats-hud, [data-act="stats"], [data-act="quality"]')).toHaveCount(0);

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
    await p1.locator('.options summary').click();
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
    const unmuteBtn = p1.locator('.hud [data-act="mute"]');
    await expect(unmuteBtn).toHaveAttribute('aria-label', 'Unmute');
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
    await expect(p1.locator('.zap-osd')).toHaveText(/.+/);
    await expect(p1.locator('.drawer')).not.toHaveClass(/open/);
    await expect(p1.locator('.whisper-pill')).toContainText(/Dirt/i);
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
    const unmute = player.locator('.hud [data-act="mute"]');
    await expect(unmute).toBeVisible();
    await expect(video).toHaveJSProperty('muted', true);
    const start = await video.evaluate((v: HTMLVideoElement) => {
      v.addEventListener('loadstart', () => { v.dataset.reloaded = 'yes'; });
      return v.currentTime;
    });

    await unmute.click({ timeout: 3500 });
    await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThan(start + 0.25);
    await expect(video).toHaveJSProperty('muted', false);
    await expect(unmute).toHaveAttribute('aria-label', 'Mute');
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
    await p1.locator('.options summary').click();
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

    // The sole sound action must stay clear of the title and switcher.
    const topBox = await embedPlayer.locator('.top-whisper').boundingBox();
    const sound = embedPlayer.locator('.hud [data-act="mute"]');
    await expect(sound).toHaveCount(1);
    expect((await sound.boundingBox())!.y).toBeGreaterThanOrEqual(topBox!.y + topBox!.height);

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

test('The mini player, browser view and fullscreen keep one decoder and guide', async ({ page }) => {
  await page.goto('/test-harness');
  const player = page.locator('#p1');
  await expect(player.locator('.hud [data-act="guide"]')).toBeVisible();
  // The directory arrives before the async HLS loader attaches the first source.
  await expect.poll(() => player.locator('video').evaluate(v => v.readyState)).toBeGreaterThan(0);
  await player.evaluate((el) => {
    el.setAttribute('mode', 'mini-dock');
    const media = el.shadowRoot!.querySelector('video')!;
    media.dataset.original = 'yes';
    media.addEventListener('loadstart', () => { media.dataset.reloaded = 'yes'; });
  });
  const stage = player.locator('.stage');
  await stage.hover();
  await player.evaluate((el) => { el.style.setProperty('--ocme-mini-width', '320px'); });
  await stage.hover();
  await stage.screenshot({ path: SHOT_DIR + '/mini.png' });
  await player.locator('.mini-bar [data-act="guide"]').click();
  await expect(player.locator('.drawer')).toHaveClass(/open/);
  await page.keyboard.press('Escape');
  await player.locator('.mini-bar [data-act="browser"]').click();
  await expect(stage).toHaveClass(/browser-mode/);
  expect((await stage.boundingBox())?.width).toEqual(page.viewportSize()!.width);
  await stage.screenshot({ path: SHOT_DIR + '/browser.png' });
  await expect(player.locator('.hud [data-act="guide"]')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(stage).not.toHaveClass(/browser-mode/);
  await stage.hover();
  await player.locator('.mini-bar [data-act="fullscreen"]').click();
  await expect(stage).toHaveClass(/is-fullscreen/);
  await page.evaluate(() => document.exitFullscreen());
  await expect(stage).toHaveClass(/mode-mini-dock/);
  await expect(player.locator('video')).toHaveAttribute('data-original','yes');
  await expect(player.locator('video')).not.toHaveAttribute('data-reloaded','yes');
});

test('A managed pause stops direct playback and blocks subsequent work and HLS loads', async ({ page }) => {
  await page.goto('/svelte-harness');
  const player = page.locator('ocme-player');
  await expect(player.locator('video')).toHaveJSProperty('paused', false);
  const checks = await player.evaluate(async (el: any) => {
    const media = el.shadowRoot.querySelector('video');
    const manifest = el.getPlaybackState().manifest;
    el.config = { schemaVersion: 1, killSwitch: { global: true, reason: 'Test stop' } };
    const paused = media.paused;
    el.manifest = manifest;
    el.play();
    const work = el.getPlaybackState().error?.code;
    await el.playerController.loadDirectStream({ hlsUrl: location.origin+'/fixtures/modeb/master.m3u8', channelId: 'test', channelName: 'Test' });
    return { paused, work, stream: el.getPlaybackState().error?.code, source: media.getAttribute('src') };
  });
  expect(checks).toEqual({ paused:true, work:'ERR_CHANNEL_DISABLED', stream:'ERR_CHANNEL_DISABLED', source:null });
});

test('Default captions match native track state and toggle on the first tap', async ({ browser }) => {
  const page = await browser.newPage({ viewport:{width:360,height:700}, hasTouch:true });
  try {
    await page.goto('/svelte-harness');
    const el = page.locator('ocme-player');
    await expect(el.locator('video')).toHaveJSProperty('paused',false);
    await el.evaluate((p: any) => {
      p.manifest = { ...p.getPlaybackState().manifest, captions:[{ src:location.origin+'/fixtures/captions.vtt', srclang:'en',label:'English',default:true }] };
    });
    const cc = el.locator('.hud [data-act="captions"]');
    await expect(cc).toHaveAttribute('aria-pressed','true');
    await cc.tap({ timeout: 3500 });
    await expect(cc).toHaveAttribute('aria-pressed','false');
    expect(await el.locator('video').evaluate((v: HTMLVideoElement) => v.textTracks[0]?.mode)).toEqual('disabled');
    expect(await cc.evaluate(b=> b.getBoundingClientRect().width)).toBeGreaterThanOrEqual(44);
  } finally { await page.close(); }
});

test('Idle picture stays clear and touch exposes a usable channel switcher', async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: 360, height: 700 }, hasTouch: true });
  try {
    await page.goto('/test-harness');
    const player = page.locator('#p1');
    const stage = player.locator('.stage');
    await expect(player.locator('video')).toHaveJSProperty('paused', false);
    await expect(stage).not.toHaveClass(/hud-visible/, { timeout: 6000 });
    await player.locator('video').tap();
    await expect(stage).toHaveClass(/hud-visible/);
    const guide = player.locator('.hud [data-act="guide"]');
    await expect(guide).toHaveAccessibleName('Channels');
    await guide.tap();
    await expect(player.locator('.drawer')).toHaveClass(/open/);
    await player.locator('[data-tune="dirt-surf-snow"]').tap();
    await expect(player.locator('.drawer')).not.toHaveClass(/open/);
    await expect(player.locator('.whisper-pill')).toContainText(/Dirt/i);
    await player.evaluate((el: any) => {
      el.config = { schemaVersion: 1, features: { channelSwitcher: false } };
    });
    await expect(guide).toBeHidden();
  } finally { await page.close(); }
});

test('Managed startup waits for the switchboard before fetching media', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', req => { if (req.url().includes('vod.mp4')) requests.push(req.url()); });
  await page.route('**/api/public/player-policy.json', async route => {
    await new Promise(resolve => setTimeout(resolve, 300));
    await route.fulfill({ json: { schemaVersion: 1, killSwitch: { global: true, reason: 'Maintenance' } } });
  });
  await page.goto('/svelte-harness?managed');
  await expect(page.locator('ocme-player .status-slate')).toContainText('Maintenance');
  expect(requests).toEqual([]);
});

test('screen actions share the lower right and the viewer controls omit diagnostics', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(document, 'pictureInPictureEnabled', { value: true });
    Object.defineProperty(HTMLVideoElement.prototype, 'requestPictureInPicture', {
      value: async () => ({})
    });
  });
  await page.goto('/test-harness');
  const player = page.locator('#p1');
  await expect(player.locator('video')).toHaveJSProperty('paused', false);
  for (const bar of ['.bottom-capsule', '.mini-bar']) {
    if (bar === '.mini-bar') {
      await player.evaluate(el => {
        el.setAttribute('mode', 'mini-dock');
        el.setAttribute('collapsed', 'false');
      });
    }
    await player.locator('.stage').hover();
    const views = player.locator(bar + ' .controls-right :is([data-act="pip"], [data-act="browser"], [data-act="fullscreen"])');
    await expect(views).toHaveCount(3);
    await expect(views.first()).toBeVisible();
    expect(await views.evaluateAll(nodes => nodes.map(n => n.getAttribute('data-act'))))
      .toEqual(['pip', 'browser', 'fullscreen']);
  }
  await expect(player.locator('.options [data-act="pip"], [data-act="stats"], .stats-hud')).toHaveCount(0);
});

test('the viewer controls sound through both directions of a live switch', async ({ page }) => {
  await page.goto('/test-harness');
  const player = page.locator('#p1');
  const video = player.locator('video');
  await expect(video).toHaveJSProperty('paused', false);
  const mute = player.locator('.hud [data-act="mute"]');
  for (const [slug, muted] of [['dirt-surf-snow', false], ['mvc', true]] as const) {
    await player.locator('.stage').hover();
    await mute.click();
    await expect(video).toHaveJSProperty('muted', muted);
    await player.locator('.hud [data-act="guide"]').click();
    await player.locator('[data-tune="' + slug + '"]').click();
    await expect.poll(() => player.evaluate((el: any) => el.getPlaybackState().activeChannel?.slug)).toBe(slug);
    await expect(video).toHaveJSProperty('paused', false);
    await expect(video).toHaveJSProperty('muted', muted);
  }
});

test('PiP keeps the original video through route replacement and releases it on exit', async ({ page }) => {
  await page.goto('/svelte-harness?pip');
  const video = page.locator('ocme-player video').first();
  await expect(video).toHaveJSProperty('paused', false);
  const original = await video.elementHandle();
  await original!.evaluate(el => el.dispatchEvent(new Event('enterpictureinpicture')));
  await page.getByRole('button', { name: 'Next page' }).click();
  await expect(page.locator('[data-ocme-pip-host] ocme-player')).toHaveCount(1);
  const position = await original!.evaluate(el => (el as HTMLVideoElement).currentTime);
  await expect.poll(() => original!.evaluate(el =>
    el.isConnected && !(el as HTMLVideoElement).paused ? (el as HTMLVideoElement).currentTime : -1
  )).toBeGreaterThan(position);
  await original!.evaluate(el => el.dispatchEvent(new Event('leavepictureinpicture')));
  await expect(page.locator('[data-ocme-pip-host]')).toHaveCount(0);
  await expect.poll(() => original!.evaluate(el => el.isConnected)).toBe(false);
  await expect(page.locator('ocme-player video')).toHaveJSProperty('paused', false);
});

test('Sender is host gated, loads once on a trusted click and survives a blocked CDN', async ({ page }) => {
  let attempts = 0;
  await page.route('https://www.gstatic.com/**', r => {
    if (r.request().url().endsWith('/cv/js/sender/v1/cast_sender.js?loadCastFramework=1')) attempts++;
    return r.abort();
  });
  await page.goto('/svelte-harness');
  const player = page.locator('ocme-player');
  await expect(player.locator('video')).toHaveJSProperty('paused', false);
  const enable = player.locator('[data-act="enable-cast"]');
  await player.hover();
  await player.locator('details.options summary').click();
  await expect(enable).toBeHidden();
  await page.evaluate(() => {
    const meta = document.createElement('meta');
    meta.name = 'ocme-cast-sender';
    meta.content = 'on-request';
    document.head.append(meta);
    const player = document.querySelector('ocme-player') as any;
    player.config = {features:{cast:true}};
    // The initial fixture carries a per-program query string. Use a plain public URL.
    player.manifest = { ...player.getPlaybackState().manifest,
      sources: [{url: location.origin + '/fixtures/vod.mp4', type:'mp4'}] };
  });
  await expect(enable).toBeVisible();
  await enable.evaluate(el => (el as HTMLButtonElement).click());
  expect(attempts).toBe(0);
  await enable.click();
  await expect(enable).toHaveText('Retry Google Cast');
  expect(attempts).toBe(1);
  await expect(player.locator('video')).toHaveJSProperty('paused', false);
  await player.evaluate((el:any) => {el.config = {features:{cast:false}};});
  await expect(enable).toBeHidden();
});

test('A public source recovers after a verified release without reloading the page', async ({ page }) => {
  await page.goto('/svelte-harness');
  const player = page.locator('ocme-player');
  const video = player.locator('video');
  await expect(video).toHaveJSProperty('paused', false);
  await player.evaluate((el:any) => {el.config = {schemaVersion:1,killSwitch:{global:true}};});
  await expect(video).toHaveJSProperty('paused', true);
  await player.evaluate((el:any) => {el.config = {schemaVersion:1,killSwitch:{global:false}};});
  await expect(video).toHaveJSProperty('paused', false);
});

test('oEmbed preserves playback controls and public embeds never send station or QoE beacons', async ({ page, baseURL }) => {
  const reports: string[] = [];
  await page.route(/\/api\/(telemetry\/viewer|v1\/telemetry)$/, route => {
    reports.push(new URL(route.request().url()).pathname);
    return route.fulfill({ status: 202 });
  });
  await page.route('**/api/v1/bootstrap', async route => {
    const response = await route.fetch();
    const json = await response.json();
    expect(json.config.telemetryEndpoint).toBeNull();
    // Simulate a stale cached response from before the endpoint was removed.
    json.config.telemetryEndpoint = new URL('/api/v1/telemetry', baseURL).href;
    await route.fulfill({ json });
  });
  const source = new URL('/ch/mvc?mode=hero-ambient&autoplay=1&muted=1', baseURL);
  const response = await page.request.get('/api/oembed', { params: { url: source.href } });
  const { html } = await response.json();
  expect(html).toContain('mode=hero-ambient&amp;autoplay=1&amp;muted=1');
  const iframeUrl = html.match(/src="([^"]+)"/)[1].replaceAll('&amp;', '&');
  expect(iframeUrl).toBe(source.href);
  await page.goto(iframeUrl);
  const player = page.locator('ocme-player');
  const video = player.locator('video');
  await expect(player).toHaveAttribute('mode', 'hero-ambient');
  await expect(video).toHaveJSProperty('muted', true);
  await expect(video).toHaveJSProperty('paused', false);
  await player.locator('.hud [data-act="mute"]').click();
  await page.goto('/ch/mvc?autoplay=0&muted=1&intent=deliberate&consent=granted');
  await expect(player).toHaveAttribute('start-paused', '');
  await expect(player).toHaveAttribute('start-muted', '');
  await page.waitForFunction(() => {
    const media = document.querySelector('ocme-player')?.shadowRoot?.querySelector('video');
    return media && media.readyState >= 1;
  });
  await expect(video).toHaveJSProperty('paused', true);
  await player.hover();
  await player.locator('.hud [data-act="play"]').click();
  await page.waitForFunction(() => {
    const media = document.querySelector('ocme-player')?.shadowRoot?.querySelector('video');
    return media && !media.paused && media.currentTime > 0;
  });
  expect(reports).toEqual([]);
  await player.hover();
  await player.locator('.hud [data-act="mute"]').click();
  await player.locator('.hud [data-act="mute"]').click();
  await page.goto('about:blank');
  expect(reports).toEqual([]);
});

test('intentional live viewing and an equivalent host refresh count one start', async ({ page }) => {
  const reports: { event: string; surface: string; mode: string }[] = [];
  await page.route('https://station.example/**', async route => {
    const req = route.request();
    const path = new URL(req.url()).pathname;
    const headers = {
      'Access-Control-Allow-Origin': 'http://127.0.0.1:4173',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'content-type'
    };
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
    if (path === '/api/telemetry/viewer' && req.method() === 'POST') {
      reports.push(req.postDataJSON());
      return route.fulfill({ status: 202, headers });
    }
    const file = path.split('/').pop() ?? '';
    if (!/^(?:master\.m3u8|playlist\.m3u8|seg_\d+\.ts)$/.test(file)) return route.abort();
    return route.fulfill({
      path: 'tests/fixtures/generated/modeb/' + file,
      contentType: file.endsWith('.ts') ? 'video/mp2t' : 'application/vnd.apple.mpegurl',
      headers
    });
  });
  await page.goto('/svelte-harness?audience');
  const player = page.locator('ocme-player');
  await expect(page.locator('body')).toHaveAttribute('data-bound', 'true');
  await player.evaluate(el => {
    const origin = 'https://station.example';
    const stream = origin + '/api/hls/channel/master.m3u8';
    const node = el as HTMLElement & { channels: unknown[]; tuneChannel(slug: string): void };
    node.channels = [{
      id: 'fixture', name: 'Station', shortName: 'S', slug: 'fixture', tagline: '',
      channelNumber: 1, displayNumber: 'CH 01', sortOrder: 1, directoryVisibility: 'public',
      url: origin, publicOrigin: origin, broadcasterDid: '', hlsUrl: stream, hlsMasterUrl: stream,
      nowPlayingUrl: origin + '/now', tvGuideUrl: origin + '/guide', isFeatured: false,
      featuredRank: null, featuredBadge: null, branding: {}, version: 1
    }];
    node.tuneChannel('fixture');
  });
  await page.waitForFunction(() => {
    const v = document.querySelector('ocme-player')?.shadowRoot?.querySelector('video');
    return v && v.currentTime > 0 && !v.paused;
  }, null, { timeout: 12000 });
  expect(reports).toHaveLength(0);
  await player.hover();
  await player.locator('[data-act="mute"]:visible').first().click({timeout: 3000});
  await expect.poll(() => reports.length, {timeout: 3500}).toBe(1);
  await page.getByText('Refresh settings').click();
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(resolve)));
  await player.hover();
  await player.locator('[data-act="mute"]:visible').first().click({timeout: 3000});
  await expect(page.locator('body')).toHaveAttribute('data-bound', 'true');
  expect(reports).toHaveLength(1);
  expect(reports[0]).toMatchObject({event: 'start', surface: 'hero_watch', mode: 'live'});
});
