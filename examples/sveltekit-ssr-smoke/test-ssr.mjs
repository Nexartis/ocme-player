import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
import esbuild from 'esbuild';
import { compile } from 'svelte/compiler';
import { render } from 'svelte/server';
import { defineOcmePlayer, OcmePlayerElement } from '@ocme/player-web';

const HERE = dirname(fileURLToPath(import.meta.url));
const svelteSrcDir = resolve(HERE, '../../packages/svelte/src');
const svelteFile = resolve(svelteSrcDir, 'OcmePlayer.svelte');
const miniSvelteFile = resolve(svelteSrcDir, 'OcmeMiniPlayer.svelte');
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
    resolveDir: svelteSrcDir,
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

// 3. Compile OcmeMiniPlayer.svelte (with ./OcmePlayer.svelte import) for server SSR and execute render()
const miniOutFile = resolve(outDir, 'ssr-smoke-mini.mjs');
const svelteServerPlugin = {
  name: 'svelte-server',
  setup(build) {
    build.onLoad({ filter: /\.svelte$/ }, (args) => {
      const code = readFileSync(args.path, 'utf8');
      const result = compile(code, {
        filename: args.path,
        generate: 'server'
      });
      return {
        contents: result.js.code,
        loader: 'js',
        resolveDir: dirname(args.path)
      };
    });
  }
};

await esbuild.build({
  entryPoints: [miniSvelteFile],
  bundle: true,
  outfile: miniOutFile,
  format: 'esm',
  platform: 'node',
  external: ['svelte', 'svelte/*'],
  plugins: [svelteServerPlugin]
});

const { default: OcmeMiniPlayerSSR } = await import(pathToFileURL(miniOutFile).href);
const miniRendered = render(OcmeMiniPlayerSSR, {
  props: {
    channel: 'channel-10',
    collapsed: true,
    dismissable: true,
    dismissed: false,
    locale: 'en',
    ondismiss: () => {},
    onrestore: () => {}
  }
});

assert.ok(miniRendered.html.includes('<ocme-player'), 'MiniPlayer SSR HTML must contain <ocme-player>');
assert.ok(miniRendered.html.includes('mode="mini-dock"'), 'MiniPlayer SSR HTML must serialize mode="mini-dock"');
assert.ok(miniRendered.html.includes('dismissable'), 'MiniPlayer SSR HTML must serialize dismissable');
assert.ok(!miniRendered.html.includes('style="'), 'MiniPlayer SSR HTML must NOT leak inline style="..." attributes');

console.log('Svelte 5 SSR Smoke Test PASSED:', rendered.html.replace(/\s+/g, ' ').trim());
console.log('Svelte 5 MiniPlayer SSR Smoke Test PASSED:', miniRendered.html.replace(/\s+/g, ' ').trim());
