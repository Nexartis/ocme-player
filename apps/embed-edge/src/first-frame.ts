// SPDX-License-Identifier: MIT
import { normalizeHttpsOrigin, OcmeTelemetryV2Schema, type OcmeTelemetryV2 } from '@ocme/player-schemas';

// Private first-party integration only. Never construct this context from a
// beacon, iframe command, URL or public bootstrap. The authority owns the
// attempt across handoffs and checks the current viewer and player evidence.
export interface FirstFrameContext {
  environment: 'dev';
  stream: 'test';
  decisionId: string;
  eventId: string;
  attemptId: string;
  siteId: string;
  deploymentId: string;
  sourceRevision: string;
  appBuild: string;
  playerBuild: string;
  playerOrigin: string;
  stationOrigin: string;
  channelId: string;
  surface: 'iframe' | 'embed' | 'sdk';
  revision: number;
  consent: 'granted' | 'unknown' | 'declined';
  stationAuthorized: boolean;
  activePublic: boolean;
  privacyAllowed: boolean;
}

type Failure = { state: 'blocked' | 'invalid' | 'unavailable' | 'conflict' };
type Write = Failure | { state: 'stored' | 'duplicate'; receipt: string };
type Read = Failure | { state: 'read'; receipt: string; event: OcmeTelemetryV2 };

const blocked = { state: 'blocked' } as const;
const unavailable = { state: 'unavailable' } as const;
const invalid = { state: 'invalid' } as const;
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

function permitted(c: FirstFrameContext | undefined): c is FirstFrameContext {
  return !!c && c.environment === 'dev' && c.stream === 'test' &&
    c.consent === 'granted' && c.privacyAllowed === true &&
    c.stationAuthorized === true && c.activePublic === true &&
    typeof c.decisionId === 'string' && uuid.test(c.decisionId) &&
    typeof c.playerOrigin === 'string' && normalizeHttpsOrigin(c.playerOrigin) === c.playerOrigin &&
    typeof c.stationOrigin === 'string' && normalizeHttpsOrigin(c.stationOrigin) === c.stationOrigin &&
    (c.surface === 'iframe' || c.surface === 'embed' || c.surface === 'sdk');
}

function matches(row: OcmeTelemetryV2, c: FirstFrameContext): boolean {
  const m = row.measurement;
  return row.environment === c.environment && row.stream === c.stream && row.siteId === c.siteId &&
    row.deploymentId === c.deploymentId && row.sourceRevision === c.sourceRevision &&
    row.appBuild === c.appBuild && row.revision === c.revision && row.eventId === c.eventId &&
    m.owner === 'player' && m.action.type === 'first-frame' && m.intent === 'deliberate' &&
    m.route === 'embed' && m.mode === 'live' && m.surface === c.surface &&
    m.attemptId === c.attemptId && m.playerBuild === c.playerBuild &&
    m.target.kind === 'channel' && m.target.id === c.channelId;
}

// Check the decision on the primary in the write itself, including database
// time. A prior consent lookup cannot authorize a queued or retried write.
const current = `
  d.decision_id = ? AND d.attempt_id = ? AND d.event_id = ?
  AND d.environment = 'dev' AND d.stream = 'test'
  AND d.site_id = ? AND d.deployment_id = ? AND d.source_revision = ?
  AND d.app_build = ? AND d.player_build = ? AND d.player_origin = ?
  AND d.station_origin = ? AND d.channel_id = ? AND d.surface = ? AND d.revision = ?
  AND d.consent = 'granted' AND d.active_public = 1 AND d.station_authorized = 1
  AND d.revoked_ms IS NULL
  AND d.issued_ms <= unixepoch('subsec') * 1000 AND d.expires_ms > unixepoch('subsec') * 1000`;

function bindings(c: FirstFrameContext) {
  return [c.decisionId, c.attemptId, c.eventId, c.siteId, c.deploymentId, c.sourceRevision,
    c.appBuild, c.playerBuild, c.playerOrigin, c.stationOrigin, c.channelId, c.surface, c.revision];
}

const selectReceipt = `
  SELECT r.receipt, r.event FROM frame_decisions d
  JOIN frame_receipts r ON r.attempt_id = d.attempt_id AND r.revision = d.revision
  WHERE ${current}`;

type Stored = { receipt: string; event: string };

function decode(value: Stored | undefined, c: FirstFrameContext) {
  if (!value || !uuid.test(value.receipt)) return null;
  const row = OcmeTelemetryV2Schema.safeParse(JSON.parse(value.event));
  return row.success && matches(row.data, c) ? row.data : null;
}

export async function readFirstFrame(
  db: D1Database | undefined, context: FirstFrameContext | undefined
): Promise<Read> {
  if (!permitted(context)) return blocked;
  if (!db) return unavailable;
  const c = { ...context };
  try {
    const result = await db.prepare(selectReceipt + ' AND d.allow_readback = 1')
      .bind(...bindings(c)).first<Stored>();
    if (!result) return blocked;
    const event = decode(result, c);
    return event ? { state: 'read', receipt: result.receipt, event } : unavailable;
  } catch {
    return unavailable;
  }
}

// Accept only a player observation. Server time, source identity, revision
// and consent are independent of the observation and never overwritten by it.
export async function recordFirstFrame(
  db: D1Database | undefined, context: FirstFrameContext | undefined, observation: unknown
): Promise<Write> {
  if (!permitted(context)) return blocked;
  if (!db) return unavailable;
  const c = { ...context };
  if (!observation || typeof observation !== 'object' || Array.isArray(observation) ||
      Object.keys(observation).length !== 2 || !Object.hasOwn(observation, 'occurredAt') ||
      !Object.hasOwn(observation, 'measurement')) return invalid;
  const { occurredAt, measurement } = observation as Record<string, unknown>;
  const parsed = OcmeTelemetryV2Schema.safeParse({
    schemaVersion: 2, environment: c.environment, stream: c.stream, siteId: c.siteId,
    deploymentId: c.deploymentId, appBuild: c.appBuild, sourceRevision: c.sourceRevision,
    eventId: c.eventId, revision: c.revision, consent: c.consent,
    receivedAt: new Date().toISOString(), occurredAt, measurement
  });
  if (!parsed.success || !matches(parsed.data, c)) return invalid;
  const row = parsed.data;
  const m = row.measurement;
  if (m.owner !== 'player' || m.action.type !== 'first-frame') return invalid;
  try {
    const args = bindings(c);
    const receipt = crypto.randomUUID();
    const write = db.prepare(`
      INSERT INTO frame_receipts (attempt_id, revision, receipt, event)
      SELECT d.attempt_id, d.revision, ?, ? FROM frame_decisions d
      WHERE ${current} AND d.issued_ms <= ? AND d.expires_ms > ?
        AND (d.revision = 1 OR (
          d.corrected_startup_ms = ? AND EXISTS (
            SELECT 1 FROM frame_receipts prior
            WHERE prior.attempt_id = d.attempt_id AND prior.revision = d.revision - 1
              AND json_extract(prior.event, '$.occurredAt') = ?
          )
        ))
      ON CONFLICT (attempt_id, revision) DO NOTHING
    `).bind(receipt, JSON.stringify(row), ...args,
      Date.parse(row.occurredAt) - m.action.startupMs, Date.parse(row.receivedAt),
      m.action.startupMs, row.occurredAt);
    const [insert, lookup] = await db.batch<Stored>([
      write, db.prepare(selectReceipt).bind(...args)
    ]);
    if (!insert?.success || !lookup?.success) return unavailable;
    const saved = lookup.results[0];
    if (!saved) return insert.meta.changes ? unavailable : blocked;
    const event = decode(saved, c);
    if (!event) return unavailable;
    if (row.occurredAt !== event.occurredAt ||
        JSON.stringify(row.measurement) !== JSON.stringify(event.measurement)) return { state: 'conflict' };
    if (insert.meta.changes === 0) return { state: 'duplicate', receipt: saved.receipt };
    return insert.meta.changes === 1 && saved.receipt === receipt
      ? { state: 'stored', receipt }
      : unavailable;
  } catch {
    return unavailable;
  }
}
