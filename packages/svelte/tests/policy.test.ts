// SPDX-License-Identifier: MIT
import { expect, it, vi } from 'vitest';
import { DEFAULT_PLAYER_CONFIG_V1 as base } from '@ocme/player-schemas/runtime';
import { applyPolicy, watchPolicy } from '../src/policy.js';

it('combines restrictions without granting network authority or overriding tenant consent', () => {
  const cfg = applyPolicy({
    ...base, autoplayPolicy: 'user-gesture', features: { ...base.features, cast: false },
    killSwitch: { global:false, disabledChannels:['local'] }
  }, {
    ...base, features: { ...base.features, airplay: false }, telemetryEndpoint: 'https://example.org/metrics',
    allowedEmbedOrigins: ['https://example.org'], killSwitch: { global:true, disabledChannels:['fleet'] }
  });
  expect(cfg.features).toMatchObject({cast:false, airplay:false});
  expect(cfg.autoplayPolicy).toBe('user-gesture');
  expect(cfg.killSwitch).toMatchObject({ global:true, disabledChannels:['local','fleet'] });
  expect(cfg.telemetryEndpoint).toBeNull();
  expect(cfg.allowedEmbedOrigins).toEqual([]);
});

it('releases a late mini player after a failed first poll without starting another request', async () => {
  vi.useFakeTimers();
  const fetcher = vi.fn().mockResolvedValueOnce(new Response(null, { status: 503 }));
  vi.stubGlobal('fetch', fetcher);
  const hero = vi.fn(), mini = vi.fn();
  const detach = watchPolicy(hero);
  let release: (() => void) | undefined;
  try {
    expect(hero).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(hero).toHaveBeenCalledWith(undefined);
    release = watchPolicy(mini);
    expect(mini).toHaveBeenCalledWith(undefined);
    expect(fetcher).toHaveBeenCalledTimes(1);
  } finally {
    release?.();
    detach();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  }
});

it('shares one poll across two surfaces, retains a stop through failure and tears down when idle', async () => {
  vi.useFakeTimers();
  const fetcher = vi.fn().mockResolvedValueOnce(Response.json({ ...base, killSwitch: { global:true } }))
    .mockRejectedValue(new Error('offline'));
  vi.stubGlobal('fetch', fetcher);
  const first = vi.fn(), second = vi.fn();
  const detach = watchPolicy(first), release = watchPolicy(second);
  try {
    await vi.advanceTimersByTimeAsync(100);
    expect(first.mock.calls[0][0].killSwitch.global).toBe(true);
    expect(second).toHaveBeenCalledTimes(1);
    expect(fetcher).toHaveBeenCalledTimes(1);
    detach();
    await vi.advanceTimersByTimeAsync(30_000);
    expect(second).toHaveBeenCalledTimes(1);
    release();
    await vi.advanceTimersByTimeAsync(30_000);
    expect(fetcher).toHaveBeenCalledTimes(2);
  } finally { detach(); release(); vi.useRealTimers(); vi.unstubAllGlobals(); }
});
