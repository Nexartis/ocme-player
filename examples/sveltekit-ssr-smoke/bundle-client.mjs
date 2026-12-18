// SPDX-License-Identifier: MIT
import { readFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { compile } from 'svelte/compiler';

export async function bundleControlledPlayer() {
  const result = await build({
    stdin: {
      resolveDir: dirname(fileURLToPath(import.meta.url)),
      contents: `
        import { mount } from 'svelte';
        import ControlledPlayer from './ControlledPlayer.svelte';
        mount(ControlledPlayer, {target: document.body});
      `
    },
    bundle: true,
    write: false,
    plugins: [{
      name: 'svelte-client',
      setup(builder) {
        builder.onLoad({ filter: /\.svelte$/ }, ({ path }) => ({
          contents: compile(readFileSync(path, 'utf8'), { filename: path, generate: 'client' }).js.code
        }));
      }
    }]
  });
  return result.outputFiles[0].text;
}
