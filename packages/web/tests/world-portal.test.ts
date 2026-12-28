// SPDX-License-Identifier: MIT
import { it, expect, vi } from 'vitest';
import type { OcmePlayerState } from '@ocme/player-core';
import {
  canEnterWorld,
  isWorldReturn,
  mountWorldPortal,
} from '../src/world-portal.js';
const site = {
  channelId: 'id-1',
  channel: 1,
  enter: vi.fn(),
  expiresAt: 30000,
};
const valid = {
  mode: 'cinema',
  castState: 'unavailable',
  remoteTargetKind: 'none',
  config: { killSwitch: { global: false } },
  activeChannel: {
    id: 'id-1',
    channelNumber: 1,
    directoryVisibility: 'public',
    hlsMasterUrl: 'https://media.example/1',
  },
  manifest: {
    kind: 'live-channel',
    status: 'live',
    authStrategy: 'public',
    channelNumber: 1,
    sources: [{ url: 'https://media.example/1' }],
    provenance: { contentDid: 'current' },
  },
};
const allow = (overrides = {}, grant: typeof site | null = site) =>
  canEnterWorld(
    { ...valid, ...overrides } as unknown as OcmePlayerState,
    grant,
    10000,
  );

it('requires a fresh opt-in for this surface, channel and manifest', () => {
  expect(allow()).toBe(true);
  expect(allow({}, null)).toBe(false);
  for (const change of [
    { channel: 0 },
    { channel: 11 },
    { channelId: 'other' },
    { expiresAt: 10000 },
    { expiresAt: Infinity },
    { expiresAt: 70001 },
  ])
    expect(allow({}, { ...site, ...change })).toBe(false);
  for (const change of [
    { isInPip: true },
    { castState: 'connecting' },
    { castState: 'connected' },
    { remoteTargetKind: 'airplay' },
    { activeSponsorCue: {} },
    { error: {} },
    { mode: 'mini-dock' },
    { mode: 'embed' },
    { mode: 'hero-ambient' },
    {
      activeChannel: { ...valid.activeChannel, directoryVisibility: 'hidden' },
    },
  ])
    expect(allow(change)).toBe(false);
  for (const change of [
    { kind: 'creator-work' },
    { authStrategy: 'cookie-session' },
    { channelNumber: 2 },
    { sources: [] },
    { sources: [{ url: 'https://media.example/1?private' }] },
  ])
    expect(allow({ manifest: { ...valid.manifest, ...change } })).toBe(false);
  for (const killSwitch of [
    { global: true },
    { disabledChannels: ['id-1'] },
    { disabledWorks: ['current'] },
  ])
    expect(allow({ config: { killSwitch } })).toBe(false);
  expect(site.enter).not.toHaveBeenCalled();
});

it('binds the broadcaster transition to its public master only', () => {
  const master = 'https://www.musicvideochannel.ai/api/hls/channel/master.m3u8';
  const state = {
    ...valid,
    activeChannel: null,
    channels: [{ ...valid.activeChannel, hlsMasterUrl: master }],
    manifest: {
      ...valid.manifest,
      channelNumber: undefined,
      sources: [{ url: master }],
    },
  };
  const grant = { ...site, stationMaster: true };
  expect(allow(state, grant)).toBe(true);
  expect(allow(state)).toBe(false);
  expect(allow({ ...state, channels: [] }, grant)).toBe(false);
  expect(
    allow(
      {
        ...state,
        manifest: {
          ...state.manifest,
          sources: [{ url: master + '?private' }],
        },
      },
      grant,
    ),
  ).toBe(false);
});

it('checks the grant again if the programme changes between policy refreshes', () => {
  const grant = { ...site, disabledWorks: ['next'] };
  expect(allow({}, grant)).toBe(true);
  expect(
    allow(
      { manifest: { ...valid.manifest, provenance: { contentDid: 'next' } } },
      grant,
    ),
  ).toBe(false);
});

it.each(['expired', 'denied', 'empty'])(
  'requires a fresh gesture after a marked return with %s storage',
  (name) => {
    const win = new EventTarget();
    const page = Object.assign(new EventTarget(), {
      createElement: () => ({ dataset: {}, remove: vi.fn() }),
    });
    vi.stubGlobal('window', Object.assign(win, { top: win }));
    vi.stubGlobal('document', page);
    vi.stubGlobal('location', {
      origin: 'https://ocmeco.org',
      pathname: '/tv-guide',
      hash: '#world-return',
    });
    vi.stubGlobal('cancelAnimationFrame', vi.fn());
    vi.stubGlobal('sessionStorage', {
      getItem: () => {
        if (name === 'denied') throw new Error('unavailable');
        return name === 'empty'
          ? null
          : JSON.stringify({ ch: 1, paused: false, muted: false, at: 1, y: 0 });
      },
    });
    const player = { setMuted: vi.fn(), pause: vi.fn() };
    const clear = vi.fn();
    try {
      expect(isWorldReturn()).toBe(true);
      const portal = mountWorldPortal(
        () => () => {},
        'guide',
        player as unknown as Parameters<typeof mountWorldPortal>[2],
        { id: 'station', slug: 'home', origin: '' },
        vi.fn(),
        clear,
      );
      expect(clear).toHaveBeenCalledOnce();
      expect(player.setMuted).toHaveBeenCalledWith(true);
      expect(player.pause).toHaveBeenCalledOnce();
      portal.destroy();
    } finally {
      vi.unstubAllGlobals();
    }
  },
);
