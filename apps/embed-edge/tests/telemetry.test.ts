// SPDX-License-Identifier: MIT
import { mkdtempSync, rmdirSync, unlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { describe, expect, it, vi } from 'vitest';
import { createApp, type Env, type TelemetryPolicy } from '../src/index.js';

const origin = 'https://embed.ocmeco.org';
const event = {
  schemaVersion: 1,
  event: 'startup',
  surfaceMode: 'embed',
  targetType: 'channel',
  targetId: 'mvc',
  playerVersion: '0.4.2',
  startupMs: 320
};
const granted: TelemetryPolicy = { consent: () => 'granted' };

function post(
  policy: TelemetryPolicy | undefined,
  AE?: Env['AE'],
  headers: Record<string, string> = {},
  data: Record<string, unknown> = event
) {
  return createApp(policy).request(
    origin + '/api/v1/telemetry',
    {
      method: 'POST',
      headers: { Origin: origin, 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify(data)
    },
    { AE }
  );
}

async function outcome(response: Response, status: number, result: string) {
  expect(response.status).toBe(status);
  expect(response.headers.get('Cache-Control')).toBe('no-store');
  expect(response.headers.get('X-OCME-Telemetry')).toBe(result);
  expect(response.headers.get('Access-Control-Allow-Origin')).toBe(origin);
  expect(await response.text()).toBe('');
}

describe('portable QoE delivery', () => {
  it('ignores caller grants and probe labels when no owner has granted collection', async () => {
    const writeDataPoint = vi.fn();
    const headers = { 'X-OCME-Telemetry-Consent': 'granted', 'X-OCME-Telemetry-Probe': 'client-id' };
    for (const policy of [
      undefined,
      { consent: () => 'unknown' as const, isSyntheticProbe: () => true },
      { consent: () => 'declined' as const, isSyntheticProbe: () => true }
    ]) {
      const response = await post(policy, { writeDataPoint }, headers);
      await outcome(response, 204, 'skipped-consent');
      expect(response.headers.has('X-OCME-Telemetry-Probe')).toBe(false);
      expect(JSON.stringify([...response.headers])).not.toContain('client-id');
    }
    expect(writeDataPoint).not.toHaveBeenCalled();
  });

  it('honors explicit privacy controls even with consent and an active canary', async () => {
    const writeDataPoint = vi.fn();
    const consent = vi.fn(() => 'granted' as const);
    for (const name of ['DNT', 'Sec-GPC']) {
      const response = await post({ consent, isSyntheticProbe: () => true }, { writeDataPoint }, { [name]: '1' });
      await outcome(response, 204, 'skipped-consent');
      expect(response.headers.has('X-OCME-Telemetry-Probe')).toBe(false);
    }
    expect(writeDataPoint).not.toHaveBeenCalled();
    expect(consent).not.toHaveBeenCalled();
  });

  it('distinguishes a consent service failure from a missing or failed binding', async () => {
    const writeDataPoint = vi.fn();
    const badPolicy: TelemetryPolicy = { consent: async () => { throw new Error('sensitive'); } };
    await outcome(await post(badPolicy, { writeDataPoint }), 503, 'policy-unavailable');
    expect(writeDataPoint).not.toHaveBeenCalled();
    await outcome(await post(granted), 503, 'sink-unavailable');
    for (const send of [
      () => { throw new Error('sensitive'); },
      async () => { throw new Error('sensitive'); }
    ]) {
      const writer = vi.fn(send);
      const response = await post({ ...granted, isSyntheticProbe: () => true }, { writeDataPoint: writer });
      await outcome(response, 503, 'sink-failed');
      expect(response.headers.has('X-OCME-Telemetry-Probe')).toBe(false);
      expect(writer).toHaveBeenCalledTimes(1);
    }
  });

  it('leaves v1 data shape intact and never labels ordinary submissions with a receipt', async () => {
    const writeDataPoint = vi.fn();
    const response = await post(
      { ...granted, isSyntheticProbe: () => false },
      { writeDataPoint },
      { 'X-OCME-Telemetry-Probe': 'untrusted' }
    );
    await outcome(response, 204, 'submitted');
    expect(response.headers.has('X-OCME-Telemetry-Probe')).toBe(false);
    expect(writeDataPoint.mock.calls).toEqual([[{
      blobs: ['startup', 'embed', 'channel', 'mvc', 'none', '0.4.2'],
      doubles: [320, 0, 0],
      indexes: ['mvc']
    }]]);
  });

  it('keeps each of the ten public slugs in its own bucket', async () => {
    const slugs = [
      'mvc', 'dirt-surf-snow', 'livewell-channel', 'the-sound-room', 'solunaria',
      'desert-shack', 'eacc-tv', 'ensenada-beach', 'broadcastcubi-showcase', 'channel-10'
    ];
    const indexes: string[] = [];
    for (const targetId of slugs) {
      const result = await post(granted, {
        writeDataPoint: (point) => indexes.push(...(point.indexes ?? []))
      }, {}, { ...event, targetId });
      await outcome(result, 204, 'submitted');
    }
    expect(indexes).toEqual(slugs);
  });

  it('buckets unverified work identifiers and arbitrary version strings', async () => {
    const writeDataPoint = vi.fn();
    const response = await post(granted, { writeDataPoint }, {}, {
      ...event, targetType: 'work', targetId: 'private-subject', playerVersion: 'private-version'
    });
    await outcome(response, 204, 'submitted');
    expect(writeDataPoint.mock.calls).toEqual([[{
      blobs: ['startup', 'embed', 'work', '__unknown__', 'none', '__unknown__'],
      doubles: [320, 0, 0],
      indexes: ['__unknown__']
    }]]);
  });

  it('preserves schema, payload size and origin admission before dispatch', async () => {
    const writeDataPoint = vi.fn();
    const consent = vi.fn(() => 'granted' as const);
    const send = (extra: Record<string, unknown>, originOverride = origin) =>
      post({ consent }, { writeDataPoint }, { Origin: originOverride }, { ...event, ...extra });
    expect((await send({ consent: 'granted' })).status).toBe(400);
    expect((await send({ probe: 'test' })).status).toBe(400);
    expect((await send({ pad: 'X'.repeat(4097) })).status).toBe(413);
    expect((await send({}, 'https://example.com')).status).toBe(403);
    expect(consent).not.toHaveBeenCalled();
    expect(writeDataPoint).not.toHaveBeenCalled();
  });

  // Only the local test double uses SQLite. Reopen a second handle to check
  // durable storage independently of the Worker's submission response.
  it('reads back one isolated probe across a database reopen and suppresses its declined pair', async () => {
    const folder = mkdtempSync(join(tmpdir(), 'embed-qoe-'));
    const file = join(folder, 'canary.sqlite');
    let db = new DatabaseSync(file);
    try {
      db.exec('CREATE TABLE submitted (probe TEXT PRIMARY KEY, point TEXT NOT NULL)');
      const sink: Env['AE'] = {
        writeDataPoint(point) {
          db.prepare('INSERT INTO submitted VALUES (?, ?)').run(
            point.blobs?.[6] ?? null, JSON.stringify(point)
          );
        }
      };
      const sent = await post({ ...granted, isSyntheticProbe: () => true }, sink);
      await outcome(sent, 204, 'submitted');
      const probe = sent.headers.get('X-OCME-Telemetry-Probe');
      expect(probe).toMatch(/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/);
      const skipped = await post({ consent: () => 'declined', isSyntheticProbe: () => true }, sink);
      await outcome(skipped, 204, 'skipped-consent');
      expect(skipped.headers.has('X-OCME-Telemetry-Probe')).toBe(false);
      db.close();
      db = new DatabaseSync(file, { readOnly: true });
      const stored = db.prepare('SELECT point FROM submitted WHERE probe = ?').get(probe);
      expect(JSON.parse(String(stored?.point))).toEqual({
        blobs: ['startup', 'embed', 'channel', 'mvc', 'none', '0.4.2', probe],
        doubles: [320, 0, 0],
        indexes: ['mvc']
      });
      expect(db.prepare('SELECT COUNT(*) AS n FROM submitted').get()?.n).toBe(1);
    } finally {
      if (db.isOpen) db.close();
      unlinkSync(file);
      rmdirSync(folder);
    }
  });
});
