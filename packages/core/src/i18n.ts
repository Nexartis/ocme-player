// SPDX-License-Identifier: MIT

export type OcmeLocale = 'en' | 'es';

export interface OcmeI18nLabels {
  play: string;
  pause: string;
  mute: string;
  unmute: string;
  tapToUnmute: string;
  live: string;
  goLive: string;
  vod: string;
  guide: string;
  provenance: string;
  stats: string;
  pip: string;
  airplay: string;
  cast: string;
  playingOnAirplay: string;
  playingOnCast: string;
  switchDevice: string;
  expandMini: string;
  dismissMini: string;
  seekBack10: string;
  seekFwd10: string;
  fullscreen: string;
  exitFullscreen: string;
  fit: string;
  fill: string;
  captions: string;
  commandPalette: string;
  upNext: string;
  tuneNow: string;
  returnToPlaying: string;
  peekingNotice: string;
  splitSheet: string;
  c2paVerified: string;
  registryAttested: string;
  selfAsserted: string;
  c2paFailed: string;
  offlineMessage: string;
  comingSoonMessage: string;
  preparingMessage: string;
  retry: string;
  shortcutsToggle: string;
}

export const OCME_I18N: Record<OcmeLocale, OcmeI18nLabels> = {
  en: {
    play: 'Play',
    pause: 'Pause',
    mute: 'Mute',
    unmute: 'Unmute',
    tapToUnmute: 'Tap to Unmute',
    live: 'LIVE',
    goLive: 'Go Live',
    vod: 'VOD',
    guide: 'Guide',
    provenance: 'Provenance',
    stats: 'Stats',
    pip: 'Picture-in-Picture',
    airplay: 'AirPlay',
    cast: 'Cast to TV',
    playingOnAirplay: 'Playing via AirPlay',
    playingOnCast: 'Playing on TV',
    switchDevice: 'Switch Device',
    expandMini: 'Expand player',
    dismissMini: 'Dismiss mini player',
    seekBack10: '-10s',
    seekFwd10: '+10s',
    fullscreen: 'Fullscreen',
    exitFullscreen: 'Exit Fullscreen',
    fit: 'Fit',
    fill: 'Fill',
    captions: 'Captions',
    commandPalette: 'Commands',
    upNext: 'Up Next',
    tuneNow: 'Tune Now',
    returnToPlaying: 'Return to Playing',
    peekingNotice: 'Previewing channel guide — live playback uninterrupted',
    splitSheet: '10,000-bps Split Sheet',
    c2paVerified: 'C2PA Verified',
    registryAttested: 'OCME Registry Attested',
    selfAsserted: 'Provenance Claim (Unverified)',
    c2paFailed: 'Provenance Verification Failed',
    offlineMessage: 'Channel is currently off-air',
    comingSoonMessage: 'Channel launching soon on the OCME network',
    preparingMessage: 'Stream is preparing — checking readiness',
    retry: 'Retry',
    shortcutsToggle: 'Keyboard shortcuts'
  },
  es: {
    play: 'Reproducir',
    pause: 'Pausar',
    mute: 'Silenciar',
    unmute: 'Activar sonido',
    tapToUnmute: 'Toca para activar sonido',
    live: 'EN VIVO',
    goLive: 'Ir al vivo',
    vod: 'VOD',
    guide: 'Guía',
    provenance: 'Procedencia',
    stats: 'Estadísticas',
    pip: 'Imagen en imagen',
    airplay: 'AirPlay',
    cast: 'Transmitir a TV',
    playingOnAirplay: 'Reproduciendo por AirPlay',
    playingOnCast: 'Reproduciendo en TV',
    switchDevice: 'Cambiar dispositivo',
    expandMini: 'Expandir reproductor',
    dismissMini: 'Cerrar minirreproductor',
    seekBack10: '-10s',
    seekFwd10: '+10s',
    fullscreen: 'Pantalla completa',
    exitFullscreen: 'Salir de pantalla completa',
    fit: 'Ajustar',
    fill: 'Llenar',
    captions: 'Subtítulos',
    commandPalette: 'Comandos',
    upNext: 'A continuación',
    tuneNow: 'Sintonizar ahora',
    returnToPlaying: 'Volver a la reproducción',
    peekingNotice: 'Explorando guía — reproducción en vivo sin interrupciones',
    splitSheet: 'Reparto de 10,000 bps',
    c2paVerified: 'C2PA Verificado',
    registryAttested: 'Atestado por OCME Registry',
    selfAsserted: 'Declaración sin verificar',
    c2paFailed: 'Fallo de verificación de procedencia',
    offlineMessage: 'El canal está fuera del aire',
    comingSoonMessage: 'Canal disponible próximamente en la red OCME',
    preparingMessage: 'Preparando transmisión',
    retry: 'Reintentar',
    shortcutsToggle: 'Atajos de teclado'
  }
};
