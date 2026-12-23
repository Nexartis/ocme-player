<script>
  import { OcmePlayer } from '@ocme/player-svelte';
  import { DEFAULT_PLAYER_CONFIG_V1 } from '@ocme/player-schemas/runtime';

  let { reportReady } = $props();
  let player = $state();
  const reporting = location.search === '?audience';
  let revision = $state(0);
  const audience = $derived.by(() => {
    void revision;
    return reporting ? { surface: 'hero_watch', stationOrigins: ['https://station.example'] } : undefined;
  });
  const hero = location.search === '?hero';

  // A broadcaster carries the user's mute choice into the next program.
  let muted = $state(true);
  let route = $state(0);
  let program = $state(1);
  const config = $derived({
    ...DEFAULT_PLAYER_CONFIG_V1,
    autoplayPolicy: muted ? 'muted-autoplay' : 'audible-fallback-muted'
  });
  const manifest = $derived({
    schemaVersion: 1,
    kind: 'creator-work',
    authStrategy: 'public',
    status: 'vod',
    title: 'Local playback fixture',
    sources: [{ url: location.origin + '/fixtures/vod.mp4?program=' + program, type: 'mp4' }],
    provenance: { c2paVerificationState: 'none', creators: [], splitState: 'unallocated' }
  });
</script>

{#key route}
<OcmePlayer
  pipContinuity
  bind:this={player}
  mode={hero ? 'hero-ambient' : 'cinema'}
  managed={location.search === '?managed'}
  allowLocalDev
  {audience}
  manifest={reporting ? undefined : manifest}
  {config}
  onready={({ version }) => reportReady(player?.getElement(), version)}
  onstate={(state) => {
    if (muted !== state.muted) muted = state.muted;
  }}
/>
{/key}
{#if location.search === '?pip'}
  <button onclick={() => route++}>Next page</button>
{/if}
{#if reporting}<button onclick={() => revision++}>Refresh settings</button>{/if}
<button onclick={() => program++}>Next program</button>
{#if hero}
  <button
    style="position: absolute; z-index: 3; top: 15px; left: 15px; width: 48px; height: 48px"
    onclick={() => player.getElement().setMuted(false)}
  >Sound</button>
{/if}
