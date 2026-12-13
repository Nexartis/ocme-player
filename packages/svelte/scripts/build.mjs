#!/usr/bin/env node
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = resolve(ROOT, 'dist');
mkdirSync(DIST, { recursive: true });
cpSync(resolve(ROOT, 'src/OcmePlayer.svelte'), resolve(DIST, 'OcmePlayer.svelte'));
cpSync(resolve(ROOT, 'src/OcmeMiniPlayer.svelte'), resolve(DIST, 'OcmeMiniPlayer.svelte'));
writeFileSync(
  resolve(DIST, 'index.js'),
  "export { default as OcmePlayer } from './OcmePlayer.svelte';\nexport { default as OcmeMiniPlayer } from './OcmeMiniPlayer.svelte';\n",
  'utf8'
);
writeFileSync(
  resolve(DIST, 'index.d.ts'),
  "export { default as OcmePlayer } from './OcmePlayer.svelte';\nexport { default as OcmeMiniPlayer } from './OcmeMiniPlayer.svelte';\n",
  'utf8'
);
console.log('Built @ocme/player-svelte dist/');
