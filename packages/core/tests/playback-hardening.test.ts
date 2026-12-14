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
  fetchChannelNowPlaying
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

  it('exports OCME_PLAYER_VERSION 0.3.0', () => {
    expect(OCME_PLAYER_VERSION).toBe('0.3.0');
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
});
