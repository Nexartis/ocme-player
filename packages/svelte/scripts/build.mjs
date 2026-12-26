#!/usr/bin/env node
import { cpSync, mkdirSync, readFileSync } from 'node:fs';
import { build } from 'esbuild';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = resolve(ROOT, 'dist');
mkdirSync(DIST, { recursive: true });
// Keep this adapter usable with existing Web Component releases. Inline the
// shared observer here and keep its existing schema dependency external.
const audience = resolve(DIST, 'audience.js');
await build({
  entryPoints: [audience], outfile: audience, allowOverwrite: true, bundle: true,
  format: 'esm', target: 'es2022', sourcemap: true, external: ['@ocme/player-schemas/runtime']
});
for (const file of [audience, resolve(DIST, 'audience.d.ts')]) {
  if (readFileSync(file, 'utf8').includes('@ocme/player-web/audience')) {
    throw new Error('Svelte audience adapter requires an unreleased Web Component subpath');
  }
}
cpSync(resolve(ROOT, 'src/OcmePlayer.svelte'), resolve(DIST, 'OcmePlayer.svelte'));
cpSync(resolve(ROOT, 'src/OcmeMiniPlayer.svelte'), resolve(DIST, 'OcmeMiniPlayer.svelte'));
console.log('Built @ocme/player-svelte dist/');
