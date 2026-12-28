// SPDX-License-Identifier: MIT
import { it, vi, expect } from 'vitest';
import { DEFAULT_PLAYER_CONFIG_V1 as base } from '@ocme/player-schemas/runtime';
import { watchWorldPolicy, watchPolicy } from '../src/policy.js';

it('uses a single managed request, preserves expiry and revokes on failure', async () => {
  vi.useFakeTimers();
  const raw = { ...base, worldPortal: { schemaVersion: 1, channels: [1] } };
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(Response.json(raw))
    .mockResolvedValueOnce(new Response(null, { status: 503 }));
  vi.stubGlobal('fetch', fetch);
  const first = vi.fn(),
    second = vi.fn();
  const detach = watchPolicy(() => {});
  const stop = watchWorldPolicy(first);
  let release: (() => void) | undefined;
  try {
    await vi.advanceTimersByTimeAsync(1000);
    const [policy, expiry] = first.mock.calls.at(-1)!;
    expect(policy.worldPortal).toEqual(raw.worldPortal);
    expect(expiry).toBeGreaterThan(Date.now());
    release = watchWorldPolicy(second);
    expect(second).toHaveBeenCalledWith(policy, expiry);
    expect(fetch).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(30000);
    expect(first).toHaveBeenLastCalledWith(undefined, 0);
    expect(fetch).toHaveBeenCalledTimes(2);
  } finally {
    stop();
    release?.();
    detach();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  }
});
