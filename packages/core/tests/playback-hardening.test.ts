// SPDX-License-Identifier: MIT
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const hlsInstances: MockHlsInstance[] = [];

class MockBaseLoader {
  stats = {};
  load() {}
}

class MockHlsInstance {
  static isSupported = vi.fn(() => true);
  static DefaultConfig = { loader: MockBaseLoader };
  static Events = {
    MANIFEST_PARSED: 'hlsManifestParsed',
    LEVEL_SWITCHED: 'hlsLevelSwitched',
    FRAG_LOADED: 'hlsFragLoaded',
    MEDIA_ATTACHED: 'hlsMediaAttached',
    ERROR: 'hlsError'
  };
  static ErrorTypes = {
    NETWORK_ERROR: 'networkError',
    MEDIA_ERROR: 'mediaError',
    OTHER_ERROR: 'otherError'
  };

  config: Record<string, unknown>;
  handlers = new Map<string, Set<(...args: unknown[]) => void>>();
  onceHandlers = new Map<string, Set<(...args: unknown[]) => void>>();
  levels: { height: number; width: number; bitrate: number; videoCodec?: string; audioCodec?: string }[] = [];
  currentLevel = -1;
  liveSyncPosition: number | null = null;
  playingDate: Date | null = null;

  attachMedia = vi.fn();
  loadSource = vi.fn();
  startLoad = vi.fn();
  recoverMediaError = vi.fn();
  swapAudioCodec = vi.fn();
  destroy = vi.fn();

  constructor(config: Record<string, unknown>) {
    this.config = config;
    hlsInstances.push(this);
  }

  on(ev: string, fn: (...args: unknown[]) => void): void {
    if (!this.handlers.has(ev)) this.handlers.set(ev, new Set());
    this.handlers.get(ev)!.add(fn);
  }

  once(ev: string, fn: (...args: unknown[]) => void): void {
    if (!this.onceHandlers.has(ev)) this.onceHandlers.set(ev, new Set());
    this.onceHandlers.get(ev)!.add(fn);
  }

  emit(ev: string, data?: unknown): void {
    for (const fn of [...(this.handlers.get(ev) ?? [])]) fn(ev, data);
    const onces = this.onceHandlers.get(ev);
    if (onces) {
      this.onceHandlers.delete(ev);
      for (const fn of [...onces]) fn(ev, data);
    }
  }
}

vi.mock('hls.js', () => ({
  default: MockHlsInstance
}));

import {
  OCME_PLAYER_VERSION,
  OcmeMediaEngine,
  OcmePlayerController,
  mediaCoordinator,
  fetchChannelNowPlaying,
  isWorkDisabledByKillSwitch
} from '../src/index.js';

interface MockVideo {
  tagName: string;
  src: string;
  muted: boolean;
  volume: number;
  paused: boolean;
  ended: boolean;
  currentTime: number;
  duration: number;
  playbackRate: number;
  videoWidth: number;
  videoHeight: number;
  disableRemotePlayback: boolean;
  disablePictureInPicture: boolean;
  error: { code: number } | null;
  buffered: { length: number; start: (i: number) => number; end: (i: number) => number };
  textTracks: { length: number };
  attributes: Map<string, string>;
  listeners: Map<string, Set<(ev?: unknown) => void>>;
  play: ReturnType<typeof vi.fn>;
  pause: ReturnType<typeof vi.fn>;
  load: ReturnType<typeof vi.fn>;
  setAttribute: (k: string, v: string) => void;
  removeAttribute: (k: string) => void;
  addEventListener: (ev: string, fn: (ev?: unknown) => void) => void;
  removeEventListener: (ev: string, fn: (ev?: unknown) => void) => void;
  dispatch: (ev: string) => void;
  requestPictureInPicture?: ReturnType<typeof vi.fn>;
}

function createMockVideo(): MockVideo {
  const listeners = new Map<string, Set<(ev?: unknown) => void>>();
  const attributes = new Map<string, string>();
  const video: MockVideo = {
    tagName: 'VIDEO',
    src: '',
    muted: false,
    volume: 1,
    paused: true,
    ended: false,
    currentTime: 0,
    duration: Number.POSITIVE_INFINITY,
    playbackRate: 1,
    videoWidth: 1920,
    videoHeight: 1080,
    disableRemotePlayback: false,
    disablePictureInPicture: false,
    error: null,
    buffered: { length: 0, start: () => 0, end: () => 0 },
    textTracks: { length: 0 },
    attributes,
    listeners,
    play: vi.fn(async () => {
      video.paused = false;
    }),
    pause: vi.fn(() => {
      const wasPlaying = !video.paused;
      video.paused = true;
      if (wasPlaying) video.dispatch('pause');
    }),
    load: vi.fn(() => {
      video.paused = true;
    }),
    setAttribute(k: string, v: string) {
      attributes.set(k, v);
    },
    removeAttribute(k: string) {
      attributes.delete(k);
      if (k === 'src') video.src = '';
    },
    addEventListener(ev: string, fn: (ev?: unknown) => void) {
      if (!listeners.has(ev)) listeners.set(ev, new Set());
      listeners.get(ev)!.add(fn);
    },
    removeEventListener(ev: string, fn: (ev?: unknown) => void) {
      listeners.get(ev)?.delete(fn);
    },
    dispatch(ev: string) {
      for (const fn of [...(listeners.get(ev) ?? [])]) fn({ type: ev });
    }
  };
  return video;
}

describe('@ocme/player-core v0.3.0 playback hardening & direct-stream mode', () => {
  beforeEach(() => {
    hlsInstances.length = 0;
    MockHlsInstance.isSupported.mockReturnValue(true);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('exports OCME_PLAYER_VERSION 0.4.2', () => {
    expect(OCME_PLAYER_VERSION).toBe('0.4.2');
  });

  it('exports the controller work gate for public audio receivers', () => {
    const stops = ['did:webvh:prod.ocmeregistry.com:content:track'];
    expect(isWorkDisabledByKillSwitch('did:webvh:did.ocmeregistry.com:content:track', stops)).toBe(true);
    expect(isWorkDisabledByKillSwitch('did:webvh:dev.ocmeregistry.com:content:track', stops)).toBe(false);
  });

  describe('bootstrap and route lifetime', () => {
    const url = 'https://station.example.com/bootstrap';
    const channel = {
      id: 'station', name: 'Station', shortName: 'STA', slug: 'station', tagline: '',
      channelNumber: 5, displayNumber: 'CH 05', sortOrder: 5, directoryVisibility: 'public',
      url: 'https://station.example.com', publicOrigin: 'https://station.example.com',
      broadcasterDid: '', hlsUrl: 'https://station.example.com/live.m3u8',
      hlsMasterUrl: 'https://station.example.com/live.m3u8',
      nowPlayingUrl: 'https://station.example.com/now', tvGuideUrl: 'https://station.example.com/guide',
      isFeatured: false, featuredRank: null, featuredBadge: null, branding: {}, version: 2
    } as const;
    const stop = { schemaVersion: 1, killSwitch: { global: true }, features: { cast: false, airplay: false } };

    const release = { schemaVersion: 1, killSwitch: { global: false } };

    it.each([true, false])('keeps reporter disablement across late config updates (disabled=%s)', async disabled => {
      const endpoint = 'https://collector.example/quality';
      const fetcher = vi.fn<typeof fetch>(async () => Response.json({}));
      vi.stubGlobal('fetch', fetcher);
      const ctrl = new OcmePlayerController({ mode: 'embed', disableQoE: disabled });
      const media = createMockVideo();
      ctrl.attachMedia(media as unknown as HTMLMediaElement);
      try {
        ctrl.setConfig({ ...release, telemetryEndpoint: endpoint });
        await ctrl.loadDirectStream({ channelName: 'Live', hlsUrl: channel.hlsUrl });
        ctrl.setConfig({ ...release, telemetryEndpoint: endpoint });
        media.dispatch('playing');
        const sent = fetcher.mock.calls.filter(([url]) => url === endpoint);
        expect(sent).toHaveLength(disabled ? 0 : 1);
      } finally {
        ctrl.dispose();
      }
    });

    it('honors initial embed restrictions without overriding later manual play or mute choices', async () => {
      vi.stubGlobal('fetch', vi.fn(async () => Response.json({ channels: [channel], config: release })));
      const ctrl = new OcmePlayerController({ mode: 'embed', startPaused: true, startMuted: true });
      const media = createMockVideo();
      ctrl.attachMedia(media as unknown as HTMLMediaElement);
      try {
        await ctrl.loadBootstrap(url, channel.slug);
        hlsInstances.at(-1)!.emit(MockHlsInstance.Events.MANIFEST_PARSED, { levels: [] });
        (ctrl as unknown as { engine: OcmeMediaEngine }).engine.handleOnline();
        expect(media.play).not.toHaveBeenCalled();
        expect(media.muted).toBe(true);
        ctrl.play();
        expect(media.play).toHaveBeenCalledTimes(1);
        ctrl.setMuted(false);
        await ctrl.retry();
        expect(media.muted).toBe(false);
      } finally {
        ctrl.dispose();
      }
    });

    it('retains a blocked direct tune across overlapping stops and restores it just once', async () => {
      const ctrl = new OcmePlayerController();
      ctrl.attachMedia(createMockVideo() as unknown as HTMLMediaElement);
      ctrl.setConfig(stop);
      await ctrl.loadDirectStream({ channelId: 'station', channelName: 'Station', hlsUrl: channel.hlsUrl });
      ctrl.setConfig({ killSwitch: { global: false, disabledChannels: ['station'] } });
      expect(hlsInstances).toHaveLength(0);
      ctrl.setConfig(release);
      ctrl.setConfig(release);
      await vi.waitFor(() => expect(hlsInstances).toHaveLength(1));
      expect(ctrl.getState().error).toBeNull();
      expect(ctrl.getState().manifest?.slug).toBe('station');
      ctrl.dispose();
    });

    it('keeps a collapsed dock closed and quiet when the station returns', async () => {
      vi.stubGlobal('fetch', vi.fn(async () => Response.json({})));
      const ctrl = new OcmePlayerController({ mode: 'mini-dock', collapsed: false });
      const media = createMockVideo();
      ctrl.attachMedia(media as unknown as HTMLMediaElement);
      ctrl.setChannels([{...channel}]);
      await ctrl.tuneChannel(channel.slug);
      ctrl.setConfig({killSwitch:{disabledChannels:[channel.publicOrigin]}});
      ctrl.setCollapsed(true);
      ctrl.setConfig(release);
      expect(ctrl.getState().collapsed).toBe(true);
      expect(ctrl.getState().isPlaying).toBe(false);
      expect(ctrl.getState().error).toBeNull();
      ctrl.dispose();
    });

    it('preserves explicit pause through work recovery, supersession and disposal', async () => {
      const did = 'did:webvh:prod.ocmeregistry.com:content:track';
      const ctrl = new OcmePlayerController();
      const media = createMockVideo();
      ctrl.attachMedia(media as unknown as HTMLMediaElement);
      const work = {
        schemaVersion: 1, kind: 'creator-work', authStrategy: 'public', status: 'vod',
        title: 'Music', sources: [{url: 'https://cdn.example.com/track.mp4', type: 'mp4'}],
        provenance: {contentDid: did, c2paVerificationState: 'none', creators: [], splitState: 'unallocated'}
      };
      await ctrl.loadManifest(work);
      ctrl.pause();
      media.play.mockClear();
      ctrl.setConfig({killSwitch:{disabledWorks:[did]}});
      expect(media.src).toBe('');
      ctrl.setConfig(release);
      expect(media.src).toBe(work.sources[0]!.url);
      expect(media.play).not.toHaveBeenCalled();
      ctrl.setConfig(stop);
      await ctrl.loadManifest({...work, authStrategy:'cookie-session'});
      ctrl.setConfig(release);
      expect(media.src).toBe('');
      ctrl.setConfig(stop);
      await ctrl.loadManifest(work);
      ctrl.dispose();
      ctrl.setConfig(release);
      expect(media.src).toBe('');
    });

    it.each(['before', 'during'])('retains a stop applied %s a directory fetch that omits config', async (when) => {
      const fetch = vi.fn(async () => Response.json({ channels: [channel] }));
      vi.stubGlobal('fetch', fetch);
      const ctrl = new OcmePlayerController();
      ctrl.attachMedia(createMockVideo() as unknown as HTMLMediaElement);
      try {
        if (when === 'before') ctrl.setConfig(stop);
        const pending = ctrl.loadBootstrap(url, channel.slug);
        if (when === 'during') ctrl.setConfig(stop);
        await pending;
        expect(ctrl.getState().channels[0]?.slug).toBe(channel.slug);
        expect(ctrl.getState().config.killSwitch.global).toBe(true);
        expect(ctrl.getState().config.features.cast).toBe(false);
        expect(ctrl.getState().error?.code).toBe('ERR_CHANNEL_DISABLED');
        expect(hlsInstances).toHaveLength(0);
        expect(fetch).toHaveBeenCalledTimes(1);
      } finally {
        ctrl.dispose();
      }
    });

    it('accepts refreshed bootstrap policy when there is no host policy', async () => {
      const fetch = vi.fn()
        .mockResolvedValueOnce(Response.json({ channels: [] }))
        .mockResolvedValueOnce(Response.json({ channels: [channel], config: stop }));
      vi.stubGlobal('fetch', fetch);
      const ctrl = new OcmePlayerController();
      try {
        await ctrl.loadBootstrap(url);
        await ctrl.loadBootstrap(url);
        expect(ctrl.getState().error?.code).toBe('ERR_CHANNEL_DISABLED');
      } finally {
        ctrl.dispose();
      }
    });

    it('ignores a late bootstrap after a second request wins, even in a collapsed dock', async () => {
      let complete!: (response: Response) => void;
      const first = new Promise<Response>(resolve => { complete = resolve; });
      vi.stubGlobal('fetch', vi.fn()
        .mockReturnValueOnce(first)
        .mockResolvedValueOnce(Response.json({ channels: [channel], config: stop })));
      const ctrl = new OcmePlayerController({ mode: 'mini-dock' });
      try {
        const older = ctrl.loadBootstrap(url);
        await ctrl.loadBootstrap(url);
        complete(Response.json({ channels: [] }));
        await older;
        expect(ctrl.getState().channels[0]?.slug).toBe(channel.slug);
        expect(ctrl.getState().config.killSwitch.global).toBe(true);
      } finally {
        ctrl.dispose();
      }
    });

    it('ignores a stale fetch error on navigation but reports an active request failure', async () => {
      vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Offline')));
      const ctrl = new OcmePlayerController();
      await expect(ctrl.loadBootstrap(url)).rejects.toThrow('Offline');
      const pending = ctrl.loadBootstrap(url);
      ctrl.dispose();
      await expect(pending).resolves.toEqual([]);
    });

    it.each(['bootstrap', 'tune'])('cannot restart now-playing after disposal during %s', async (operation) => {
      vi.useFakeTimers();
      const fetch = vi.fn(async () => Response.json({ channels: [channel] }));
      vi.stubGlobal('fetch', fetch);
      const ctrl = new OcmePlayerController();
      ctrl.attachMedia(createMockVideo() as unknown as HTMLMediaElement);
      if (operation === 'tune') ctrl.setChannels([channel]);
      const pending = operation === 'tune' ? ctrl.tuneChannel(channel.slug) : ctrl.loadBootstrap(url);
      ctrl.dispose();
      await pending;
      await vi.advanceTimersByTimeAsync(60_000);
      expect(fetch).toHaveBeenCalledTimes(operation === 'tune' ? 0 : 1);
      if (operation === 'bootstrap') expect(ctrl.getState().channels).toEqual([]);
      expect(vi.getTimerCount()).toBe(0);
    });
  });

  it('denies native output for cookie sessions before loading and restores it only for public sources', async () => {
    const video = createMockVideo();
    const ctrl = new OcmePlayerController();
    const work = {
      schemaVersion: 1, kind: 'creator-work', authStrategy: 'public', status: 'vod',
      title: 'Public work', sources: [{ url: 'https://cdn.example.com/public.mp4', type: 'mp4' }],
      provenance: { c2paVerificationState: 'none', creators: [], splitState: 'unallocated' }
    };
    const restricted = {
      ...work, authStrategy: 'cookie-session',
      sources: [{ url: 'https://cdn.example.com/private.mp4', type: 'mp4' }]
    };
    ctrl.attachMedia(video as unknown as HTMLMediaElement);
    expect(video.disableRemotePlayback).toBe(true);
    await ctrl.loadManifest(work);
    expect(video.disableRemotePlayback).toBe(false);
    expect(video.attributes.get('x-webkit-airplay')).toBe('allow');
    await ctrl.loadManifest(restricted);
    expect(video.src).toBe('https://cdn.example.com/private.mp4');
    expect(video.disableRemotePlayback).toBe(true);
    expect(video.attributes.has('disableremoteplayback')).toBe(true);
    expect(video.attributes.get('x-webkit-airplay')).toBe('deny');
    ctrl.setConfig({ features: { cast: true, airplay: true } });
    expect(video.disableRemotePlayback).toBe(true);
    await ctrl.loadManifest(work);
    expect(video.disableRemotePlayback).toBe(false);
    ctrl.setConfig({ features: { cast: false, airplay: false } });
    expect(video.disableRemotePlayback).toBe(true);
    expect(video.attributes.get('x-webkit-airplay')).toBe('deny');
    ctrl.dispose();
  });

  it('refuses to attach private media until a wireless receiver has disconnected', async () => {
    const video = Object.assign(createMockVideo(), { webkitCurrentPlaybackTargetIsWireless: true });
    const ctrl = new OcmePlayerController();
    ctrl.attachMedia(video as unknown as HTMLMediaElement);
    const restricted = {
      schemaVersion: 1, kind: 'creator-work', authStrategy: 'cookie-session', status: 'vod',
      title: 'Private work', sources: [{ url: 'https://cdn.example.com/private.mp4', type: 'mp4' }],
      provenance: { c2paVerificationState: 'none', creators: [], splitState: 'unallocated' }
    };
    await ctrl.loadManifest(restricted);
    expect(video.src).toBe('');
    expect(ctrl.getState().error?.code).toBe('ERR_REMOTE_OUTPUT_RESTRICTED');
    video.webkitCurrentPlaybackTargetIsWireless = false;
    await ctrl.loadManifest(restricted);
    expect(video.src).toBe('https://cdn.example.com/private.mp4');
    expect(video.disableRemotePlayback).toBe(true);
    ctrl.dispose();
  });

  it.each(['cinema', 'mini-dock', 'hero-ambient'] as const)(
    'preserves explicit sound across channel changes, policy refreshes and retries in %s',
    async (mode) => {
      vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false })));
      const video = createMockVideo();
      const ctrl = new OcmePlayerController({ mode });
      const policy = { schemaVersion: 1, autoplayPolicy: 'muted-autoplay' };
      ctrl.setConfig(policy);
      ctrl.attachMedia(video as unknown as HTMLMediaElement);
      ctrl.setChannels([5, 6].map(channelNumber => {
        const origin = `https://station-${channelNumber}.example.com`;
        const slug = `station-${channelNumber}`;
        return {
          id: slug, name: slug, shortName: slug, slug, tagline: '', channelNumber,
          displayNumber: `CH 0${channelNumber}`, sortOrder: channelNumber, directoryVisibility: 'public',
          url: origin, publicOrigin: origin, broadcasterDid: '',
          hlsUrl: origin + '/live.m3u8', hlsMasterUrl: origin + '/live.m3u8',
          nowPlayingUrl: origin + '/now', tvGuideUrl: origin + '/guide',
          isFeatured: false, featuredRank: null, featuredBadge: null, branding: {}, version: 2
        };
      }));
      try {
        await ctrl.tuneChannel(5);
        expect(video.muted).toBe(true);
        ctrl.toggleMute();
        ctrl.setConfig({ ...policy });
        await ctrl.nextChannel();
        expect(ctrl.getState().activeChannel?.channelNumber).toBe(6);
        expect(ctrl.getState().muted).toBe(false);
        expect(video.muted).toBe(false);
        await ctrl.retry();
        expect(video.muted).toBe(false);
        ctrl.setMuted(true);
        ctrl.setConfig({ ...policy, autoplayPolicy: 'audible-fallback-muted' });
        await ctrl.prevChannel();
        expect(ctrl.getState().muted).toBe(true);
        expect(video.muted).toBe(true);
      } finally {
        ctrl.dispose();
      }
    }
  );

  it('keeps direct stream defaults separate from live volume and mute choices', async () => {
    const ctrl = new OcmePlayerController();
    const video = createMockVideo();
    ctrl.attachMedia(video as unknown as HTMLMediaElement);
    const stream = { channelName: 'Live', hlsUrl: 'https://stream.example.com/live.m3u8', muted: true };
    try {
      await ctrl.loadDirectStream(stream);
      expect(video.muted).toBe(true);
      video.dispatch('playing');
      const claim = vi.spyOn(mediaCoordinator, 'claimActive');
      ctrl.setVolume(0.35);
      expect(claim).toHaveBeenCalledWith(ctrl.instanceId);
      await ctrl.retry();
      expect(video.muted).toBe(false);
      ctrl.setVolume(0);
      await ctrl.loadDirectStream({ ...stream, muted: false });
      expect(video.muted).toBe(true);
      ctrl.toggleMute();
      expect(video.volume).toBe(0.35);
      expect(ctrl.getState().volume).toBe(0.35);
      expect(video.muted).toBe(false);
      ctrl.setConfig({ schemaVersion: 1, autoplayPolicy: 'muted-autoplay' });
      await ctrl.retry();
      expect(video.muted).toBe(false);
    } finally {
      ctrl.dispose();
    }
  });

  it('honors browser denial and gesture-only policy despite a live unmute', async () => {
    const ctrl = new OcmePlayerController({ mode: 'mini-dock' });
    const video = createMockVideo();
    ctrl.attachMedia(video as unknown as HTMLMediaElement);
    const stream = { channelName: 'Live', hlsUrl: 'https://stream.example.com/live.m3u8' };
    try {
      ctrl.setMuted(false);
      ctrl.setConfig({ schemaVersion: 1, autoplayPolicy: 'user-gesture' });
      await ctrl.loadDirectStream({ ...stream, autoplay: true });
      hlsInstances.at(-1)!.emit(MockHlsInstance.Events.MANIFEST_PARSED, { levels: [] });
      expect(video.play).not.toHaveBeenCalled();
      video.play.mockRejectedValueOnce(Object.assign(new Error('Blocked'), { name: 'NotAllowedError' }));
      ctrl.play();
      await Promise.resolve();
      await ctrl.retry();
      expect(ctrl.getState().autoplayBlocked).toBe(true);
      expect(video.muted).toBe(true);
      ctrl.setMuted(false);
      await ctrl.retry();
      expect(video.muted).toBe(false);
      expect(ctrl.getState().autoplayBlocked).toBe(false);
    } finally {
      ctrl.dispose();
    }
  });

  it('treats AbortError as benign in controller.play() and engine tryAutoplay(), and only flags NotAllowedError as autoplayBlocked', async () => {
    const video = createMockVideo();
    const ctrl = new OcmePlayerController({ mode: 'cinema' });
    ctrl.attachMedia(video as unknown as HTMLMediaElement);

    const abortErr = Object.assign(new Error('The play() request was interrupted'), {
      name: 'AbortError'
    });
    video.play.mockRejectedValueOnce(abortErr);

    ctrl.play();
    await Promise.resolve();
    await Promise.resolve();
    expect(ctrl.getState().autoplayBlocked).toBe(false);
    expect(ctrl.getState().muted).toBe(false);
    expect(ctrl.getState().error).toBeNull();

    // Now test NotAllowedError -> marks autoplayBlocked & muted
    const notAllowed = Object.assign(new Error('Autoplay prevented'), { name: 'NotAllowedError' });
    video.play.mockRejectedValueOnce(notAllowed);

    ctrl.play();
    await Promise.resolve();
    await Promise.resolve();
    expect(ctrl.getState().autoplayBlocked).toBe(true);
    expect(ctrl.getState().muted).toBe(true);

    // Also test inside OcmeMediaEngine.tryAutoplay() during load()
    const onAutoplayBlocked = vi.fn();
    const onError = vi.fn();
    const engVideo = createMockVideo();
    engVideo.play.mockRejectedValueOnce(abortErr);
    const engine = new OcmeMediaEngine(engVideo as unknown as HTMLMediaElement, {
      onPlaying: vi.fn(),
      onBuffering: vi.fn(),
      onTimeUpdate: vi.fn(),
      onLevels: vi.fn(),
      onAutoplayBlocked,
      onRecovering: vi.fn(),
      onError,
      onStatsUpdate: vi.fn()
    });
    await engine.load({
      url: 'https://cdn.example.com/vod.mp4',
      type: 'mp4',
      isLive: false,
      autoplay: true,
      muted: false
    });
    expect(onAutoplayBlocked).not.toHaveBeenCalled();
    expect(engVideo.muted).toBe(false);
    expect(onError).not.toHaveBeenCalled();

    engine.dispose();
    ctrl.dispose();
  });

  it('cancels stale concurrent load() calls via loadGeneration so duplicate Hls instances are never attached', async () => {
    const video = createMockVideo();
    const engine = new OcmeMediaEngine(video as unknown as HTMLMediaElement, {
      onPlaying: vi.fn(),
      onBuffering: vi.fn(),
      onTimeUpdate: vi.fn(),
      onLevels: vi.fn(),
      onAutoplayBlocked: vi.fn(),
      onRecovering: vi.fn(),
      onError: vi.fn(),
      onStatsUpdate: vi.fn()
    });

    const p1 = engine.load({
      url: 'https://ch1.example.com/master.m3u8',
      type: 'hls',
      isLive: true,
      autoplay: true,
      muted: false
    });
    const p2 = engine.load({
      url: 'https://ch2.example.com/master.m3u8',
      type: 'hls',
      isLive: true,
      autoplay: true,
      muted: false
    });
    await Promise.all([p1, p2]);

    // Only the winning generation (ch2) should have attached an Hls instance
    expect(hlsInstances).toHaveLength(1);
    expect(hlsInstances[0]?.loadSource).toHaveBeenCalledWith('https://ch2.example.com/master.m3u8');

    // Teardown while another load is in-flight cancels attachment cleanly
    const p3 = engine.load({
      url: 'https://ch3.example.com/master.m3u8',
      type: 'hls',
      isLive: true,
      autoplay: true,
      muted: false
    });
    engine.teardownPlayback();
    await p3;
    expect(hlsInstances).toHaveLength(1);

    engine.dispose();
  });

  it.each([true, false])('recovery requires permission on each gesture-only load (HLS.js %s)', async supported => {
    MockHlsInstance.isSupported.mockReturnValue(supported);
    const media = createMockVideo();
    const ctrl = new OcmePlayerController({ mode: 'embed' });
    ctrl.setConfig({ schemaVersion: 1, autoplayPolicy: 'user-gesture' });
    ctrl.attachMedia(media as unknown as HTMLMediaElement);
    const engine = (ctrl as unknown as { engine: OcmeMediaEngine }).engine;
    const source = { channelName: 'Live', hlsUrl: 'https://station.example/master.m3u8' };
    try {
      await ctrl.loadDirectStream(source);
      const hls = hlsInstances.at(-1);
      hls?.emit(MockHlsInstance.Events.MANIFEST_PARSED, { levels: [] });
      engine.handleOnline();
      expect(media.play).not.toHaveBeenCalled();
      hls?.emit(MockHlsInstance.Events.ERROR, { details: 'bufferAppendError', type: 'mediaError' });
      hls?.emit(MockHlsInstance.Events.MEDIA_ATTACHED, {});
      await Promise.resolve();
      expect(media.play).not.toHaveBeenCalled();
      ctrl.play();
      media.dispatch('playing');
      media.paused = true;
      engine.handleOnline();
      expect(media.play).toHaveBeenCalledTimes(2);
      await ctrl.loadDirectStream({ ...source, hlsUrl: 'https://station.example/next.m3u8' });
      engine.handleOnline();
      expect(media.play).toHaveBeenCalledTimes(2);
    } finally {
      ctrl.dispose();
    }
  });

  it('tracks userPaused across native pause, reconnect, codec recovery, and metadata updates without auto-resuming', async () => {
    vi.useFakeTimers();
    const releaseMock = vi.fn(async () => {});
    vi.stubGlobal('navigator', {
      userAgent: 'Mozilla/5.0 Chrome/130.0.0.0',
      wakeLock: {
        request: vi.fn(async () => ({ release: releaseMock }))
      }
    });

    const video = createMockVideo();
    const ctrl = new OcmePlayerController({ mode: 'cinema' });
    ctrl.attachMedia(video as unknown as HTMLMediaElement);

    await ctrl.loadDirectStream({
      hlsUrl: 'https://live.example.com/master.m3u8',
      channelId: 'ch-1001',
      channelName: 'Live Channel 1001',
      isLive: true,
      autoplay: true,
      muted: false
    });

    const hls = hlsInstances[0]!;
    hls.emit(MockHlsInstance.Events.MANIFEST_PARSED, { levels: [] });
    video.paused = false;
    video.dispatch('playing');
    await Promise.resolve();

    expect(ctrl.getState().isPlaying).toBe(true);
    expect(ctrl.isUserPaused()).toBe(false);

    // Simulate OS media key / PiP native pause directly on <video>
    video.paused = true;
    video.dispatch('pause');
    await Promise.resolve();

    expect(ctrl.getState().isPlaying).toBe(false);
    expect(ctrl.isUserPaused()).toBe(true);
    expect(releaseMock).toHaveBeenCalled();

    video.play.mockClear();
    hls.startLoad.mockClear();
    hls.loadSource.mockClear();
    hls.recoverMediaError.mockClear();

    // Online reconnect, 403 error, fatal MEDIA_ERROR, and metadata update must NEVER auto-resume
    (ctrl as unknown as { engine: OcmeMediaEngine }).engine.handleOnline();
    hls.emit(MockHlsInstance.Events.ERROR, {
      fatal: true,
      type: MockHlsInstance.ErrorTypes.NETWORK_ERROR,
      details: 'fragLoadError',
      response: { code: 403 }
    });
    hls.emit(MockHlsInstance.Events.ERROR, {
      fatal: true,
      type: MockHlsInstance.ErrorTypes.MEDIA_ERROR,
      details: 'bufferAppendError'
    });
    ctrl.updateMetadata({ programTitle: 'Updated Show Title' });
    vi.advanceTimersByTime(20_000);

    expect(video.play).not.toHaveBeenCalled();
    expect(hls.startLoad).not.toHaveBeenCalled();
    expect(hls.loadSource).not.toHaveBeenCalled();
    expect(hls.recoverMediaError).not.toHaveBeenCalled();
    expect(ctrl.getState().isPlaying).toBe(false);
    expect(ctrl.isUserPaused()).toBe(true);
    expect(ctrl.getState().manifest?.epg?.nowPlaying?.title).toBe('Updated Show Title');

    // Explicit retry resets userPaused
    await ctrl.retry();
    expect(ctrl.isUserPaused()).toBe(false);

    ctrl.dispose();
  });

  it('rejoins live edge via startLoad(-1) + liveSyncPosition seek on play() after pause (and reloads manifest on Safari native)', async () => {
    const video = createMockVideo();
    const ctrl = new OcmePlayerController({ mode: 'cinema' });
    ctrl.attachMedia(video as unknown as HTMLMediaElement);

    await ctrl.loadDirectStream({
      hlsUrl: 'https://live.example.com/master.m3u8',
      channelName: 'Live Edge Test',
      isLive: true,
      autoplay: true,
      muted: false
    });

    const hls = hlsInstances[0]!;
    hls.emit(MockHlsInstance.Events.MANIFEST_PARSED, { levels: [] });
    video.currentTime = 15;
    video.paused = false;
    video.dispatch('playing');

    ctrl.pause();
    expect(ctrl.isUserPaused()).toBe(true);

    // Simulate live edge moving forward while paused (>30s)
    hls.liveSyncPosition = 140;
    hls.startLoad.mockClear();
    video.play.mockClear();

    ctrl.play();
    expect(ctrl.isUserPaused()).toBe(false);
    expect(hls.startLoad).toHaveBeenCalledWith(-1);
    expect(video.currentTime).toBe(140);
    expect(video.play).toHaveBeenCalledOnce();
    ctrl.dispose();

    // Now test Safari native HLS live resume + reconnect
    MockHlsInstance.isSupported.mockReturnValue(false);
    const safariVideo = createMockVideo();
    const safariCtrl = new OcmePlayerController({ mode: 'cinema' });
    safariCtrl.attachMedia(safariVideo as unknown as HTMLMediaElement);

    await safariCtrl.loadDirectStream({
      hlsUrl: 'https://safari.example.com/master.m3u8',
      channelName: 'Safari Live',
      isLive: true,
      autoplay: true,
      muted: false
    });
    safariVideo.paused = false;
    safariVideo.dispatch('playing');

    safariCtrl.pause();
    safariVideo.load.mockClear();
    safariVideo.play.mockClear();

    safariCtrl.play();
    expect(safariVideo.src).toContain('https://safari.example.com/master.m3u8?_live=');
    expect(safariVideo.load).toHaveBeenCalledOnce();
    expect(safariVideo.play).toHaveBeenCalledOnce();

    // Safari handleOnline() while playing reloads src and calls play()
    safariVideo.load.mockClear();
    safariVideo.play.mockClear();
    (safariCtrl as unknown as { engine: OcmeMediaEngine }).engine.handleOnline();
    expect(safariVideo.load).toHaveBeenCalledOnce();
    expect(safariVideo.play).toHaveBeenCalledOnce();

    safariCtrl.dispose();
  });

  it('resets retryAttempt and codecRecoveryStep on healthy playing so 24/7 streams never permanently exhaust the 6-retry cap', async () => {
    vi.useFakeTimers();
    const video = createMockVideo();
    const onError = vi.fn();
    const onRecovering = vi.fn();

    const engine = new OcmeMediaEngine(video as unknown as HTMLMediaElement, {
      onPlaying: vi.fn(),
      onBuffering: vi.fn(),
      onTimeUpdate: vi.fn(),
      onLevels: vi.fn(),
      onAutoplayBlocked: vi.fn(),
      onRecovering,
      onError,
      onStatsUpdate: vi.fn()
    });

    await engine.load({
      url: 'https://live247.example.com/master.m3u8',
      type: 'hls',
      isLive: true,
      autoplay: true,
      muted: false
    });
    const hls = hlsInstances[0]!;

    // Trigger 5 transient network blips
    for (let i = 0; i < 5; i++) {
      hls.emit(MockHlsInstance.Events.ERROR, {
        fatal: true,
        type: MockHlsInstance.ErrorTypes.NETWORK_ERROR,
        details: 'fragLoadError'
      });
      vi.advanceTimersByTime(20_000);
    }
    expect(onError).not.toHaveBeenCalled();

    // Playback recovers and sustains playing -> counters reset!
    video.paused = false;
    video.dispatch('playing');

    // Trigger 5 MORE network blips later -> must NOT hit the 6-retry fatal cap
    for (let i = 0; i < 5; i++) {
      hls.emit(MockHlsInstance.Events.ERROR, {
        fatal: true,
        type: MockHlsInstance.ErrorTypes.NETWORK_ERROR,
        details: 'fragLoadError'
      });
      vi.advanceTimersByTime(20_000);
    }
    expect(onError).not.toHaveBeenCalled();
    expect(onRecovering).toHaveBeenCalledTimes(10);

    // 1 more without playing -> hits attempt 6, next one emits fatal ERR_STREAM_UNAVAILABLE
    hls.emit(MockHlsInstance.Events.ERROR, {
      fatal: true,
      type: MockHlsInstance.ErrorTypes.NETWORK_ERROR,
      details: 'fragLoadError'
    });
    vi.advanceTimersByTime(20_000);
    hls.emit(MockHlsInstance.Events.ERROR, {
      fatal: true,
      type: MockHlsInstance.ErrorTypes.NETWORK_ERROR,
      details: 'fragLoadError'
    });
    expect(onError).toHaveBeenCalledWith('ERR_STREAM_UNAVAILABLE', expect.any(String), true);

    engine.dispose();
  });

  it('tracks Safari native PiP on attach, external changes, replacement and disposal', () => {
    const ctrl = new OcmePlayerController();
    const video = Object.assign(createMockVideo(), { webkitPresentationMode: 'picture-in-picture' });
    const replacement = createMockVideo();
    const event = 'webkitpresentationmodechanged';
    ctrl.attachMedia(video as unknown as HTMLMediaElement);
    expect(ctrl.getState().isInPip).toBe(true);
    video.webkitPresentationMode = 'inline';
    video.dispatch(event);
    expect(ctrl.getState().isInPip).toBe(false);
    video.webkitPresentationMode = 'picture-in-picture';
    video.dispatch(event);
    expect(ctrl.getState().isInPip).toBe(true);
    ctrl.attachMedia(replacement as unknown as HTMLMediaElement);
    expect(video.listeners.get(event)?.size).toBe(0);
    expect(ctrl.getState().isInPip).toBe(false);
    ctrl.dispose();
    expect(replacement.listeners.get(event)?.size).toBe(0);
  });

  it('tracks PiP state reactively and safely no-ops in SSR environments', async () => {
    // SSR no-op
    const ssrCtrl = new OcmePlayerController();
    expect(ssrCtrl.getState().pipSupported).toBe(false);
    expect(ssrCtrl.getState().isInPip).toBe(false);
    await expect(ssrCtrl.togglePictureInPicture()).resolves.toBe(false);
    ssrCtrl.dispose();

    // Browser PiP mock
    let pipEl: unknown = null;
    const mockDoc = {
      visibilityState: 'visible',
      pictureInPictureEnabled: true,
      get pictureInPictureElement() {
        return pipEl;
      },
      exitPictureInPicture: vi.fn(async () => {
        pipEl = null;
      }),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn()
    };
    const mockWin: Record<string, unknown> = {
      addEventListener: vi.fn(),
      removeEventListener: vi.fn()
    };
    mockWin.top = mockWin;
    vi.stubGlobal('document', mockDoc);
    vi.stubGlobal('window', mockWin);

    const video = createMockVideo();
    video.requestPictureInPicture = vi.fn(async () => {
      pipEl = video;
      return {};
    });

    const ctrl = new OcmePlayerController();
    ctrl.attachMedia(video as unknown as HTMLMediaElement);
    expect(ctrl.getState().pipSupported).toBe(true);
    expect(ctrl.getState().isInPip).toBe(false);

    await expect(ctrl.togglePictureInPicture()).resolves.toBe(true);
    expect(ctrl.getState().isInPip).toBe(true);
    expect(video.requestPictureInPicture).toHaveBeenCalledOnce();

    await expect(ctrl.togglePictureInPicture()).resolves.toBe(false);
    expect(ctrl.getState().isInPip).toBe(false);
    expect(mockDoc.exitPictureInPicture).toHaveBeenCalledOnce();

    // External enter/leave PiP events keep state in sync
    video.dispatch('enterpictureinpicture');
    expect(ctrl.getState().isInPip).toBe(true);
    video.dispatch('leavepictureinpicture');
    expect(ctrl.getState().isInPip).toBe(false);

    ctrl.dispose();
  });

  it('supports headless loadDirectStream + non-destructive updateMetadata with zero redundant fetches and SSRF protection', async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);

    const actionHandlers = new Map<string, ((details?: unknown) => void) | null>();
    const mockMediaSession = {
      metadata: null as unknown,
      playbackState: 'none',
      setActionHandler: vi.fn((act: string, fn: ((details?: unknown) => void) | null) => {
        actionHandlers.set(act, fn);
      }),
      setPositionState: vi.fn()
    };
    class MockMediaMetadata {
      title: string;
      artist: string;
      album: string;
      artwork: MediaImage[];
      constructor(init: { title: string; artist: string; album: string; artwork: MediaImage[] }) {
        this.title = init.title;
        this.artist = init.artist;
        this.album = init.album;
        this.artwork = init.artwork;
      }
    }
    vi.stubGlobal('MediaMetadata', MockMediaMetadata);
    vi.stubGlobal('navigator', {
      userAgent: 'Mozilla/5.0 Chrome/130.0.0.0',
      mediaSession: mockMediaSession
    });

    const video = createMockVideo();
    const onPrev = vi.fn();
    const onNext = vi.fn();
    const ctrl = new OcmePlayerController({ workerPath: '/hls.worker.js' });
    ctrl.attachMedia(video as unknown as HTMLMediaElement);

    // SSRF guard blocks unsafe direct stream URL
    await ctrl.loadDirectStream({
      hlsUrl: 'http://127.0.0.1:8080/internal.m3u8',
      channelName: 'Blocked'
    });
    expect(ctrl.getState().error?.code).toBe('ERR_SSRF_BLOCKED');
    expect(hlsInstances).toHaveLength(0);

    // Valid direct stream
    await ctrl.loadDirectStream({
      hlsUrl: 'https://stream.ocmeco.org/ch01/master.m3u8',
      channelId: 'ch-01',
      channelName: 'OCME Flagship',
      channelCode: 'CH 01',
      programTitle: 'Morning Mix',
      creatorName: 'DJ Alpha',
      artworkUrl: 'https://cdn.ocmeco.org/art1.webp',
      isLive: true,
      autoplay: true,
      muted: false,
      onPrevChannel: onPrev,
      onNextChannel: onNext
    });

    expect(fetchSpy).not.toHaveBeenCalled();
    expect(hlsInstances).toHaveLength(1);
    expect(hlsInstances[0]?.config.enableWorker).toBe(true);
    expect(hlsInstances[0]?.config.workerPath).toBe('/hls.worker.js');

    video.paused = false;
    video.dispatch('playing');

    expect((mockMediaSession.metadata as MockMediaMetadata).title).toBe('Morning Mix');
    expect((mockMediaSession.metadata as MockMediaMetadata).artist).toBe('DJ Alpha');
    actionHandlers.get('previoustrack')?.();
    actionHandlers.get('nexttrack')?.();
    expect(onPrev).toHaveBeenCalledOnce();
    expect(onNext).toHaveBeenCalledOnce();

    // 60s TV guide refresh via updateMetadata must NOT teardown/reload HLS or video
    video.load.mockClear();
    hlsInstances[0]!.destroy.mockClear();
    hlsInstances[0]!.loadSource.mockClear();

    ctrl.updateMetadata({
      programTitle: 'Afternoon Beats',
      creatorName: 'DJ Beta',
      artworkUrl: 'https://cdn.ocmeco.org/art2.webp'
    });

    expect(hlsInstances).toHaveLength(1);
    expect(hlsInstances[0]!.destroy).not.toHaveBeenCalled();
    expect(hlsInstances[0]!.loadSource).not.toHaveBeenCalled();
    expect(video.load).not.toHaveBeenCalled();
    expect((mockMediaSession.metadata as MockMediaMetadata).title).toBe('Afternoon Beats');
    expect((mockMediaSession.metadata as MockMediaMetadata).artist).toBe('DJ Beta');
    expect(fetchSpy).not.toHaveBeenCalled();

    ctrl.dispose();
  });

  it('falls back to curItem.contentDid and curItem.mediaDid in fetchChannelNowPlaying when firstProg.contentDid is missing', async () => {
    const channel = {
      id: 'ch1',
      name: 'Test Channel',
      shortName: 'TEST',
      slug: 'test',
      tagline: 'Live',
      channelNumber: 1,
      displayNumber: 'CH 01',
      sortOrder: 1,
      directoryVisibility: 'public' as const,
      url: 'https://broadcast.example.com',
      publicOrigin: 'https://broadcast.example.com',
      broadcasterDid: 'did:webvh:prod.ocmeregistry.com:broadcaster:test',
      hlsUrl: 'https://broadcast.example.com/master.m3u8',
      hlsMasterUrl: 'https://broadcast.example.com/master.m3u8',
      nowPlayingUrl: 'https://broadcast.example.com/api/now-playing',
      tvGuideUrl: 'https://broadcast.example.com/tv-guide',
      isFeatured: false,
      featuredRank: null,
      featuredBadge: null,
      branding: {},
      version: 2
    };

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          currentItem: {
            title: 'Fallback Content DID Track',
            contentDid: 'did:webvh:prod.ocmeregistry.com:content:item-1'
          },
          attribution: { creators: [] }
        })
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          currentItem: {
            title: 'Fallback Media DID Track',
            mediaDid: 'did:webvh:prod.ocmeregistry.com:content:media-2'
          }
        })
      });
    vi.stubGlobal('fetch', fetchMock);

    const res1 = await fetchChannelNowPlaying(channel);
    expect(res1?.nowPlaying?.contentDid).toBe('did:webvh:prod.ocmeregistry.com:content:item-1');
    expect(res1?.provenance?.contentDid).toBe('did:webvh:prod.ocmeregistry.com:content:item-1');

    const res2 = await fetchChannelNowPlaying(channel);
    expect(res2?.nowPlaying?.contentDid).toBe('did:webvh:prod.ocmeregistry.com:content:media-2');
    expect(res2?.provenance?.contentDid).toBe('did:webvh:prod.ocmeregistry.com:content:media-2');
  });

  it('prevents stale tuneChannel() from starting now-playing fetch/polling after superseded by loadDirectStream()', async () => {
    vi.useFakeTimers();
    const fetchSpy = vi.fn(async () => ({ ok: true, json: async () => ({}) }));
    vi.stubGlobal('fetch', fetchSpy);

    const video = createMockVideo();
    const ctrl = new OcmePlayerController();
    ctrl.attachMedia(video as unknown as HTMLMediaElement);
    ctrl.setChannels([
      {
        id: 'ch-a',
        name: 'Channel A',
        shortName: 'CHA',
        slug: 'ch-a',
        tagline: 'Live A',
        channelNumber: 1,
        displayNumber: 'CH 01',
        sortOrder: 1,
        directoryVisibility: 'public',
        url: 'https://a.example.com',
        publicOrigin: 'https://a.example.com',
        broadcasterDid: '',
        hlsUrl: 'https://a.example.com/master.m3u8',
        hlsMasterUrl: 'https://a.example.com/master.m3u8',
        nowPlayingUrl: 'https://a.example.com/api/now-playing',
        tvGuideUrl: 'https://a.example.com/tv-guide',
        isFeatured: false,
        featuredRank: null,
        featuredBadge: null,
        branding: {},
        version: 2
      }
    ]);

    const tunePromise = ctrl.tuneChannel('ch-a');
    // Immediately supersede with direct stream before tuneChannel awaits engine.load()
    const directPromise = ctrl.loadDirectStream({
      hlsUrl: 'https://direct.example.com/master.m3u8',
      channelName: 'Direct Override'
    });
    await Promise.all([tunePromise, directPromise]);
    vi.advanceTimersByTime(60_000);

    // Zero now-playing fetches or polling should have fired for superseded ch-a
    expect(fetchSpy).not.toHaveBeenCalled();
    ctrl.dispose();
  });

  it('explicitly resets isPlaying/isBuffering and releases WakeLock on kill-switch, SSRF block, disabled work, and coming_soon teardown', async () => {
    const releaseMock = vi.fn(async () => {});
    vi.stubGlobal('navigator', {
      userAgent: 'Mozilla/5.0 Chrome/130.0.0.0',
      wakeLock: {
        request: vi.fn(async () => ({ release: releaseMock }))
      }
    });

    const video = createMockVideo();
    const ctrl = new OcmePlayerController({ mode: 'cinema' });
    ctrl.attachMedia(video as unknown as HTMLMediaElement);

    const startPlaying = async () => {
      await ctrl.loadDirectStream({
        hlsUrl: 'https://ok.example.com/master.m3u8',
        channelName: 'OK',
        isLive: true,
        autoplay: true,
        muted: false
      });
      video.paused = false;
      video.dispatch('playing');
      await Promise.resolve();
      expect(ctrl.getState().isPlaying).toBe(true);
    };

    // 1. SSRF block in loadDirectStream
    await startPlaying();
    releaseMock.mockClear();
    await ctrl.loadDirectStream({
      hlsUrl: 'http://127.0.0.1/internal.m3u8',
      channelName: 'Blocked'
    });
    expect(ctrl.getState().isPlaying).toBe(false);
    expect(ctrl.getState().isBuffering).toBe(false);
    expect(releaseMock).toHaveBeenCalled();

    // 2. Kill-switch in tuneChannel
    ctrl.setConfig({
      schemaVersion: 1,
      killSwitch: {
        global: false,
        disabledChannels: ['killed-ch'],
        disabledWorks: ['did:ocme:killed-work']
      }
    });
    ctrl.setChannels([
      {
        id: 'ch-killed',
        name: 'Killed',
        shortName: 'KILL',
        slug: 'killed-ch',
        tagline: 'Killed',
        channelNumber: 2,
        displayNumber: 'CH 02',
        sortOrder: 2,
        directoryVisibility: 'public',
        url: 'https://killed.example.com',
        publicOrigin: 'https://killed.example.com',
        broadcasterDid: '',
        hlsUrl: 'https://killed.example.com/master.m3u8',
        hlsMasterUrl: 'https://killed.example.com/master.m3u8',
        nowPlayingUrl: 'https://killed.example.com/now',
        tvGuideUrl: 'https://killed.example.com/guide',
        isFeatured: false,
        featuredRank: null,
        featuredBadge: null,
        branding: {},
        version: 2
      }
    ]);
    await startPlaying();
    releaseMock.mockClear();
    await ctrl.tuneChannel('killed-ch');
    expect(ctrl.getState().isPlaying).toBe(false);
    expect(ctrl.getState().isBuffering).toBe(false);
    expect(ctrl.getState().error?.code).toBe('ERR_CHANNEL_DISABLED');
    expect(releaseMock).toHaveBeenCalled();

    // 3. Disabled work in loadManifest
    await startPlaying();
    releaseMock.mockClear();
    await ctrl.loadManifest({
      schemaVersion: 1,
      kind: 'creator-work',
      authStrategy: 'public',
      status: 'vod',
      title: 'Killed Work',
      sources: [{ url: 'https://cdn.example.com/work.m3u8', type: 'hls' }],
      provenance: {
        c2paVerificationState: 'none',
        contentDid: 'did:ocme:killed-work',
        creators: [],
        splitState: 'unallocated'
      }
    });
    expect(ctrl.getState().isPlaying).toBe(false);
    expect(ctrl.getState().isBuffering).toBe(false);
    expect(ctrl.getState().error?.code).toBe('ERR_WORK_DISABLED');
    expect(releaseMock).toHaveBeenCalled();

    // 4. coming_soon manifest teardown
    await startPlaying();
    releaseMock.mockClear();
    await ctrl.loadManifest({
      schemaVersion: 1,
      kind: 'live-channel',
      authStrategy: 'public',
      status: 'coming_soon',
      title: 'Soon',
      sources: [],
      provenance: { c2paVerificationState: 'none', creators: [], splitState: 'dynamic' }
    });
    expect(ctrl.getState().isPlaying).toBe(false);
    expect(ctrl.getState().isBuffering).toBe(false);
    expect(releaseMock).toHaveBeenCalled();

    ctrl.dispose();
  });

  it('starts VOD HLS loading on play() when user paused before MANIFEST_PARSED fired', async () => {
    const video = createMockVideo();
    const ctrl = new OcmePlayerController();
    ctrl.attachMedia(video as unknown as HTMLMediaElement);

    await ctrl.loadDirectStream({
      hlsUrl: 'https://vod.example.com/master.m3u8',
      channelName: 'VOD Test',
      isLive: false,
      autoplay: true,
      muted: false
    });
    const hls = hlsInstances[0]!;

    // User pauses BEFORE MANIFEST_PARSED arrives
    ctrl.pause();
    hls.emit(MockHlsInstance.Events.MANIFEST_PARSED, { levels: [] });
    expect(hls.startLoad).not.toHaveBeenCalled();

    // User clicks play -> must call startLoad(0) for VOD since load was never started
    ctrl.play();
    expect(hls.startLoad).toHaveBeenCalledWith(0);
    expect(video.play).toHaveBeenCalled();

    ctrl.dispose();
  });

  it('updates programTitle, creatorName, channelCode, and channelName independently without clobbering in updateMetadata()', async () => {
    const video = createMockVideo();
    const ctrl = new OcmePlayerController();
    ctrl.attachMedia(video as unknown as HTMLMediaElement);

    await ctrl.loadDirectStream({
      hlsUrl: 'https://stream.example.com/master.m3u8',
      channelName: 'Original Channel',
      channelCode: 'CH 09',
      programTitle: 'Original Show',
      creatorName: 'Original Creator'
    });

    // Updating channelName alone must NOT clobber programTitle, creatorName, or channelCode
    ctrl.updateMetadata({ channelName: 'Renamed Channel' });
    expect(ctrl.getState().manifest?.title).toBe('Original Show');
    expect(ctrl.getState().manifest?.epg?.nowPlaying?.title).toBe('Original Show');
    expect(ctrl.getState().manifest?.epg?.nowPlaying?.creatorName).toBe('Original Creator');
    expect(ctrl.getState().manifest?.subtitle).toBe('CH 09');

    // Updating each field individually updates only that field
    ctrl.updateMetadata({ programTitle: 'New Show' });
    expect(ctrl.getState().manifest?.title).toBe('New Show');
    expect(ctrl.getState().manifest?.epg?.nowPlaying?.title).toBe('New Show');
    expect(ctrl.getState().manifest?.epg?.nowPlaying?.creatorName).toBe('Original Creator');
    expect(ctrl.getState().manifest?.subtitle).toBe('CH 09');

    ctrl.updateMetadata({ creatorName: 'New Creator' });
    expect(ctrl.getState().manifest?.title).toBe('New Show');
    expect(ctrl.getState().manifest?.epg?.nowPlaying?.creatorName).toBe('New Creator');
    expect(ctrl.getState().manifest?.subtitle).toBe('CH 09');

    ctrl.updateMetadata({ channelCode: 'CH 1001' });
    expect(ctrl.getState().manifest?.subtitle).toBe('CH 1001');
    expect(ctrl.getState().manifest?.title).toBe('New Show');
    expect(ctrl.getState().manifest?.epg?.nowPlaying?.creatorName).toBe('New Creator');

    ctrl.dispose();
  });

  it('stores normalized safeUrl, never returns raw unvalidated reload URL, and skips hls-only watchdog on Safari native HLS', async () => {
    const setIntervalSpy = vi.spyOn(globalThis, 'setInterval');
    vi.stubGlobal('navigator', {
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15',
      platform: 'MacIntel',
      maxTouchPoints: 0
    });
    vi.stubGlobal('document', {
      createElement: () => ({ canPlayType: () => 'probably' })
    });

    const video = createMockVideo();
    const engine = new OcmeMediaEngine(video as unknown as HTMLMediaElement, {
      onPlaying: vi.fn(),
      onBuffering: vi.fn(),
      onTimeUpdate: vi.fn(),
      onLevels: vi.fn(),
      onAutoplayBlocked: vi.fn(),
      onRecovering: vi.fn(),
      onError: vi.fn(),
      onStatsUpdate: vi.fn()
    });

    await engine.load({
      url: '  https://safari.example.com/master.m3u8  ',
      type: 'hls',
      isLive: true,
      autoplay: false,
      muted: true
    });

    // Normalized URL stored (no surrounding whitespace) and no hls watchdog interval started
    expect(video.src).toBe('https://safari.example.com/master.m3u8');
    expect(setIntervalSpy).not.toHaveBeenCalled();

    // Tampered/invalid URL in currentOptions must return null from resolveSafeReloadUrl()
    (engine as unknown as { currentOptions: { url: string } }).currentOptions.url = 'javascript:alert(1)';
    const reloaded = (engine as unknown as { resolveSafeReloadUrl: () => string | null }).resolveSafeReloadUrl();
    expect(reloaded).toBeNull();

    engine.dispose();
  });

  it('enforces killSwitch.disabledWorks across legacy/SCID-first and prod/did equivalence while isolating dev vs prod', async () => {
    const scid44 = 'QmcRD4wkPPi6dig81r5sLj9Zm1gDCL4zgpEj9CfuRrGbz';
    const scidDid = `did:webvh:${scid44}:did.ocmeregistry.com:content:track-killed`;
    const legacyProdDid = 'did:webvh:prod.ocmeregistry.com:content:track-killed';
    const devDid = `did:webvh:${scid44}:dev.ocmeregistry.com:content:track-killed`;

    const releaseMock = vi.fn(async () => {});
    vi.stubGlobal('navigator', {
      userAgent: 'Mozilla/5.0 Chrome/130.0.0.0',
      wakeLock: {
        request: vi.fn(async () => ({ release: releaseMock }))
      }
    });

    const video = createMockVideo();
    const ctrl = new OcmePlayerController({ mode: 'cinema' });
    ctrl.attachMedia(video as unknown as HTMLMediaElement);
    ctrl.setConfig({
      schemaVersion: 1,
      killSwitch: {
        global: false,
        disabledWorks: [legacyProdDid]
      }
    });

    // Dev DID with matching SCID/id must NOT be blocked by prod kill-switch
    await ctrl.loadManifest({
      schemaVersion: 1,
      kind: 'creator-work',
      authStrategy: 'public',
      status: 'vod',
      title: 'Dev Track',
      sources: [{ url: 'https://cdn.example.com/dev.m3u8', type: 'hls' }],
      provenance: {
        c2paVerificationState: 'none',
        contentDid: devDid,
        creators: [],
        splitState: 'unallocated'
      }
    });
    expect(ctrl.getState().error).toBeNull();
    video.paused = false;
    video.dispatch('playing');
    await Promise.resolve();
    expect(ctrl.getState().isPlaying).toBe(true);

    // SCID-first did.ocmeregistry.com variant of killed prod work MUST be blocked
    releaseMock.mockClear();
    await ctrl.loadManifest({
      schemaVersion: 1,
      kind: 'creator-work',
      authStrategy: 'public',
      status: 'vod',
      title: 'Killed Prod Work',
      sources: [{ url: 'https://cdn.example.com/killed.m3u8', type: 'hls' }],
      provenance: {
        c2paVerificationState: 'none',
        contentDid: scidDid,
        creators: [],
        splitState: 'unallocated'
      }
    });
    expect(ctrl.getState().isPlaying).toBe(false);
    expect(ctrl.getState().error?.code).toBe('ERR_WORK_DISABLED');
    expect(releaseMock).toHaveBeenCalled();

    ctrl.dispose();
  });
});
