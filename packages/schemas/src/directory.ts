// SPDX-License-Identifier: MIT

import { isValidChannelSlug } from './url-safety.js';

/** The two views use distinct ordinals, even for the same published revision. */
export interface ChannelOrderScope {
  sourceRevision: string;
  includeComingSoon: boolean;
}

export interface ChannelOrder extends ChannelOrderScope {
  /** Complete owner view, with array position as the zero-based ordinal. */
  orderedIds: readonly string[];
}

type DirectoryRow = { id: string; directoryVisibility: string; status?: string };

/**
 * Rejoin a complete view to the owner order before filtering or paginating.
 * A stale revision, a missing row or a duplicate must trigger a fresh read.
 */
export function applyChannelOrder<T extends DirectoryRow>(
  channels: readonly T[],
  order: ChannelOrder,
  expected: ChannelOrderScope
): T[] | null {
  if (
    !order || !expected || !Array.isArray(channels) ||
    typeof order.sourceRevision !== 'string' ||
    !order.sourceRevision.trim() ||
    order.sourceRevision !== expected.sourceRevision ||
    typeof order.includeComingSoon !== 'boolean' ||
    order.includeComingSoon !== expected.includeComingSoon ||
    !Array.isArray(order.orderedIds) ||
    order.orderedIds.length !== channels.length
  ) return null;

  const rows = new Map<string, T>();
  for (const row of channels) {
    if (!row || typeof row.id !== 'string' || !row.id.trim() || rows.has(row.id)) return null;
    if (row.directoryVisibility === 'coming_soon') {
      if (!order.includeComingSoon || row.status === 'archived') return null;
    } else if (row.directoryVisibility !== 'public' || (row.status ?? 'active') !== 'active') {
      return null;
    }
    rows.set(row.id, row);
  }

  const result: T[] = [];
  for (const id of order.orderedIds) {
    const row = rows.get(id);
    if (!row) return null;
    rows.delete(id);
    result.push(row);
  }
  return result;
}

const NUMBER_TOKEN = /^(?:ch(?:annel)?[ _-]*)?(\d+)$/i;
const CONTROL = /[\u0000-\u001f\u007f]/;

/** Accept a decoded numeric shortcut, never a prefix of a longer slug. */
export function parseChannelNumber(raw: unknown): number | null {
  if (typeof raw === 'string') {
    if (raw.length > 80 || CONTROL.test(raw)) return null;
    const digits = NUMBER_TOKEN.exec(raw.trim())?.[1];
    if (!digits) return null;
    raw = Number(digits);
  }
  return typeof raw === 'number' && Number.isInteger(raw) && raw >= 1 && raw <= 999_999
    ? raw
    : null;
}

export type ChannelTarget = string | number | { slug: string };
type Address = { slug?: string | null; channelNumber?: number | null };

function insertUnique<K, T>(map: Map<K, T | null>, key: K, row: T): void {
  map.set(key, map.has(key) ? null : row);
}

/**
 * Index a single directory revision. A number or {slug} is explicit. A route
 * string in numeric form must resolve by number without a conflicting slug.
 * Never infer historical aliases or substitute the first playable channel.
 * Callers must still check playability before attempting a tune.
 */
export function createChannelTargetResolver<T extends Address>(
  channels: readonly T[]
): (target: ChannelTarget) => T | null {
  const numbers = new Map<number, T | null>();
  const slugs = new Map<string, T | null>();
  for (const row of channels) {
    if (typeof row.channelNumber === 'number' && parseChannelNumber(row.channelNumber) !== null) {
      insertUnique(numbers, row.channelNumber, row);
    }
    if (typeof row.slug === 'string' && row.slug) insertUnique(slugs, row.slug.trim().toLowerCase(), row);
  }

  return (target) => {
    if (typeof target === 'number') return numbers.get(target) ?? null;
    const explicitSlug = typeof target !== 'string';
    const raw = explicitSlug ? target?.slug : target;
    if (typeof raw !== 'string' || raw.length > 80 || CONTROL.test(raw)) return null;
    const token = raw.trim().toLowerCase();
    if (!explicitSlug && NUMBER_TOKEN.test(token)) {
      const number = parseChannelNumber(token);
      if (number === null) return null;
      const row = numbers.get(number);
      if (!row || (slugs.has(token) && slugs.get(token) !== row)) return null;
      return row;
    }
    if (!isValidChannelSlug(token)) return null;
    return slugs.get(token) ?? null;
  };
}
