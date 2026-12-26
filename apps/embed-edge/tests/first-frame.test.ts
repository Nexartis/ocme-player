// SPDX-License-Identifier: MIT
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { reconcileTelemetryWindowV2 } from '@ocme/player-schemas';
import { recordFirstFrame, readFirstFrame, type FirstFrameContext } from '../src/first-frame.js';
import app from '../src/index.js';

const sql = readFileSync(new URL('../private/first-frame.sql', import.meta.url), 'utf8');
const context: FirstFrameContext = {
  environment: 'dev', stream: 'test', siteId: 'fixture', deploymentId: 'private',
  sourceRevision: 'build1', appBuild: 'v1', playerBuild: '0.4.2',
  playerOrigin: 'https://player.example.com', stationOrigin: 'https://station.example.com',
  channelId: 'channel-' + crypto.randomUUID(), surface: 'iframe', attemptId: crypto.randomUUID(),
  decisionId: crypto.randomUUID(), eventId: crypto.randomUUID(), revision: 1,
  consent: 'granted', stationAuthorized: true, activePublic: true, privacyAllowed: true
};

function sample(startupMs = 321) {
  return {
    occurredAt: new Date(Date.now() - 1000).toISOString(),
    measurement: {
      owner: 'player', route: 'embed', surface: context.surface, playerBuild: context.playerBuild,
      mode: 'live', intent: 'deliberate', target: { kind: 'channel', id: context.channelId },
      attemptId: context.attemptId, action: { type: 'first-frame', startupMs }
    }
  };
}

// Exercise the same SQL with an isolated transaction per D1 batch.
function storage(db: DatabaseSync, beforeBatch = () => {}) {
  function prepare(text: string) {
    const stmt = db.prepare(text);
    return {
      bind(...values: (string | number)[]) {
        return {
          first: () => stmt.get(...values) ?? null,
          execute: () => {
            if (stmt.columns().length) return { success: true, results: stmt.all(...values) };
            return { success: true, meta: stmt.run(...values), results: [] };
          }
        };
      }
    };
  }
  return {
    prepare,
    batch(statements: { execute(): unknown }[]) {
      beforeBatch();
      db.exec('BEGIN');
      try {
        const results = statements.map(s => s.execute());
        db.exec('COMMIT');
        return results;
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    }
  };
}

let db: DatabaseSync;
let sink: D1Database;
let frame: ReturnType<typeof sample>;
const blocked = { state: 'blocked' };
const count = () => db.prepare('SELECT COUNT(*) AS n FROM frame_receipts').get()?.n;
const authorize = (issued = Date.now() - 60000, expires = Date.now() + 60000) => {
  const c = context;
  db.prepare(`INSERT INTO frame_decisions VALUES (
    ?, ?, ?, 'dev', 'test', ?, ?, ?, ?, ?, ?, ?, ?, ?, 'granted', 1, 1, 1, ?, ?, NULL, 1, NULL
  )`).run(c.decisionId, c.attemptId, c.eventId, c.siteId, c.deploymentId, c.sourceRevision,
    c.appBuild, c.playerBuild, c.playerOrigin, c.stationOrigin, c.channelId, c.surface,
    issued, expires);
};

beforeEach(() => {
  db = new DatabaseSync(':memory:');
  db.exec(sql);
  sink = storage(db) as D1Database;
  frame = sample();
});
afterEach(() => db.close());

describe('private first-frame receipts', () => {
  it('has no public route or automatic decision', async () => {
    expect((await app.request('/api/v2/telemetry', { method: 'POST' })).status).toBe(404);
    expect(await recordFirstFrame(sink, context, frame)).toEqual(blocked);
    authorize();
    for (const c of [undefined, ...[
      { consent: 'unknown' }, { consent: 'declined' }, { stationAuthorized: false },
      { activePublic: false }, { privacyAllowed: false }, { privacyAllowed: undefined },
      { environment: 'prod' }, { stream: 'audience' }, { surface: 'hero-ambient' },
      { playerOrigin: 'https://player.example.com/a' }, { stationOrigin: null }
    ].map(changes => ({ ...context, ...changes } as FirstFrameContext))]) {
      expect(await recordFirstFrame(sink, c, frame)).toEqual(blocked);
      expect(await readFirstFrame(sink, c)).toEqual(blocked);
    }
    expect(count()).toBe(0);
  });

  it.each([
    "consent = 'unknown'", "consent = 'declined'", 'revoked_ms = 1',
    'station_authorized = 0', 'active_public = 0'
  ])('checks owner policy again at insertion for %s', async change => {
    authorize();
    const racing = storage(db, () => db.exec('UPDATE frame_decisions SET ' + change)) as D1Database;
    expect(await recordFirstFrame(racing, context, frame)).toEqual(blocked);
    expect(count()).toBe(0);
  });

  it('binds deployment, owner, origin, build, channel, attempt and exact surface', async () => {
    authorize();
    for (const changes of [
      { decisionId: crypto.randomUUID() }, { eventId: crypto.randomUUID() }, { siteId: 'other' },
      { playerOrigin: 'https://other.example.com' }, { stationOrigin: 'https://other.example.com' },
      { deploymentId: 'other' }, { sourceRevision: 'other' }, { appBuild: 'other' },
      { revision: 2 }, { surface: 'sdk' }, { playerBuild: 'other' },
      { channelId: 'channel-' + crypto.randomUUID() }, { attemptId: crypto.randomUUID() }
    ]) {
      const c = { ...context, ...changes } as FirstFrameContext;
      const measurement = { ...frame.measurement, attemptId: c.attemptId, playerBuild: c.playerBuild,
        target: { kind: 'channel', id: c.channelId }, surface: c.surface };
      expect(await recordFirstFrame(sink, c, { ...frame, measurement })).toEqual(blocked);
    }
    expect(count()).toBe(0);
  });

  it('blocks an expired decision even when the original frame was eligible', async () => {
    authorize(Date.now() - 60000, Date.now() - 500);
    expect(await recordFirstFrame(sink, context, frame)).toEqual(blocked);
    expect(count()).toBe(0);
  });

  it('requires the whole startup and first frame to fall inside the grant', async () => {
    authorize();
    expect(await recordFirstFrame(sink, context, sample(90000))).toEqual(blocked);
    const future = { ...frame, occurredAt: new Date(Date.now() + 10000).toISOString() };
    expect(await recordFirstFrame(sink, context, future)).toEqual({ state: 'invalid' });
    expect(count()).toBe(0);
  });

  it('refuses ambient, previews, v1, non-player observations and caller authority', async () => {
    authorize();
    for (const value of [
      { schemaVersion: 1, event: 'startup' }, { ...frame, consent: 'granted' },
      { ...frame, revision: 1 }, { ...frame, eventId: context.eventId }, null,
      ...[{ owner: 'host' }, { intent: 'ambient' }, { intent: 'preview' }, { mode: 'vod' },
        { route: 'home' }, { surface: 'sdk' }, { target: { kind: 'channel', id: 'mvc' } },
        { action: { type: 'heartbeat', elapsedMs: 1 } }, { viewer: 'private' }]
        .map(changes => ({ ...frame, measurement: { ...frame.measurement, ...changes } }))
    ]) {
      expect(await recordFirstFrame(sink, context, value)).toEqual({ state: 'invalid' });
    }
    expect(count()).toBe(0);
  });

  it('deduplicates retries, detects conflicts and denies access after withdrawal', async () => {
    authorize();
    const saved = await recordFirstFrame(sink, context, frame);
    expect(saved).toEqual({ state: 'stored', receipt: expect.any(String) });
    expect(await recordFirstFrame(sink, context, frame)).toEqual({ ...saved, state: 'duplicate' });
    expect(await recordFirstFrame(sink, context, sample(999))).toEqual({ state: 'conflict' });
    const result = await readFirstFrame(sink, context);
    expect(result).toMatchObject({ ...saved, state: 'read', event: frame });
    db.exec('UPDATE frame_decisions SET allow_readback = 0');
    expect(await readFirstFrame(sink, context)).toEqual(blocked);
    db.exec('UPDATE frame_decisions SET revoked_ms = 1');
    expect(await recordFirstFrame(sink, context, frame)).toEqual(blocked);
    expect(await readFirstFrame(sink, context)).toEqual(blocked);
    expect(() => db.exec('UPDATE frame_decisions SET revoked_ms = NULL')).toThrow();
    expect(count()).toBe(1);
  });

  it('rejects an out-of-window correction before it can strand a readable receipt', async () => {
    authorize(Date.parse(frame.occurredAt) - 500);
    const saved = await recordFirstFrame(sink, context, frame);
    expect(saved.state).toBe('stored');
    const revise = db.prepare('UPDATE frame_decisions SET revision = 2, corrected_startup_ms = ?');
    expect(() => revise.run(501)).toThrow('invalid decision transition');
    expect((await readFirstFrame(sink, context)).state).toBe('read');
    expect(count()).toBe(1);
    revise.run(500);
    const corrected = { ...sample(500), occurredAt: frame.occurredAt };
    const next = { ...context, revision: 2 };
    expect((await recordFirstFrame(sink, next, corrected)).state).toBe('stored');
    expect((await readFirstFrame(sink, next)).state).toBe('read');
    expect(count()).toBe(2);
  });

  it('requires explicit owner correction of startup only and counts the attempt once', async () => {
    authorize();
    const correction = 'UPDATE frame_decisions SET revision = 2, corrected_startup_ms = 123';
    expect(() => db.exec(correction)).toThrow();
    await recordFirstFrame(sink, context, frame);
    const previous = await readFirstFrame(sink, context);
    expect(() => db.exec("UPDATE frame_decisions SET deployment_id = 'other'")).toThrow();
    db.exec(correction);
    expect(await readFirstFrame(sink, context)).toEqual(blocked);
    const c = { ...context, revision: 2 };
    expect(await recordFirstFrame(sink, c, frame)).toEqual(blocked);
    const correct = { ...sample(123), occurredAt: frame.occurredAt };
    const wrongTime = new Date(Date.parse(frame.occurredAt) - 1).toISOString();
    expect(await recordFirstFrame(sink, c, { ...correct, occurredAt: wrongTime })).toEqual(blocked);
    expect((await recordFirstFrame(sink, c, correct)).state).toBe('stored');
    const current = await readFirstFrame(sink, c);
    if (previous.state !== 'read' || current.state !== 'read') throw Error('missing readback');
    expect(current.receipt).not.toBe(previous.receipt);
    expect(current.event).toMatchObject({ ...correct, revision: 2, eventId: context.eventId });
    const start = new Date(Math.floor(Date.parse(frame.occurredAt) / 300000) * 300000).toISOString();
    const projection = reconcileTelemetryWindowV2({
      ...context, owner: 'player', verifies: row => row.eventId === context.eventId
    }, start, { state: 'measured', expectedEvents: 1 }, [current.event, previous.event]);
    expect(projection).toMatchObject({ state: 'measured', totals: { deliberateVideoStarts: 1 } });
    expect(count()).toBe(2);
  });

  it('distinguishes storage outages from denials and never invents a receipt', async () => {
    for (const binding of [undefined, sink]) {
      if (binding) db.exec('DROP TABLE frame_receipts');
      expect(await recordFirstFrame(binding, context, frame)).toEqual({ state: 'unavailable' });
      expect(await readFirstFrame(binding, context)).toEqual({ state: 'unavailable' });
    }
  });
});
