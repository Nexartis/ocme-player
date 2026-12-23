<script lang="ts">
  import { onMount, untrack } from 'svelte';
  import { watchPolicy, applyPolicy } from './policy.js';
  import { followAudience, type PlayerAudienceOptions } from './audience.js';
  import { exitPip, followPip, pipOwner, publicPipSource, watchPip } from './pip.js';
  import { DEFAULT_PLAYER_CONFIG_V1 } from '@ocme/player-schemas/runtime';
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
    skin,
    managed = false,
    audience,
    pipContinuity,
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
    managed?: boolean;
    /** Opt in to anonymous viewing reports for explicitly approved public live stations. */
    audience?: PlayerAudienceOptions;
    /** Allow public playback across route changes. Defaults to the public live channel endpoint. */
    pipContinuity?: boolean;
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
  let pip = $state.raw<OcmePlayerElement | null>(pipOwner());
  const waiting = $derived(pip !== null && pip !== el);
  let alive = true;

  onMount(() => {
    defineOcmePlayer();
    const detach = watchPip(owner => { pip = owner; });
    return () => {
      alive = false;
      detach();
    };
  });

  $effect(() => {
    const element = el;
    if (element) return untrack(() => followPip(element, () => untrack(() => ({
      enabled: pipContinuity,
      managed,
      local: config ?? DEFAULT_PLAYER_CONFIG_V1
    }))));
  });

  // Equivalent props across route changes must not start a new session.
  const audienceKey = $derived(audience && Array.isArray(audience.stationOrigins)
    ? JSON.stringify([audience.surface, [...new Set(audience.stationOrigins)].sort()])
    : '');
  $effect(() => {
    const element = el;
    if (element && audienceKey) return untrack(() => followAudience(element, audience));
  });

  $effect(() => {
    if (!el) return;
    el.collapsed = collapsed;
    el.dismissable = dismissable;
    el.dismissed = dismissed;
    if (mode === 'hero-ambient') el.ambientControls = ambientControls;
    if (policyReady && channels !== undefined) el.channels = channels;
    if (skin && typeof skin !== 'string') el.skin = skin;
  });

  let policy = $state.raw<OcmePlayerConfigV1>();
  let firstAttempt = $state(false);
  const policyReady = $derived(!managed || firstAttempt);
  let pendingReady = $state.raw<{ target: EventTarget | null; detail: { version: string } }>();
  $effect(() => {
    if (managed) return watchPolicy(next => {
      policy = next;
      firstAttempt = true;
    });
  });
  const effective = $derived(managed && policy ? applyPolicy(config ?? DEFAULT_PLAYER_CONFIG_V1, policy) : config);

  // Loading a manifest starts a new media session. Apply the initial policy
  // first, and never reload the source when a mute event updates that policy.
  $effect(() => {
    if (el && effective !== undefined) {
      el.config = effective;
      if (skin && typeof skin !== 'string') el.skin = skin;
    }
  });

  // A parameter-only SvelteKit navigation can reuse this component. Defer a
  // replacement public source until PiP ends, and release on loss of access.
  let applied: { player: OcmePlayerElement; manifest: OcmePlaybackManifestV1 } | undefined;
  $effect(() => {
    if (!policyReady || !el || waiting) return;
    if (pip === el) {
      if (pipContinuity === false || (manifest && !publicPipSource(manifest, pipContinuity))) exitPip();
      return;
    }
    if (manifest !== undefined && (applied?.player !== el || applied.manifest !== manifest)) {
      applied = { player: el, manifest };
      el.manifest = manifest;
    }
  });

  function handleReady(event: CustomEvent<{ version: string }>) {
    pendingReady = { target: event.currentTarget, detail: event.detail };
  }

  $effect(() => {
    if (!policyReady || !pendingReady || !el) return;
    const { target, detail } = pendingReady;
    pendingReady = undefined;
    queueMicrotask(() => {
      if (alive && el?.isConnected && el === target && !waiting) onready?.(detail);
    });
  });

  function handleState(event: CustomEvent<OcmePlayerState>) {
    // The controller emits its defaults before attaching media. Feeding these
    // back into a controlled player can overwrite the requested startup mute.
    if (!alive || !event.detail.ready) return;
    // A property setter can synchronously emit state. Reads by the parent
    // must not become dependencies of the effect that set the property.
    untrack(() => onstate?.(event.detail));
  }

  export function getElement(): OcmePlayerElement | undefined {
    return el;
  }
</script>

<!-- Svelte owns this wrapper. A public player in PiP moves outside that
     subtree before destruction so route cleanup cannot disconnect its video. -->
<div class="ocme-pip-slot">
{#if !waiting}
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
  aria-busy={!policyReady}
  bootstrap-url={policyReady ? bootstrapUrl : undefined}
  {locale}
  {webmcp}
  {shortcuts}
  worker-path={workerPath}
  {poster}
  allow-local-dev={allowLocalDev ? 'true' : undefined}
  onocme-ready={handleReady}
  onocme-state={handleState}
  onocme-timeupdate={(e: CustomEvent<{ currentTimeSec: number; durationSec: number }>) =>
    alive && ontimeupdate?.(e.detail)}
  onocme-channel-change={(e: CustomEvent) => alive && onchannelchange?.(e.detail)}
  onocme-error={(e: CustomEvent) => alive && onerror?.(e.detail)}
  onocme-expand={() => alive && onexpand?.()}
  onocme-dismiss={() => alive && ondismiss?.()}
  onocme-restore={() => alive && onrestore?.()}
>
  {@render children?.()}
</ocme-player>
{/if}
{#if pip && mode !== 'hero-ambient' && !collapsed && !dismissed}
  <button type="button" class="ocme-pip-return" onclick={exitPip}>
    {locale === 'es' ? 'Salir de imagen en imagen' : 'Exit Picture in Picture'}
  </button>
{/if}
</div>

<style>
  .ocme-pip-slot {
    display: contents;
  }
  .ocme-pip-return {
    display: block;
    width: 100%;
    height: 100%;
    min-height: 44px;
    border: 0;
    background: #101114;
    color: white;
    font: inherit;
    text-decoration: underline;
    text-underline-offset: 0.2em;
    cursor: pointer;
  }
</style>
