#!/usr/bin/env node
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function gzBytes(filePath) {
  const buf = readFileSync(filePath);
  return gzipSync(buf, { level: 9 }).byteLength;
}

function findSingleAsset(dir, regex) {
  if (!existsSync(dir)) return null;
  const match = readdirSync(dir).find((f) => regex.test(f));
  return match ? resolve(dir, match) : null;
}

const checks = [
  {
    name: '@ocme/player-embed-sdk',
    file: resolve(ROOT, 'packages/embed-sdk/dist/index.js'),
    maxBytes: Math.round(3.5 * 1024)
  },
  {
    name: '@ocme/player-schemas/runtime',
    file: resolve(ROOT, 'packages/schemas/dist/runtime.js'),
    maxBytes: Math.round(6.0 * 1024)
  },
  {
    name: '@ocme/player-core (entry, excl. lazy hls.js)',
    file: resolve(ROOT, 'packages/core/dist/index.js'),
    maxBytes: Math.round(18.0 * 1024)
  },
  {
    name: '@ocme/player-web / embed-edge entry shell',
    file:
      findSingleAsset(resolve(ROOT, 'apps/embed-edge/public/v1/assets'), /^player-[A-Za-z0-9_-]+\.js$/) ??
      resolve(ROOT, 'packages/web/dist/index.js'),
    maxBytes: Math.round(48.0 * 1024)
  },
  {
    name: 'Lazy hls.js chunk',
    file: findSingleAsset(resolve(ROOT, 'apps/embed-edge/public/v1/assets'), /^hls-[A-Za-z0-9_-]+\.js$/),
    maxBytes: Math.round(195.0 * 1024)
  }
];

let failed = false;
console.log('OCME Portable Player — Gzip Bundle Budget Report');
console.log('------------------------------------------------------------');
for (const c of checks) {
  if (!c.file || !existsSync(c.file)) {
    console.error(`MISSING: ${c.name} (${c.file ?? 'not found'})`);
    failed = true;
    continue;
  }
  const actual = gzBytes(c.file);
  const pct = ((actual / c.maxBytes) * 100).toFixed(1);
  const kb = (actual / 1024).toFixed(2);
  const maxKb = (c.maxBytes / 1024).toFixed(2);
  const status = actual <= c.maxBytes ? 'PASS' : 'FAIL';
  console.log(`${status.padEnd(5)} ${c.name.padEnd(44)} ${kb.padStart(6)} KB / ${maxKb.padStart(6)} KB (${pct}%)`);
  if (actual > c.maxBytes) failed = true;
}

if (failed) {
  process.exit(1);
}
