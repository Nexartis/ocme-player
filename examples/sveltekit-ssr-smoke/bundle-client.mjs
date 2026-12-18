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
        import { flushSync, mount, unmount } from 'svelte';
        import ControlledPlayer from './ControlledPlayer.svelte';
        const log = document.body.dataset;
        log.readyCalls = '0';
        document.addEventListener('ocme-ready', () => { log.connected = 'yes'; });
        const app = mount(ControlledPlayer, {
          target: document.body,
          props: {
            reportReady(element, version) {
              log.readyCalls = String(Number(log.readyCalls) + 1);
              log.bound = String(Boolean(element?.isConnected && element.playerController && version));
              log.policy = element?.getPlaybackState()?.config.autoplayPolicy;
            }
          }
        });
        if (location.search === '?unmount') {
          flushSync();
          unmount(app);
        }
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
