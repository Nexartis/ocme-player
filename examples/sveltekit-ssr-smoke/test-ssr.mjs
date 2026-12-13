import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
import esbuild from 'esbuild';
import { compile } from 'svelte/compiler';
import { render } from 'svelte/server';
import { defineOcmePlayer, OcmePlayerElement } from '@ocme/player-web';

const HERE = dirname(fileURLToPath(import.meta.url));
const svelteFile = resolve(HERE, '../../packages/svelte/src/OcmePlayer.svelte');
const source = readFileSync(svelteFile, 'utf8');

// 1. Verify @ocme/player-web is safe to import & invoke under Node SSR (no HTMLElement)
assert.equal(typeof OcmePlayerElement, 'function');
assert.doesNotThrow(() => defineOcmePlayer());

// 2. Compile OcmePlayer.svelte for server SSR and execute Svelte 5 render()
const compiled = compile(source, {
  filename: 'OcmePlayer.svelte',
  generate: 'server'
});
assert.ok(compiled.js.code.includes('ocme-player'));

const outDir = resolve(HERE, '.svelte-kit');
mkdirSync(outDir, { recursive: true });
const outFile = resolve(outDir, 'ssr-smoke.mjs');

await esbuild.build({
  stdin: {
    contents: compiled.js.code,
    resolveDir: resolve(HERE, '../../packages/svelte/src'),
    loader: 'js'
  },
  bundle: true,
  outfile: outFile,
  format: 'esm',
  platform: 'node',
  external: ['svelte', 'svelte/*']
});

const { default: OcmePlayerSSR } = await import(pathToFileURL(outFile).href);
const rendered = render(OcmePlayerSSR, {
  props: {
    mode: 'cinema',
    skin: 'aimvc-lunar',
    channel: 'mvc',
    locale: 'en'
  }
});

assert.ok(rendered.html.includes('<ocme-player'), 'SSR HTML must contain <ocme-player>');
assert.ok(rendered.html.includes('mode="cinema"'), 'SSR HTML must serialize mode="cinema"');
assert.ok(rendered.html.includes('skin="aimvc-lunar"'), 'SSR HTML must serialize skin');
assert.ok(!rendered.html.includes('style="'), 'SSR HTML must NOT leak inline style="..." attributes');

console.log('Svelte 5 SSR Smoke Test PASSED:', rendered.html.replace(/\s+/g, ' ').trim());
