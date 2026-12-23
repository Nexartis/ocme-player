// SPDX-License-Identifier: MIT
import { afterEach, expect, it, vi } from 'vitest';
import { bindCast, whenCastReady } from '../src/cast-sender.js';
import { OcmeRemotePlaybackManager } from '../src/remote-playback.js';

afterEach(() => vi.unstubAllGlobals());
const callbacks = { onStateChange: vi.fn(), onAirPlayWirelessChange: vi.fn() };

it('keeps native audio controls independent of the Cast sender', async () => {
  const win = {};
  vi.stubGlobal('window', win);
  const remote = Object.assign(new EventTarget(), { prompt: vi.fn(), state: 'disconnected' });
  const audio = Object.assign(new EventTarget(), {
    remote, setAttribute: vi.fn(), removeAttribute: vi.fn()
  });
  const manager = new OcmeRemotePlaybackManager(callbacks, { nativeOnly: true });
  manager.bindMedia(audio as unknown as HTMLAudioElement);
  expect(win).not.toHaveProperty('__onGCastApiAvailable');
  await manager.promptRemotePlayback();
  expect(remote.prompt).not.toHaveBeenCalled();
  manager.setPermissions(false, true);
  await manager.promptRemotePlayback();
  expect(remote.prompt).toHaveBeenCalledOnce();
  manager.dispose();
});

it('uses the native Apple TV picker and removes wireless listeners on dispose', () => {
  vi.stubGlobal('window', {});
  const video = Object.assign(new EventTarget(), {
    removeAttribute: vi.fn(), setAttribute: vi.fn(),
    webkitShowPlaybackTargetPicker: vi.fn(), webkitCurrentPlaybackTargetIsWireless: false
  });
  const manager = new OcmeRemotePlaybackManager(callbacks);
  manager.bindMedia(video as unknown as HTMLVideoElement);
  expect(video.setAttribute).toHaveBeenCalledWith('x-webkit-airplay', 'deny');
  manager.promptAirPlay();
  expect(video.webkitShowPlaybackTargetPicker).not.toHaveBeenCalled();
  manager.setPermissions(true, false);
  expect(video.setAttribute).toHaveBeenCalledWith('x-webkit-airplay', 'allow');
  manager.promptAirPlay();
  expect(video.webkitShowPlaybackTargetPicker).toHaveBeenCalledOnce();
  video.webkitCurrentPlaybackTargetIsWireless = true;
  video.dispatchEvent(new Event('webkitcurrentplaybacktargetiswirelesschanged'));
  expect(manager.getSnapshot().remoteTargetKind).toBe('airplay');
  manager.dispose();
  video.dispatchEvent(new Event('webkitcurrentplaybacktargetiswirelesschanged'));
  expect(callbacks.onAirPlayWirelessChange).toHaveBeenCalledOnce();
});

it('ignores a late native picker after private media replaces public media', async () => {
  const remote = Object.assign(new EventTarget(), {
    state: 'disconnected', prompt: vi.fn(), watchAvailability: vi.fn(async () => 8),
    cancelWatchAvailability: vi.fn(async () => {})
  });
  const video = Object.assign(new EventTarget(), {
    remote, disableRemotePlayback: false, removeAttribute: vi.fn(), setAttribute: vi.fn()
  });
  const onBlockedRemote = vi.fn();
  const manager = new OcmeRemotePlaybackManager({ ...callbacks, onBlockedRemote });
  manager.bindMedia(video as unknown as HTMLVideoElement);
  expect(video.disableRemotePlayback).toBe(true);
  manager.setPermissions(false, true);
  expect(video.disableRemotePlayback).toBe(false);
  manager.setPermissions(false, false);
  await manager.promptRemotePlayback();
  expect(remote.cancelWatchAvailability).toHaveBeenCalledWith(8);
  expect(remote.prompt).not.toHaveBeenCalled();
  remote.state = 'connected';
  remote.dispatchEvent(new Event('connect'));
  expect(onBlockedRemote).toHaveBeenCalledOnce();
  expect(manager.setPermissions(false, false)).toBe(false);
  expect(video.disableRemotePlayback).toBe(true);
  manager.dispose();
});

it('loads public media only on request, resumes VOD, starts live at edge and isolates two senders', async () => {
  const receiver = { loadMedia: vi.fn(), endSession: vi.fn() };
  const ctx = { getCurrentSession: () => receiver, setOptions: vi.fn(), requestSession: vi.fn(),
    getCastState: () => 'CONNECTED', addEventListener: vi.fn(), removeEventListener: vi.fn() };
  vi.stubGlobal('window', {
    cast: { framework: { CastContext: { getInstance: () => ctx },
      RemotePlayer: class {}, RemotePlayerController: class {} } },
    chrome: { cast: { media: {
      MediaInfo: class { constructor(public url: string, public mime: string) {} },
      GenericMediaMetadata: class {}, LoadRequest: class { constructor(public media: unknown) {} }
    } } }
  });
  const first = bindCast(() => '12345678', false, callbacks, vi.fn())!;
  const other = bindCast(() => '12345678', false, callbacks, vi.fn())!;
  const vod = { url: 'https://media.example.org/a.mp4', title: 'Test', isLive: false, type: 'mp4' as const, currentTimeSec: 48 };
  expect(await first.load({ ...vod, url: 'http://media.example.org/a.mp4' })).toBe(false);
  expect(await first.load({ ...vod, url: vod.url + '?signature=private' })).toBe(false);
  expect(ctx.requestSession).not.toHaveBeenCalled();
  expect(await first.load(vod)).toBe(true);
  expect(receiver.loadMedia.mock.calls[0][0]).toMatchObject({ currentTime: 48, media: { streamType: 'BUFFERED' } });
  expect(ctx.setOptions).toHaveBeenCalledWith({ receiverApplicationId: '12345678', autoJoinPolicy: 'origin_scoped' });
  expect(await other.load(vod)).toBe(false);
  other.stop();
  expect(receiver.endSession).not.toHaveBeenCalled();
  first.stop();
  expect(receiver.endSession).toHaveBeenCalledWith(true);
  expect(await other.load({ ...vod, isLive: true, type: 'hls', url:'https://media.example.org/a.m3u8' })).toBe(true);
  expect(receiver.loadMedia.mock.calls[1][0]).not.toHaveProperty('currentTime');
  expect(receiver.loadMedia.mock.calls[1][0].media.streamType).toBe('LIVE');
  first.dispose();
  other.dispose();
  expect(ctx.removeEventListener).toHaveBeenCalledTimes(2);
});

it('preserves the host callback and ignores withdrawn senders when the framework arrives late', () => {
  const host = vi.fn(), active = vi.fn(), stale = vi.fn();
  const win = { __onGCastApiAvailable: host };
  vi.stubGlobal('window', win);
  const dispose = whenCastReady(stale);
  whenCastReady(active);
  dispose();
  win.__onGCastApiAvailable(false);
  expect(active).not.toHaveBeenCalled();
  win.__onGCastApiAvailable(true);
  expect(active).toHaveBeenCalledOnce();
  expect(stale).not.toHaveBeenCalled();
  expect(host).toHaveBeenCalledTimes(2);
  expect(win.__onGCastApiAvailable).toBe(host);
});
