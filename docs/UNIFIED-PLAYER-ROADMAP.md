# One OCME player

0.4.2 release · 23 December 2026

## Viewer feedback from the production pilot

Picture-in-picture, browser fill and fullscreen share the bottom-right row. Autoplay starts quietly. Channel changes and refreshes retain the viewer’s explicit sound choice within the player. A browser may still require a gesture to start audible playback.

During same-document navigation an eligible public player can continue in PiP. Use `pipContinuity` for verified public on-demand sources. Private work, restricted previews and protected sources must never opt in. A reload, closing the tab or leaving for another origin can end playback. Test receiver support and native PiP independently.

## Integration contract

Use one controller for a playback session. Embed the custom element or its Svelte adapter. The same media element moves through cinema, dock, browser and fullscreen presentation. Loading a different program is a media change. Opening a menu, changing volume, switching layout and receiving a policy refresh are presentation or control changes.

| Interaction | Reason for its place |
| --- | --- |
| Pointer movement, tap, keyboard focus | Reveal controls on demand. Fade while playing after 2.4 seconds in cinema and 1.6 in the dock. Retain controls for focus, open menus, pause and error recovery. |
| Channel identity and program | Orient the viewer at the top edge. A screen reader announces a tune without repeating the card over the picture. |
| Channels | A single action opens the directory in cinema and the dock. G opens it when shortcuts are enabled. Previewing a row never starts playback. The guide is absent without a usable directory or when disabled. |
| Play and sound | One action per function. An available subtitle track gets a captions control. Receiver sound stays with the Cast device. |
| Timeline | Seek on VOD. Live progress needs a real program window. Show the catch-up action when playback is behind. |
| Fill browser and fullscreen | The window icon fills the browser viewport. The corners icon requests device fullscreen. Escape returns through the active layer. Native mobile fullscreen may supply system controls. |
| More options | Keep credits, fit and shortcuts in the menu. Diagnostic data stays out of the viewer interface. |
| Mini | Keep the channel selector, transport, window and fullscreen actions within reach. Dismiss only when the host opts in. Very narrow docks can fill the browser first. |
| Receiver | Offer AirPlay or Cast on eligible public sources when the browser exposes the facility. Keep a single media owner. |

### Site integration

```svelte
<div class="watch">
  <OcmePlayer managed mode="cinema" {manifest} {channels} skin="channel-brand" />
</div>

<style>
  .watch {
    --ocme-accent: #ff855d;
    --ocme-radius: 12px;
    --ocme-control-radius: 8px;
    --ocme-mini-width: 340px;
  }
</style>
```

Pass a vetted skin object or a built-in ID. Omit the skin to inherit the switchboard default. The host owns its masthead, art, typography, share image, SEO and external schedule. Keep overlays out of that artwork and keep the playback controls in the SDK. Use OcmeMiniPlayer with a channel list, collapsed state and a restore path. A custom position can use the mini position, right, bottom and width variables. Do not place two audible players on the same page.

Use managed only on a host serving the same-origin public policy route. The Svelte adapter waits for the first bounded policy attempt before delivering a manifest or readiness callback. Each page shares a 30 second refresh. The first unsuccessful read permits the existing site rules. A later outage preserves the last accepted policy. Stops combine with local restrictions. The same public source reloads through the normal validation path when its last stop clears. An explicit pause or collapsed dock stays quiet. Restricted sources require a new authorization decision. Enforcement at the origin remains necessary for rights restrictions. The SDK does not import arbitrary site CSS, set a telemetry destination from a poll, or grant additional embed permissions.

### Google Cast and Apple TV

On anonymous viewing pages, use the Svelte helpers `isCastPage` and `guardCastNavigation` to scope the head tag `<meta name="ocme-cast-sender" content="on-request">` and leave the sender document when entering a private route. Allow the three sender paths on `https://www.gstatic.com` in the script policy. These are `/cv/js/sender/`, `/cast/sdk/libs/sender/` and `/eureka/clank/`. An eligible viewer opens Options and chooses Enable Google Cast. No vendor script loads on hover. Select the receiver control when available. A browser without the framework retains native playback. Keep signed URLs and private previews out of public manifests. Use `nativeOnly` for a persistent audio bar.

For the hardware check, unmute a playing public station, open the receiver picker, choose a dedicated Apple TV on Safari or a dedicated Cast receiver on Chrome, and verify picture and sound on the TV. Check live edge, captions, a cancelled prompt, a second player, return to the device and a VOD seek. Verify private content offers neither receiver. Record OS, browser, receiver model, site and result without account identifiers. Simulated receiver events alone cannot certify handoff.

### Release sequence

1. **Package identity.** Publish an immutable release only after verifying the same version, tarball checksums and generated static assets. Keep the 0.3 series in maintenance only. Disallow new direct HLS engines and duplicate video controls on public viewing routes. Leave existing artifacts available for rollback.
2. **Policy canary.** Verify production and development separation, cache aging, global stop before start, active stop, work and channel identity, retries and rollback. Confirm an outage neither clears an observed stop nor silently rewrites viewer preferences. Require per-site evidence before promising a fleet stop.
3. **Receiver and device gate.** Exercise Safari on iOS and macOS with Apple TV. Probe native HLS and progressive files, subtitles and return to device. For Google Cast, deliberately enable the sender library in the host consent and CSP configuration. Verify receiver access, CORS, live edge, cancellation, reconnection, two simultaneous players, protected sources, seeking and session stop. An installed tvOS app needs a separate project.
4. **Analytics canary.** Join session, surface, channel ID, content ID and player version at an approved collector. Dedupe retries. Keep audience time, QoE, ad events, account analytics and proof of airing distinct. Reconcile totals against existing counters before changing dashboard ownership. Keep export off without explicit site policy.
5. **Promote in waves.** First test one channel, a creator release, a show and the portal guide. Include one customized site per role next. Compare mobile, keyboard, captions, OG and icon previews and error rates before widening. Revert package pins, assets and the host changes together if needed.
6. **Retire bypasses.** Move the persistent creator queue after gapless/next-track, Media Session, entitlement and resume tests. Inventory external providers, ambient loops and internal editing tools separately. Remove superseded binaries and retired wrappers only when no deployment or rollback depends on them.

## Engineering references

- [WebKit on AirPlay source selection](https://webkit.org/blog/15036/how-to-use-media-source-extensions-with-airplay/) explains why a receiver needs a playable source URL.
- [Google Web Sender](https://developers.google.com/cast/docs/web_sender/integrate) and [receiver streaming support](https://developers.google.com/cast/docs/media/streaming_protocols) describe library initialization, media loads and supported delivery.
- [Accessible media players](https://www.w3.org/WAI/media/av/player/) and [button semantics](https://www.w3.org/WAI/ARIA/apg/patterns/button/) guide keyboard, focus and caption state. [WCAG target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) provides the minimum criterion. The primary control design target here is 44 CSS pixels.
- [TextTrackList change events](https://developer.mozilla.org/en-US/docs/Web/API/TextTrackList/change_event) let the captions button follow the browser track.
