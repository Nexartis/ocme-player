<script lang="ts">
  import { onMount, untrack } from 'svelte';
  import type { OcmePlayerState } from '@ocme/player-core';
  import type {
    OcmeChannelV2,
    OcmePlaybackManifestV1,
    OcmePlayerConfigV1,
    OcmeSkinV2,
    WebMcpMode
  } from '@ocme/player-schemas/runtime';
  import type { PlayerSurfaceMode } from '@ocme/player-schemas/telemetry';
  import { defineOcmePlayer, type OcmePlayerElement } from '@ocme/player-web';

  let {
    mode = 'cinema',
    ambientControls = 'pill',
    collapsed = false,
    skin = 'ocme-liquid-glass',
    channel,
    bootstrapUrl,
    locale = 'en',
    webmcp = 'off',
    shortcuts = 'on',
    dismissable = false,
    dismissed = false,
    workerPath,
    poster,
    manifest,
    config,
    channels,
    allowLocalDev = false,
    onready,
    onstate,
    ontimeupdate,
    onchannelchange,
    onerror,
    onexpand,
    ondismiss,
    onrestore,
    children
  }: {
    mode?: PlayerSurfaceMode;
    ambientControls?: 'pill' | 'badge-only' | 'none';
    collapsed?: boolean;
    skin?: string | OcmeSkinV2;
    channel?: string;
    bootstrapUrl?: string;
    locale?: 'en' | 'es';
    webmcp?: WebMcpMode;
    shortcuts?: 'on' | 'off';
    dismissable?: boolean;
    dismissed?: boolean;
    workerPath?: string;
    poster?: string;
    manifest?: OcmePlaybackManifestV1;
    config?: OcmePlayerConfigV1;
    channels?: OcmeChannelV2[];
    allowLocalDev?: boolean;
    onready?: (detail: { version: string }) => void;
    onstate?: (state: OcmePlayerState) => void;
    ontimeupdate?: (detail: { currentTimeSec: number; durationSec: number }) => void;
    onchannelchange?: (detail: unknown) => void;
    onerror?: (detail: unknown) => void;
    onexpand?: () => void;
    ondismiss?: () => void;
    onrestore?: () => void;
    children?: import('svelte').Snippet;
  } = $props();

  let el: OcmePlayerElement | undefined = $state();

  onMount(() => {
    defineOcmePlayer();
  });

  $effect(() => {
    if (!el) return;
    el.collapsed = collapsed;
    el.dismissable = dismissable;
    el.dismissed = dismissed;
    if (mode === 'hero-ambient') el.ambientControls = ambientControls;
    if (channels !== undefined) el.channels = channels;
    if (typeof skin !== 'string') el.skin = skin;
  });

  // Loading a manifest starts a new media session. Apply the initial policy
  // first, and never reload the source when a mute event updates that policy.
  $effect(() => {
    if (el && config !== undefined) el.config = config;
  });

  $effect(() => {
    if (el && manifest !== undefined) el.manifest = manifest;
  });

  function handleReady(event: CustomEvent<{ version: string }>) {
    // The element can connect before Svelte binds the parent component ref.
    // Let this mount finish before a consumer uses getElement() to tune.
    const target = event.currentTarget;
    const detail = event.detail;
    queueMicrotask(() => {
      if (el?.isConnected && el === target) onready?.(detail);
    });
  }

  function handleState(event: CustomEvent<OcmePlayerState>) {
    // The controller emits its defaults before attaching media. Feeding these
    // back into a controlled player can overwrite the requested startup mute.
    if (!event.detail.ready) return;
    // A property setter can synchronously emit state. Reads by the parent
    // must not become dependencies of the effect that set the property.
    untrack(() => onstate?.(event.detail));
  }

  export function getElement(): OcmePlayerElement | undefined {
    return el;
  }
</script>

<!-- Keep the ambient player's shadow controls below the host page's audio overlay. -->
<ocme-player
  bind:this={el}
  style:isolation={mode === 'hero-ambient' ? 'isolate' : null}
  {mode}
  ambient-controls={mode === 'hero-ambient' ? ambientControls : undefined}
  collapsed={collapsed ? 'true' : 'false'}
  dismissable={dismissable ? 'true' : 'false'}
  dismissed={dismissed ? 'true' : 'false'}
  skin={typeof skin === 'string' ? skin : undefined}
  {channel}
  bootstrap-url={bootstrapUrl}
  {locale}
  {webmcp}
  {shortcuts}
  worker-path={workerPath}
  {poster}
  allow-local-dev={allowLocalDev ? 'true' : undefined}
  onocme-ready={handleReady}
  onocme-state={handleState}
  onocme-timeupdate={(e: CustomEvent<{ currentTimeSec: number; durationSec: number }>) =>
    ontimeupdate?.(e.detail)}
  onocme-channel-change={(e: CustomEvent) => onchannelchange?.(e.detail)}
  onocme-error={(e: CustomEvent) => onerror?.(e.detail)}
  onocme-expand={() => onexpand?.()}
  onocme-dismiss={() => ondismiss?.()}
  onocme-restore={() => onrestore?.()}
>
  {@render children?.()}
</ocme-player>
