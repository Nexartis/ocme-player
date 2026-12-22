#!/usr/bin/env node
import { cpSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = resolve(ROOT, 'dist');
mkdirSync(DIST, { recursive: true });
cpSync(resolve(ROOT, 'src/OcmePlayer.svelte'), resolve(DIST, 'OcmePlayer.svelte'));
cpSync(resolve(ROOT, 'src/OcmeMiniPlayer.svelte'), resolve(DIST, 'OcmeMiniPlayer.svelte'));
console.log('Built @ocme/player-svelte dist/');
