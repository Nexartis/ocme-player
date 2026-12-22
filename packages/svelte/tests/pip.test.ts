// SPDX-License-Identifier: MIT
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { OcmePlayerState } from '@ocme/player-core';
import type { OcmePlayerElement } from '@ocme/player-web';
import {
  DEFAULT_PLAYER_CONFIG_V1 as config,
  type OcmePlaybackManifestV1,
  type OcmePlayerConfigV1
} from '@ocme/player-schemas/runtime';
import { exitPip, followPip, pipOwner, publicPipSource, watchPip } from '../src/pip.js';

const live: OcmePlaybackManifestV1 = {
  schemaVersion: 1,
  kind: 'live-channel',
  authStrategy: 'public',
  status: 'live',
  title: 'Live',
  sources: [{ type: 'hls', url: 'https://public.example/api/hls/channel/master.m3u8' }],
  provenance: { c2paVerificationState: 'none', creators: [], splitState: 'unallocated' }
};
const work: OcmePlaybackManifestV1 = {
  ...live, kind: 'creator-work', status: 'vod',
  sources: [{ type: 'mp4', url: 'https://public.example/work.mp4' }]
};

// Stand in for DOM connectivity only. Real EventTargets exercise subscription
// and cleanup without browser, network or media dependencies.
function surface({ safari = false, managed = false, manifest = live } = {}) {
  let state = { isInPip: false, config, manifest } as OcmePlayerState;
  const callbacks = new Set<(s: OcmePlayerState) => void>();
  const emit = (next: Partial<OcmePlayerState>) => {
    state = { ...state, ...next };
    for (const cb of callbacks) cb(state);
  };
  const window = new EventTarget();
  const origin = { isConnected: true, append: vi.fn(), moveBefore: vi.fn() };
  const host = {
    style: {}, setAttribute: vi.fn(), append: vi.fn(),
    moveBefore: safari ? undefined : vi.fn(), remove: vi.fn()
  };
  const doc = {
    body: { append: vi.fn() }, createElement: () => host,
    defaultView: window, exitPictureInPicture: vi.fn(async () => {})
  };
  const video = Object.assign(new EventTarget(), {
    ownerDocument: doc, webkitPresentationMode: 'inline', webkitSetPresentationMode: vi.fn()
  });
  const player = {
    ownerDocument: doc,
    shadowRoot: { querySelector: () => video },
    parentElement: origin,
    isConnected: true,
    set config(next: OcmePlayerConfigV1) { emit({ config: next }); },
    playerController: {
      getState: () => state,
      subscribe: (cb: (s: OcmePlayerState) => void) => {
        callbacks.add(cb);
        cb(state);
        return () => callbacks.delete(cb);
      }
    }
  } as unknown as OcmePlayerElement;
  const release = followPip(player, () => ({ managed, local: config }))!;
  return { player, origin, host, video, window, doc, callbacks, emit, release };
}

afterEach(() => {
  exitPip();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('public PiP continuity', () => {
  it('requires explicit host approval for public works and non-channel preview URLs', () => {
    expect(publicPipSource(live)).toBe(true);
    expect(publicPipSource(live, false)).toBe(false);
    expect(publicPipSource(work)).toBe(false);
    expect(publicPipSource(work, true)).toBe(true);
    expect(publicPipSource({ ...live, sources: work.sources })).toBe(false);
  });

  it('never allows private, signed, disabled or offline media, even with host approval', () => {
    const blocked: OcmePlaybackManifestV1[] = [
      { ...work, authStrategy: 'cookie-session' },
      { ...work, authStrategy: 'omarchy-sentinel-session' },
      { ...work, publicMode: { allowPip: false } },
      { ...work, status: 'offline' },
      { ...work, sources: [] },
      { ...work, sources: [...work.sources, { type: 'mp4', url: 'https://public.example/work.mp4?sig=restricted' }] }
    ];
    for (const item of blocked) expect(publicPipSource(item, true)).toBe(false);
  });

  it('retains the original element on navigation and releases a waiting route on native exit', () => {
    const { player, host, video, callbacks, release } = surface();
    video.dispatchEvent(new Event('enterpictureinpicture'));
    expect(host.moveBefore).toHaveBeenCalledWith(player, null);
    release();
    const next = vi.fn();
    const stop = watchPip(next);
    expect(next).toHaveBeenLastCalledWith(player);
    video.dispatchEvent(new Event('leavepictureinpicture'));
    expect(next).toHaveBeenLastCalledWith(null);
    expect(host.remove).toHaveBeenCalledOnce();
    expect(callbacks.size).toBe(0);
    stop();
  });

  it('returns the same element to its connected owner on Safari exit', () => {
    const { video, player, host, origin, release } = surface({ safari: true });
    video.webkitPresentationMode = 'picture-in-picture';
    video.dispatchEvent(new Event('webkitpresentationmodechanged'));
    expect(host.append).toHaveBeenCalledWith(player);
    video.webkitPresentationMode = 'inline';
    video.dispatchEvent(new Event('webkitpresentationmodechanged'));
    expect(origin.moveBefore).toHaveBeenCalledWith(player, null);
    expect(pipOwner()).toBeNull();
    release();
  });

  it('handles Document PiP via the controller including redundant state events', () => {
    const { player, host, emit, release } = surface();
    emit({ isInPip: true });
    emit({ isPlaying: true });
    release();
    expect(pipOwner()).toBe(player);
    expect(host.moveBefore).toHaveBeenCalledOnce();
    emit({ isInPip: false });
    expect(pipOwner()).toBeNull();
    expect(host.remove).toHaveBeenCalledOnce();
  });

  it('ignores late events after teardown and rejects a private source on re-entry', async () => {
    const { video, emit, release } = surface();
    emit({ isInPip: true });
    emit({ manifest: { ...live, authStrategy: 'cookie-session' } });
    await Promise.resolve();
    expect(pipOwner()).toBeNull();
    video.dispatchEvent(new Event('enterpictureinpicture'));
    expect(pipOwner()).toBeNull();
    release();
    video.dispatchEvent(new Event('enterpictureinpicture'));
    expect(pipOwner()).toBeNull();
  });

  it.each(['ended', 'pagehide'])('releases an orphaned player on %s', (event) => {
    const { video, window, host, release, doc } = surface();
    video.dispatchEvent(new Event('enterpictureinpicture'));
    release();
    (event === 'pagehide' ? window : video).dispatchEvent(new Event(event));
    expect(doc.exitPictureInPicture).toHaveBeenCalledOnce();
    expect(pipOwner()).toBeNull();
    expect(host.remove).toHaveBeenCalledOnce();
  });

  it('does not tear down a web controller inside its own setter on policy revocation', async () => {
    const { video, release, host, emit } = surface();
    video.dispatchEvent(new Event('enterpictureinpicture'));
    release();
    emit({ config: { ...config, features: { ...config.features, pip: false } } });
    expect(host.remove).not.toHaveBeenCalled();
    await Promise.resolve();
    expect(host.remove).toHaveBeenCalledOnce();
    expect(pipOwner()).toBeNull();
  });

  it('continues managed policy enforcement after teardown until stopped centrally', async () => {
    vi.useFakeTimers();
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({
      ...config, schemaVersion: 1, killSwitch: { global: true }
    })));
    const { video, release, host, callbacks } = surface({ managed: true });
    video.dispatchEvent(new Event('enterpictureinpicture'));
    release();
    await vi.advanceTimersByTimeAsync(50);
    expect(pipOwner()).toBeNull();
    expect(host.remove).toHaveBeenCalledOnce();
    expect(callbacks.size).toBe(0);
    expect(vi.getTimerCount()).toBe(0);
  });
});
