// SPDX-License-Identifier: MIT
import { buildEmbedUrl, buildIframeMarkup } from '@ocme/player-embed-sdk';
import {
  DEFAULT_PLAYER_CONFIG_V1,
  type OcmeChannelV2
} from '@ocme/player-schemas/runtime';
import type { PlayerSurfaceMode } from '@ocme/player-schemas/telemetry';
import { OcmePlayerElement, defineOcmePlayer } from '@ocme/player-web';

defineOcmePlayer();

const player = document.getElementById('studio-player') as OcmePlayerElement;
const chSelect = document.getElementById('cfg-channel') as HTMLSelectElement;
const modeSelect = document.getElementById('cfg-mode') as HTMLSelectElement;
const skinSelect = document.getElementById('cfg-skin') as HTMLSelectElement;
const autoplaySelect = document.getElementById('cfg-autoplay') as HTMLSelectElement;
const killCheckbox = document.getElementById('cfg-kill') as HTMLInputElement;
const switcherCheckbox = document.getElementById('cfg-switcher') as HTMLInputElement;
const provCheckbox = document.getElementById('cfg-prov') as HTMLInputElement;
const snippetIframe = document.getElementById('snippet-iframe') as HTMLElement;
const snippetElement = document.getElementById('snippet-element') as HTMLElement;
const snippetSdk = document.getElementById('snippet-sdk') as HTMLElement;
const copyIframeBtn = document.getElementById('copy-iframe') as HTMLButtonElement;
const copyElementBtn = document.getElementById('copy-element') as HTMLButtonElement;
const statusLine = document.getElementById('studio-status') as HTMLElement;

const workerPath =
  document.querySelector('meta[name="ocme-studio-meta"]')?.getAttribute('data-worker-path') || '';
if (workerPath) {
  player.setAttribute('worker-path', workerPath);
}

let loadedChannels: OcmeChannelV2[] = [];

function updateSnippets(): void {
  const slug = chSelect.value || 'mvc';
  const mode = (modeSelect.value || 'cinema') as PlayerSurfaceMode;
  const skin = skinSelect.value || 'ocme-liquid-glass';
  const embedMode = mode === 'hero-ambient' || mode === 'cinema' ? mode : 'embed';

  const iframeHtml = buildIframeMarkup({
    origin: location.origin,
    targetType: 'channel',
    targetId: slug,
    skin,
    mode: embedMode,
    dial: switcherCheckbox.checked
  });

  const wcHtml = `<script type="module" src="${location.origin}/v1/player.js"></script>\n<ocme-player mode="${mode}" skin="${skin}" channel="${slug}" bootstrap-url="${location.origin}/api/v1/bootstrap"></ocme-player>`;

  const sdkCode = `import { createOcmeEmbedClient } from '@ocme/player-embed-sdk';\nconst client = createOcmeEmbedClient(document.querySelector('iframe'));\nclient.on('ready', () => client.tuneChannelBySlug('${slug}'));`;

  snippetIframe.textContent = iframeHtml;
  snippetElement.textContent = wcHtml;
  snippetSdk.textContent = sdkCode;
  void buildEmbedUrl;
}

function applyCentralConfig(): void {
  const cfg = structuredClone(DEFAULT_PLAYER_CONFIG_V1);
  cfg.autoplayPolicy = autoplaySelect.value as typeof cfg.autoplayPolicy;
  cfg.killSwitch.global = killCheckbox.checked;
  cfg.killSwitch.reason = killCheckbox.checked ? 'Simulated central emergency maintenance notice' : undefined;
  cfg.features.channelSwitcher = switcherCheckbox.checked;
  cfg.features.provenanceDrawer = provCheckbox.checked;
  player.config = cfg;
  player.mode = (modeSelect.value || 'cinema') as PlayerSurfaceMode;
  player.skin = skinSelect.value || 'ocme-liquid-glass';
  updateSnippets();
}

async function initStudio(): Promise<void> {
  try {
    const channels = await player.playerController!.loadBootstrap(`${location.origin}/api/v1/bootstrap`);
    loadedChannels = channels;
    if (channels.length > 0) {
      chSelect.replaceChildren();
      for (const c of channels) {
        if (!c.slug) continue;
        const opt = document.createElement('option');
        opt.value = c.slug;
        opt.textContent = `${c.displayNumber} · ${c.name}`;
        chSelect.appendChild(opt);
      }
      statusLine.textContent = `Connected to live OCME directory (${channels.length} channels)`;
    }
  } catch {
    statusLine.textContent = 'Using offline preview channel directory';
  }
  applyCentralConfig();
}

chSelect.addEventListener('change', () => {
  if (loadedChannels.length > 0) {
    void player.tuneChannel(chSelect.value);
  }
  updateSnippets();
});
modeSelect.addEventListener('change', applyCentralConfig);
skinSelect.addEventListener('change', applyCentralConfig);
autoplaySelect.addEventListener('change', applyCentralConfig);
killCheckbox.addEventListener('change', applyCentralConfig);
switcherCheckbox.addEventListener('change', applyCentralConfig);
provCheckbox.addEventListener('change', applyCentralConfig);

copyIframeBtn.addEventListener('click', () => {
  void navigator.clipboard?.writeText(snippetIframe.textContent || '');
  copyIframeBtn.textContent = 'Copied Iframe!';
  setTimeout(() => (copyIframeBtn.textContent = 'Copy <iframe>'), 1600);
});
copyElementBtn.addEventListener('click', () => {
  void navigator.clipboard?.writeText(snippetElement.textContent || '');
  copyElementBtn.textContent = 'Copied Web Component!';
  setTimeout(() => (copyElementBtn.textContent = 'Copy <ocme-player>'), 1600);
});

void initStudio();
