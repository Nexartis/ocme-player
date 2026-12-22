// SPDX-License-Identifier: MIT
import { describe, expect, it, vi } from 'vitest';
import {
  OcmePlayerController,
  buildMediaSessionArtwork,
  clampTooltipLeftPx,
  computeEpgLagSec,
  handlePlayerKeydown,
  mediaCoordinator,
  parseSpriteVtt,
  sanitizeUntrustedText
} from '../src/index.js';

describe('@ocme/player-core', () => {
  it('parses WebVTT sprites and clamps hover tooltips inside stage bounds', () => {
    const vtt = [
      'WEBVTT',
      '',
      '00:00:00.000 --> 00:00:10.000',
      'sprites.jpg#xywh=0,0,160,90',
      '',
      '00:00:10.000 --> 00:00:20.000',
      'sprites.jpg#xywh=160,0,160,90'
    ].join('\n');
    const cues = parseSpriteVtt(vtt, 'https://cdn.example.com/hls/master.m3u8');
    expect(cues).toHaveLength(2);
    expect(cues[1]?.imageUrl).toBe('https://cdn.example.com/hls/sprites.jpg');
    expect(clampTooltipLeftPx(0.0, 400, 160, 8)).toBe(8);
    expect(clampTooltipLeftPx(1.0, 400, 160, 8)).toBe(232);
  });

  it('strips Unicode bidi overrides and control chars from untrusted WebMCP text', () => {
    const dirty = 'Track\u202eEvil\u0007Title';
    expect(sanitizeUntrustedText(dirty)).toBe('TrackEvilTitle');
  });

  it('enforces WCAG 2.1.4 keyboard scoping and disables Ctrl+K outside cinema mode', () => {
    const togglePalette = vi.fn();
    const togglePlay = vi.fn();
    const handlers = {
      togglePlay,
      toggleMute: vi.fn(),
      toggleFullscreen: vi.fn(),
      toggleCaptions: vi.fn(),
      toggleStats: vi.fn(),
      toggleGuide: vi.fn(),
      togglePalette,
      seekBy: vi.fn(),
      adjustVolume: vi.fn(),
      dialChannel: vi.fn(),
      prevChannel: vi.fn(),
      nextChannel: vi.fn(),
      escape: vi.fn()
    };

    const ctrlK = {
      key: 'k',
      ctrlKey: true,
      metaKey: false,
      altKey: false,
      target: null,
      preventDefault: vi.fn()
    } as unknown as KeyboardEvent;
    expect(handlePlayerKeydown(ctrlK, { enabled: true, isCinemaMode: false }, handlers)).toBe(false);
    expect(handlePlayerKeydown(ctrlK, { enabled: true, isCinemaMode: true }, handlers)).toBe(true);
    expect(togglePalette).toHaveBeenCalledOnce();

    const space = {
      key: ' ',
      ctrlKey: false,
      metaKey: false,
      altKey: false,
      target: null,
      preventDefault: vi.fn()
    } as unknown as KeyboardEvent;
    expect(handlePlayerKeydown(space, { enabled: false, isCinemaMode: true }, handlers)).toBe(false);
    expect(togglePlay).not.toHaveBeenCalled();

    const info = { ...space, key: 'i', preventDefault: vi.fn() };
    const { toggleStats, ...withoutStats } = handlers;
    expect(handlePlayerKeydown(info, { enabled: true, isCinemaMode: true }, withoutStats)).toBe(false);
    expect(info.preventDefault).not.toHaveBeenCalled();
    expect(handlePlayerKeydown(info, { enabled: true, isCinemaMode: true }, handlers)).toBe(true);
    expect(toggleStats).toHaveBeenCalledOnce();
  });

  it('computes EPG lag and handles omarchy-sentinel-session non-fatal auth error cleanly', async () => {
    expect(computeEpgLagSec(1_000_000, 1_009_000)).toBe(9);
    const ctrl = new OcmePlayerController({ mode: 'embed' });
    await ctrl.loadManifest({
      schemaVersion: 1,
      kind: 'live-channel',
      authStrategy: 'omarchy-sentinel-session',
      status: 'live',
      title: 'Protected Door',
      sources: [{ url: 'https://www.musicvideochannel.ai/api/hls/partner/omarchytv/playlist.m3u8', type: 'hls' }],
      provenance: { c2paVerificationState: 'none', creators: [], splitState: 'dynamic' }
    });
    expect(ctrl.getState().error?.code).toBe('ERR_NATIVE_AUTH_REQUIRED');
    ctrl.dispose();
  });

  it('builds multi-size CarPlay/Android Auto artwork without extensionless MIME traps and defers mini-dock collapsed fetch', () => {
    const webpArt = buildMediaSessionArtwork('https://cdn.example.com/poster.webp');
    expect(webpArt.length).toBeGreaterThanOrEqual(6);
    expect(webpArt[0]).toMatchObject({ src: 'https://cdn.example.com/poster.webp', type: 'image/webp' });

    const noExtArt = buildMediaSessionArtwork('https://cdn.example.com/thumbnail');
    expect(noExtArt[0]?.type).toBeUndefined();

    const mini = new OcmePlayerController({ mode: 'mini-dock', collapsed: true });
    expect(mini.getState().collapsed).toBe(true);
    mini.setChannels([
      {
        id: 'ch1',
        name: 'Channel One',
        shortName: 'CH 01',
        slug: 'ch-01',
        tagline: 'Live',
        channelNumber: 1,
        displayNumber: 'CH 01',
        sortOrder: 1,
        directoryVisibility: 'public',
        url: 'https://broadcastcubi.link',
        publicOrigin: 'https://broadcastcubi.link',
        broadcasterDid: 'did:webvh:prod.ocmeregistry.com:broadcaster:ch-01',
        hlsUrl: 'https://broadcastcubi.link/api/hls/channel/master.m3u8',
        hlsMasterUrl: 'https://broadcastcubi.link/api/hls/channel/master.m3u8',
        nowPlayingUrl: 'https://broadcastcubi.link/api/broadcasts/schedule/weekly/now-playing',
        tvGuideUrl: 'https://broadcastcubi.link/tv-guide',
        isFeatured: true,
        featuredRank: 1,
        featuredBadge: null,
        branding: {},
        version: 2
      }
    ]);
    // Still collapsed -> does not eagerly tune
    expect(mini.getState().activeChannel).toBeNull();
    mini.setCollapsed(false);
    expect(mini.getState().collapsed).toBe(false);
    expect(mini.getState().activeChannel?.slug).toBe('ch-01');
    expect(typeof mediaCoordinator.updatePosition).toBe('function');
    mini.dispose();
  });
});
