// SPDX-License-Identifier: MIT
import { z } from 'zod/v4';
import { OcmePublicTelemetryV1Schema } from './zod-schemas.js';

// Normalized records for a collector after resolving the deployment and source.
// The public beacon remains v1. Neither format can attest its own authority.
const ref = z.string().regex(/^[a-zA-Z0-9_-]{1,64}$/);
const build = z.string().regex(/^[a-zA-Z0-9._-]{1,64}$/);
const utc = z.iso.datetime({ precision: 3 });
const uuid = z.uuidv4().regex(/^[0-9a-f-]+$/);
const channelId = z
  .string()
  .regex(/^channel-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/);

// Validate the SHA-256 multihash prefix of a 46-character WebVH SCID.
// Structural validation alone cannot establish that a document was issued.
function hasMultihashPrefix(value: string): boolean {
  const scid = value.split(':')[2];
  if (scid?.length !== 46) return false;
  const digits = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
  let n = 0n;
  for (const char of scid) {
    const index = digits.indexOf(char);
    if (index < 0) return false;
    n = 58n * n + BigInt(index);
  }
  return n >> 256n === 0x1220n;
}

const work = z
  .string()
  .max(512)
  .regex(
    /^did:webvh:Qm[1-9A-HJ-NP-Za-km-z]{44}:(?:dev|did)\.ocmeregistry\.com:content:[A-Za-z0-9-]+$/
  )
  .refine(hasMultihashPrefix);
const target = z.discriminatedUnion('kind', [
  z.strictObject({ kind: z.literal('channel'), id: channelId }),
  z.strictObject({ kind: z.literal('work'), id: work })
]);

const identity = {
  environment: z.enum(['dev', 'prod']),
  stream: z.enum(['audience', 'test']),
  siteId: ref,
  deploymentId: ref,
  appBuild: build,
  sourceRevision: ref,
  eventId: uuid,
  revision: z.int().min(1).max(2_147_483_647),
  receivedAt: utc
};

// An allowlisted route key represents a template. Never send the resolved path.
const route = z.enum([
  'home',
  'explore',
  'search',
  'guide',
  'feed',
  'channel',
  'work',
  'embed',
  'preview',
  'show',
  'release',
  'public-world',
  'information',
  'native'
]);
const surface = z.enum([
  'cinema',
  'hero-ambient',
  'embed',
  'mini-dock',
  'audio-card',
  'connected-tv',
  'cast',
  'roku',
  'omarchy-tv',
  'iframe',
  'sdk',
  'web-component',
  'svelte-player'
]);
const intent = z.enum(['deliberate', 'ambient', 'preview']);
const playback = {
  route,
  surface,
  playerBuild: build,
  mode: z.enum(['live', 'vod', 'audio']),
  intent,
  target,
  // Single tune attempt, scoped to this source. Renew on switch, preserve on handoff.
  attemptId: uuid
};
const deltaMs = z.int().min(1).max(60_000);
const host = z.strictObject({
  owner: z.literal('host'),
  route,
  surface: z.enum(['page', 'guide', 'placement']),
  navigationId: uuid,
  action: z.discriminatedUnion('type', [
    z.strictObject({ type: z.enum(['entry', 'page-view', 'exit', 'page-error']) }),
    z.strictObject({ type: z.enum(['impression', 'cta', 'referral']), placement: ref }),
    z.strictObject({ type: z.literal('tune'), intent, target, attemptId: uuid }),
    z.strictObject({
      type: z.literal('web-vitals'),
      lcpMs: z.int().min(0).max(120_000).nullable(),
      inpMs: z.int().min(0).max(120_000).nullable(),
      clsThousandths: z.int().min(0).max(100_000).nullable()
    })
  ])
});
const player = z.strictObject({
  owner: z.literal('player'),
  ...playback,
  action: z.discriminatedUnion('type', [
    z.strictObject({ type: z.literal('first-frame'), startupMs: z.int().min(0).max(120_000) }),
    z.strictObject({ type: z.literal('stall'), stalledMs: z.int().min(1).max(600_000) }),
    z.strictObject({ type: z.literal('heartbeat'), elapsedMs: deltaMs }),
    z.strictObject({
      type: z.literal('error'),
      category: z.enum(['network', 'media', 'auth', 'manifest', 'ssrf', 'unknown'])
    }),
    z.strictObject({ type: z.literal('transition'), from: surface }),
    z.strictObject({
      type: z.literal('milestone'),
      percent: z.literal([25, 50, 75, 100]),
      durationMs: z.int().min(1).max(86_400_000)
    }),
    z.strictObject({
      type: z.literal('stop'),
      reason: z.enum(['end', 'switch', 'close', 'background', 'handoff'])
    })
  ])
});
const station = z.strictObject({
  owner: z.literal('station'),
  ...playback,
  channelId,
  // Closed interval [occurredAt - creditedMs, occurredAt). Exclude seeks and pauses.
  creditedMs: deltaMs,
  occurrenceId: ref.optional()
});
const registry = z.strictObject({
  owner: z.literal('registry'),
  channelId,
  workDid: work,
  broadcastId: ref,
  slotId: ref,
  occurrenceId: ref,
  evidence: z.literal('verified')
});

function sameEnvironment(did: string, environment: 'dev' | 'prod'): boolean {
  return (
    did.split(':')[3] === (environment === 'dev' ? 'dev.ocmeregistry.com' : 'did.ocmeregistry.com')
  );
}

export const OcmeTelemetryV2Schema = z
  .strictObject({
    schemaVersion: z.literal(2),
    ...identity,
    occurredAt: utc,
    consent: z.enum(['granted', 'service']),
    measurement: z.discriminatedUnion('owner', [host, player, station, registry])
  })
  .refine(({ environment, occurredAt, receivedAt, consent, measurement: m }) => {
    if (Date.parse(occurredAt) > Date.parse(receivedAt)) return false;
    if (m.owner === 'registry')
      return consent === 'service' && sameEnvironment(m.workDid, environment);
    if (consent !== 'granted') return false;
    if (m.owner === 'host') {
      if (m.action.type !== 'tune') return true;
      if (m.route === 'preview' && m.action.intent !== 'preview') return false;
      return m.action.target.kind !== 'work' || sameEnvironment(m.action.target.id, environment);
    }
    if (m.target.kind === 'work' && !sameEnvironment(m.target.id, environment)) return false;
    if (m.surface === 'hero-ambient' && m.intent !== 'ambient') return false;
    if (m.surface === 'audio-card' && m.mode !== 'audio') return false;
    if (m.route === 'preview' && m.intent !== 'preview') return false;
    if (m.owner === 'station') {
      return (
        m.intent === 'deliberate' &&
        m.mode !== 'audio' &&
        (m.target.kind !== 'channel' || m.target.id === m.channelId)
      );
    }
    if (m.action.type === 'milestone') return m.mode === 'vod';
    return m.action.type !== 'transition' || m.action.from !== m.surface;
  });
export type OcmeTelemetryV2 = z.infer<typeof OcmeTelemetryV2Schema>;
type Owner = OcmeTelemetryV2['measurement']['owner'];

// Supplied by the authenticated collector, never deserialized from a beacon.
// Verify the exact source revision, public target, active site assignment, time,
// build, origin and consent for each row before it can enter an aggregate.
export interface TelemetryScopeV2 {
  environment: OcmeTelemetryV2['environment'];
  stream: OcmeTelemetryV2['stream'];
  siteId: string;
  deploymentId: string;
  owner: Owner;
  consent: OcmeTelemetryV2['consent'] | 'unknown' | 'declined';
  verifies: (event: OcmeTelemetryV2) => boolean;
}

export function admitTelemetryV2(raw: unknown, scope: TelemetryScopeV2): OcmeTelemetryV2 | null {
  if (
    scope.consent === 'unknown' ||
    scope.consent === 'declined' ||
    typeof scope.verifies !== 'function'
  )
    return null;
  const result = OcmeTelemetryV2Schema.safeParse(raw);
  if (!result.success) return null;
  const e = result.data;
  if (
    e.environment !== scope.environment ||
    e.stream !== scope.stream ||
    e.siteId !== scope.siteId ||
    e.deploymentId !== scope.deploymentId ||
    e.measurement.owner !== scope.owner ||
    e.consent !== scope.consent
  )
    return null;
  return scope.verifies(e) === true ? e : null;
}

// Legacy quality is a separate observation. V1 has no attempt, occurredAt,
// consent or source event ID. Never manufacture those from a client clock,
// receipt, target slug, heartbeat, or startup event.
export function adaptTelemetryV1Quality(
  raw: unknown,
  context: {
    consent: TelemetryScopeV2['consent'];
    environment: TelemetryScopeV2['environment'];
    receivedAt: string;
    verifiedTarget: z.infer<typeof target>;
  }
) {
  if (
    (context.environment !== 'prod' && context.environment !== 'dev') ||
    context.consent !== 'granted' ||
    !utc.safeParse(context.receivedAt).success
  )
    return null;
  const result = OcmePublicTelemetryV1Schema.safeParse(raw);
  const canonical = target.safeParse(context.verifiedTarget);
  if (!result.success || !canonical.success) return null;
  const row = result.data;
  if (
    row.targetType !== canonical.data.kind ||
    row.targetId !== canonical.data.id ||
    (row.targetType === 'work' && !sameEnvironment(row.targetId, context.environment))
  )
    return null;
  return {
    kind: 'legacy-quality' as const,
    environment: context.environment,
    receivedAt: context.receivedAt,
    occurredAt: null,
    observation: row
  };
}

export type TelemetryCoverageV2 =
  | { state: 'measured'; expectedEvents: number }
  | { state: 'missing' | 'stale' | 'blocked' | 'suppressed' | 'unsupported' | 'skipped' };

export type TelemetryTotalsV2 =
  | { owner: 'host'; pageViews: number; deliberateTunes: number }
  | {
      owner: 'player';
      deliberateVideoStarts: number;
      ambientStarts: number;
      previewStarts: number;
      audioStarts: number;
    }
  | { owner: 'station'; creditedMs: number }
  | { owner: 'registry'; verifiedOccurrences: number };

export type TelemetryWindowV2 =
  | { state: 'measured'; totals: TelemetryTotalsV2 }
  | { state: Exclude<TelemetryCoverageV2['state'], 'measured'> | 'unresolved'; totals: null };

const windowMs = 300_000;
const unresolved = { state: 'unresolved', totals: null } as const;

// Restricted collector-side reference reduction for a complete, aligned 5-minute
// bucket from one owner. The receipt counts distinct source event IDs. Split
// station intervals and reconcile revisions at source before sealing a bucket.
// A correction crossing buckets requires refreshing both receipts. Do not sum
// partial batches, combine an owner's replicas, or expose unsuppressed cohorts.
export function reconcileTelemetryWindowV2(
  scope: TelemetryScopeV2,
  startUtc: string,
  coverage: TelemetryCoverageV2,
  rows: readonly unknown[]
): TelemetryWindowV2 {
  if (scope.consent !== (scope.owner === 'registry' ? 'service' : 'granted')) {
    return { state: 'blocked', totals: null };
  }
  if (coverage.state !== 'measured') return { state: coverage.state, totals: null };
  if (
    !['host', 'player', 'station', 'registry'].includes(scope.owner) ||
    !['dev', 'prod'].includes(scope.environment) ||
    !['audience', 'test'].includes(scope.stream) ||
    !ref.safeParse(scope.siteId).success ||
    !ref.safeParse(scope.deploymentId).success
  )
    return unresolved;
  const start = Date.parse(startUtc);
  if (
    !utc.safeParse(startUtc).success ||
    start % windowMs !== 0 ||
    rows.length > 10_000 ||
    typeof scope.verifies !== 'function'
  )
    return unresolved;
  const latest = new Map<string, OcmeTelemetryV2>();
  const seen = new Map<string, string>();
  for (const raw of rows) {
    const row = admitTelemetryV2(raw, scope);
    if (!row) return unresolved;
    const { receivedAt: _receipt, ...fact } = row;
    const key = row.eventId + ':' + row.revision;
    const encoded = JSON.stringify(fact);
    if (seen.has(key) && seen.get(key) !== encoded) return unresolved;
    seen.set(key, encoded);
    const prior = latest.get(row.eventId);
    if (!prior || prior.revision < row.revision) latest.set(row.eventId, row);
  }
  if (coverage.expectedEvents !== latest.size) return unresolved;

  const views = new Map<string, string>();
  // Identity applies to every action. Only qualifying actions consume a count.
  const tunes = new Set<string>();
  const starts = new Set<string>();
  const attempts = new Map<string, string>();
  const intervals = new Map<string, [number, number][]>();
  const record = (index: Map<string, string>, key: string, value: string): boolean => {
    if (index.has(key)) return index.get(key) === value;
    index.set(key, value);
    return true;
  };
  const occurrences = new Map<string, string>();
  const playerCounts = {
    owner: 'player' as const,
    deliberateVideoStarts: 0,
    ambientStarts: 0,
    previewStarts: 0,
    audioStarts: 0
  };
  let creditedMs = 0;
  for (const row of latest.values()) {
    const m = row.measurement;
    const at = Date.parse(row.occurredAt);
    if (m.owner === 'station') {
      // at is the exclusive end of the interval. Overlap with another emitted
      // interval from the same attempt requires source reconciliation.
      if (at - m.creditedMs < start || at > start + windowMs) return unresolved;
      const evidence = JSON.stringify([m.target, m.channelId, m.mode]);
      if (!record(attempts, m.attemptId, evidence)) return unresolved;
      const spans = intervals.get(m.attemptId) ?? [];
      spans.push([at - m.creditedMs, at]);
      intervals.set(m.attemptId, spans);
      creditedMs += m.creditedMs;
    } else {
      if (at < start || at >= start + windowMs) return unresolved;
      if (m.owner === 'host') {
        if (m.action.type === 'page-view' && !record(views, m.navigationId, m.route))
          return unresolved;
        if (m.action.type === 'tune') {
          const { attemptId, target, intent } = m.action;
          if (!record(attempts, attemptId, JSON.stringify([target, intent]))) return unresolved;
          if (intent === 'deliberate') tunes.add(attemptId);
        }
      } else if (m.owner === 'registry') {
        const payload = JSON.stringify([m.channelId, m.workDid, m.broadcastId, m.slotId, at]);
        if (!record(occurrences, m.occurrenceId, payload)) return unresolved;
      } else {
        const evidence = JSON.stringify([m.target, m.mode, m.intent]);
        if (!record(attempts, m.attemptId, evidence)) return unresolved;
        if (m.action.type !== 'first-frame' || starts.has(m.attemptId)) continue;
        starts.add(m.attemptId);
        const category =
          m.mode === 'audio'
            ? 'audioStarts'
            : m.intent === 'ambient'
              ? 'ambientStarts'
              : m.intent === 'preview'
                ? 'previewStarts'
                : 'deliberateVideoStarts';
        playerCounts[category]++;
      }
    }
  }

  for (const spans of intervals.values()) {
    spans.sort(([a], [b]) => a - b);
    let previousEnd = start;
    for (const [from, to] of spans) {
      if (from < previousEnd) return unresolved;
      previousEnd = to;
    }
  }
  switch (scope.owner) {
    case 'host':
      return {
        state: 'measured',
        totals: { owner: 'host', pageViews: views.size, deliberateTunes: tunes.size }
      };
    case 'player':
      return { state: 'measured', totals: playerCounts };
    case 'station':
      return { state: 'measured', totals: { owner: 'station', creditedMs } };
    case 'registry':
      return {
        state: 'measured',
        totals: { owner: 'registry', verifiedOccurrences: occurrences.size }
      };
  }
}
