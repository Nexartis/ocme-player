#!/usr/bin/env node
import esbuild from 'esbuild';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

await esbuild.build({
  entryPoints: [resolve(ROOT, 'dist/index.js')],
  outfile: resolve(ROOT, 'dist/index.js'),
  allowOverwrite: true,
  bundle: true,
  minify: true,
  format: 'esm',
  target: 'es2022',
  external: [
    'hls.js',
    './cast-sender.js',
    './hls-loader.js',
    '@ocme/player-schemas',
    '@ocme/player-schemas/runtime',
    '@ocme/player-schemas/skins',
    '@ocme/player-schemas/telemetry'
  ]
});
