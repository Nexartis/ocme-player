// SPDX-License-Identifier: MIT
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { OcmePlayerElement } from '@ocme/player-web';
import type { OcmePlayerState } from '@ocme/player-core';
import { DEFAULT_PLAYER_CONFIG_V1 as config } from '@ocme/player-schemas/runtime';
import { followAudience, type PlayerAudienceOptions } from '../src/audience.js';
import { followEmbedAudience } from '@ocme/player-web/audience';

const one = 'https://one.example';
const two = 'https://two.example';
const hero = { surface: 'hero_watch', stationOrigins: [one, two] } as const;

function channel(origin: string) {
  const url = origin + '/api/hls/channel/master.m3u8';
  return {
    activeChannel: {
      id: origin, publicOrigin: origin, directoryVisibility: 'public', branding: {},
      hlsMasterUrl: url, hlsUrl: url
    },
    manifest: {
      kind: 'live-channel', status: 'live', authStrategy: 'public', sources: [{ url, type: 'hls' }]
    }
  } as Pick<OcmePlayerState, 'activeChannel' | 'manifest'>;
}

function fixture(options: PlayerAudienceOptions | null | 'embed' = hero, initial = channel(one)) {
  const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(new Response(null, { status: 202 }));
  vi.stubGlobal('fetch', fetch);
  const messages = () => fetch.mock.calls.map(([url, init]) => ({
    url, ...JSON.parse(String(init!.body))
  }));
  const win = Object.assign(new EventTarget(), { navigator: { doNotTrack: '0', globalPrivacyControl: false } });
  const doc = Object.assign(new EventTarget(), { defaultView: win, hidden: false });
  const video = Object.assign(new EventTarget(), { paused: true, readyState: 4, ended: false });
  const events = new Map<string, EventListener>();
  const subscriptions = new Set<() => void>();
  let state = {
    ...initial, config, ready: true, mode: options === 'embed' ? 'embed' :
      options?.surface === 'mini' ? 'mini-dock' : 'cinema',
    isPlaying: false, isLive: true, muted: true
  } as OcmePlayerState;
  const patch = (data: Partial<OcmePlayerState>) => {
    state = { ...state, ...data };
    subscriptions.forEach(fn => fn());
  };
  const player = {
    ownerDocument: doc,
    hasAttribute: () => false,
    shadowRoot: {
      querySelector: (selector: string) => selector === 'video' ? video : null,
      addEventListener: (name: string, handler: EventListener, { signal }: AddEventListenerOptions) => {
        events.set(name, handler);
        signal!.addEventListener('abort', () => events.delete(name));
      }
    },
    playerController: {
      getState: () => state,
      subscribe: (handler: () => void) => {
        subscriptions.add(handler);
        handler();
        return () => subscriptions.delete(handler);
      }
    }
  } as unknown as OcmePlayerElement;
  const release = options === 'embed' ? followEmbedAudience(player, { stationOrigins: [one, two], preview: false }) :
    followAudience(player, options ?? undefined);
  const click = (act = 'mute', isTrusted = true) => events.get('click')?.({
    type: 'click', isTrusted, composedPath: () => [{ tagName: 'BUTTON', dataset: { act } }]
  } as unknown as Event);
  const play = () => {
    video.paused = false;
    patch({ isPlaying: true, isBuffering: false });
    video.dispatchEvent(new Event('playing'));
  };
  const hide = (hidden: boolean) => {
    doc.hidden = hidden;
    doc.dispatchEvent(new Event('visibilitychange'));
  };
  return { messages, play, click, patch, fetch, win, release, video, hide, events, subscriptions };
}

beforeEach(() => { vi.useFakeTimers(); });
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('station viewing reports', () => {
  it('requires real interaction on a public playing embed and renews intent for a different channel', () => {
    const f = fixture('embed');
    f.play();
    f.click('play', false);
    f.click('guide');
    vi.advanceTimersByTime(60_000);
    expect(f.messages()).toEqual([]);
    f.click('mute');
    f.click('fullscreen');
    expect(f.messages()).toMatchObject([{ url: one + '/api/telemetry/viewer', surface: 'embed', event: 'start' }]);
    f.patch({ activeChannel: { ...channel(one).activeChannel!, id: 'different' } });
    f.play();
    expect(f.messages().map(m => m.event)).toEqual(['start', 'end']);
    f.patch({ mode: 'cinema' });
    f.click('play');
    expect(f.messages().map(m => m.event)).toEqual(['start', 'end', 'start']);
    f.release?.();
  });

  it('keeps ambient playback, preview, DNT and GPC out of embed station counts', () => {
    for (const reason of ['hero-ambient', 'preview', 'dnt', 'gpc']) {
      const f = fixture('embed');
      if (reason === 'hero-ambient') f.patch({ mode: 'hero-ambient' });
      if (reason === 'preview') f.patch({ activeChannel: { ...channel(one).activeChannel!, directoryVisibility: 'unlisted' } });
      if (reason === 'dnt') f.win.navigator.doNotTrack = '1';
      if (reason === 'gpc') f.win.navigator.globalPrivacyControl = true;
      f.play();
      f.click('mute');
      vi.advanceTimersByTime(75_000);
      f.release?.();
      expect(f.messages()).toEqual([]);
    }
  });

  it('never lets paused controls or an interrupted request authorize a later SDK play', () => {
    const f = fixture('embed');
    f.click('mute');
    f.click('fullscreen');
    f.play();
    f.video.paused = true;
    f.click('play');
    f.video.dispatchEvent(new Event('pause'));
    f.play();
    f.video.paused = true;
    f.video.dispatchEvent(new Event('pause'));
    f.video.paused = false;
    f.click('play');
    f.video.paused = true;
    f.video.dispatchEvent(new Event('pause'));
    f.play();
    expect(f.messages()).toEqual([]);
    f.release?.();
  });

  it('binds a play or an enabled channel switch to confirmed media on the selected station', () => {
    const f = fixture('embed');
    f.video.paused = false;
    f.click('play');
    expect(f.messages()).toEqual([]);
    f.play();
    f.patch(channel(two));
    f.click('next');
    expect(f.messages().map(m => m.event)).toEqual(['start', 'end']);
    f.play();
    expect(f.messages()[2]).toMatchObject({ url: two + '/api/telemetry/viewer', event: 'start' });
    f.release?.();
  });

  it('requires host opt-in, a verified station and the exact public live master', () => {
    const live = channel(one);
    const manifest = live.manifest!;
    const ch = live.activeChannel!;
    const invalid: Array<Partial<OcmePlayerState>> = [
      { ...channel('https://other.example') },
      { mode: 'hero-ambient' }, { collapsed: true }, { mode: 'mini-dock' },
      { activeChannel: null }, { manifest: null }, { isLive: false },
      { activeChannel: { ...ch, directoryVisibility: 'unlisted' } },
      { activeChannel: { ...ch, status: 'draft' } },
      { activeChannel: { ...ch, hlsMasterUrl: ch.hlsMasterUrl + '?preview=1' } },
      { manifest: { ...manifest, authStrategy: 'cookie-session' } },
      { manifest: { ...manifest, kind: 'creator-work', status: 'vod' } },
      { manifest: { ...manifest, sources: [{ type: 'hls', url: one + '/preview' }] } },
      { manifest: { ...manifest, sources: channel(two).manifest!.sources } },
      { config: { ...config, killSwitch: { global: true } } },
      { config: { ...config, telemetryEndpoint: one + '/api/telemetry/viewer' } }
    ];
    for (const data of invalid) {
      const f = fixture();
      f.patch(data);
      f.play();
      f.click();
      f.release?.();
      expect(f.messages()).toEqual([]);
    }
    expect(fixture(null).release).toBeUndefined();
    expect(fixture({ ...hero, stationOrigins: [] }).release).toBeUndefined();
    for (const bad of ['http://one.example', 'https://localhost', 'https://127.0.0.1',
      'https://*.example', one + '/other', one + '?x', one + ':444']) {
      expect(fixture({ ...hero, stationOrigins: [bad] }, channel(bad)).release).toBeUndefined();
    }
  });

  it('counts a trusted control once after actual playback, with an anonymous closed payload', () => {
    const f = fixture();
    f.play();
    f.patch({ muted: false });
    f.click('guide');
    f.click('mute', false);
    vi.advanceTimersByTime(45_000);
    expect(f.messages()).toEqual([]);
    f.click();
    f.play();
    f.click('fullscreen');
    vi.advanceTimersByTime(30_000);
    f.win.dispatchEvent(new Event('pagehide'));
    f.release?.();
    const base = {
      url: one + '/api/telemetry/viewer', schemaVersion: 1, mode: 'live', surface: 'hero_watch',
      sessionId: f.messages()[0].sessionId
    };
    expect(base.sessionId).toMatch(/^[a-f0-9-]{36}$/);
    expect(f.messages()).toEqual([
      { ...base, event: 'start' },
      { ...base, event: 'heartbeat', watchDeltaSec: 30 },
      { ...base, event: 'end', watchDeltaSec: 0 }
    ]);
    for (const [, init] of f.fetch.mock.calls) {
      expect(init).toMatchObject({
        method: 'POST', keepalive: true, redirect: 'error', credentials: 'omit',
        referrerPolicy: 'no-referrer', headers: { 'Content-Type': 'application/json' }
      });
    }
    expect(f.subscriptions.size + f.events.size + vi.getTimerCount()).toBe(0);
  });

  it('ends the old station before switching, and waits for new intent and media', () => {
    const f = fixture();
    f.click('play');
    f.patch({ isPlaying: true });
    expect(f.messages()).toEqual([]);
    f.play();
    vi.advanceTimersByTime(8_000);
    const next = channel(two);
    f.patch({ activeChannel: next.activeChannel });
    f.patch({ manifest: next.manifest });
    f.click('next');
    expect(f.messages().map(m => m.event)).toEqual(['start', 'end']);
    f.play();
    f.patch(channel(one));
    f.play(); // Programmatic retune only.
    f.release?.();
    const [a, b, c, d] = f.messages();
    expect(b).toMatchObject({ url: a.url, sessionId: a.sessionId, event: 'end', watchDeltaSec: 8 });
    expect(c).toMatchObject({ url: two + '/api/telemetry/viewer', event: 'start' });
    expect(c.sessionId).not.toBe(a.sessionId);
    expect(d).toMatchObject({ sessionId: c.sessionId, event: 'end' });
    expect(f.messages()).toHaveLength(4);
  });

  it('does not convert disabled channel navigation into intentional viewing', () => {
    const f = fixture();
    f.patch({ config: { ...config, features: { ...config.features, channelSwitcher: false } } });
    f.play();
    f.events.get('keydown')?.({
      type: 'keydown', key: 'PageUp', isTrusted: true, defaultPrevented: true
    } as unknown as KeyboardEvent);
    f.click('next');
    expect(f.messages()).toEqual([]);
    f.release?.();
  });

  it('never transfers a pending expansion to a different approved station', () => {
    for (const blocked of [channel('https://not-enrolled.example'), { collapsed: true }]) {
      const f = fixture({ ...hero, surface: 'mini' }, { manifest: null, activeChannel: null });
      f.click('expand-mini');
      f.patch(blocked);
      f.patch({ ...channel(two), collapsed: false });
      f.play();
      expect(f.messages()).toEqual([]);
      f.release?.();
    }
  });

  it('tracks only visible or PiP watch time and stops credit during pause and buffering', () => {
    const f = fixture();
    f.play();
    f.hide(true);
    f.click();
    f.hide(false);
    expect(f.messages()).toEqual([]);
    f.click();
    vi.advanceTimersByTime(2_000);
    f.hide(true);
    vi.advanceTimersByTime(30_000);
    expect(f.messages()).toHaveLength(1);
    f.patch({ isInPip: true });
    vi.advanceTimersByTime(3_000);
    f.video.paused = true;
    f.video.dispatchEvent(new Event('pause'));
    vi.advanceTimersByTime(10_000);
    f.play();
    f.patch({ isBuffering: true });
    vi.advanceTimersByTime(5_000);
    f.play();
    vi.advanceTimersByTime(10_000);
    f.patch({ error: { fatal: true, code: 'offline', message: 'private detail' } });
    f.release?.();
    expect(f.messages().map(m => m.event)).toEqual(['start', 'heartbeat', 'end']);
    expect(f.messages()[1].watchDeltaSec).toBe(15);
    expect(JSON.stringify(f.messages())).not.toContain('private detail');
  });

  it('supports a mini expanded before directory readiness and ignores network failure', async () => {
    const f = fixture({ ...hero, surface: 'mini' }, { manifest: null, activeChannel: null });
    f.fetch.mockRejectedValue(new Error('unavailable'));
    f.click('expand-mini');
    f.patch(channel(one));
    f.play();
    f.patch({ collapsed: true });
    await vi.advanceTimersByTimeAsync(60_000);
    f.release?.();
    expect(f.messages().map(m => [m.surface, m.event])).toEqual([['mini', 'start'], ['mini', 'end']]);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('waits for an onscreen video, expires an idle session and requires fresh intent', () => {
    const disconnect = vi.fn();
    let intersect!: (visible: boolean) => void;
    vi.stubGlobal('IntersectionObserver', class {
      constructor(cb: (entries: { isIntersecting: boolean }[]) => void) {
        intersect = visible => cb([{ isIntersecting: visible }]);
      }
      observe() {}
      disconnect = disconnect;
    });
    const f = fixture();
    f.play();
    f.click();
    expect(f.messages()).toHaveLength(0);
    intersect(true);
    vi.advanceTimersByTime(4_000);
    intersect(false);
    vi.advanceTimersByTime(300_000);
    expect(f.messages().map(m => m.event)).toEqual(['start', 'end']);
    expect(f.messages()[1].watchDeltaSec).toBe(4);
    intersect(true);
    f.play();
    expect(f.messages()).toHaveLength(2);
    f.events.get('keydown')?.({
      type: 'keydown', key: 'm', isTrusted: true, defaultPrevented: true
    } as unknown as KeyboardEvent);
    expect(f.messages()[2].sessionId).not.toBe(f.messages()[0].sessionId);
    f.release?.();
    expect(disconnect).toHaveBeenCalledOnce();
  });
});
