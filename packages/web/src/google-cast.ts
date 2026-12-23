// SPDX-License-Identifier: MIT
import type { OcmePlayerState } from '@ocme/player-core';

const sender = 'https://www.gstatic.com/cv/js/sender/v1/cast_sender.js?loadCastFramework=1';

export function canEnableSender(s: OcmePlayerState) {
  const m = s.manifest;
  return s.config.features.cast && !s.config.killSwitch.global && !s.error &&
    m?.authStrategy === 'public' && (m.status === 'live' || m.status === 'vod') &&
    !!m.sources[0] && !/[?#]/.test(m.sources[0].url) && !s.airplayAvailable &&
    window.isSecureContext && /Chrome\//.test(navigator.userAgent) && window.top === window &&
    !!document.head.querySelector('meta[name="ocme-cast-sender"][content="on-request"]');
}

// A page may have several players. No third-party request until a viewer opts in.
export function enableSender(button: HTMLButtonElement, es: boolean) {
  const win = window as Window & { __onGCastApiAvailable?: (ok: boolean) => void; cast?: { framework?: unknown } };
  button.disabled = true;
  button.textContent = es ? 'Buscando dispositivos…' : 'Looking for TVs…';
  let script: HTMLScriptElement | undefined;
  const finish = () => {
    if (!win.cast?.framework) script?.remove();
    if (!button.isConnected) return;
    if (win.cast?.framework) {
      button.textContent = es ? 'Sin dispositivos Cast' : 'No Cast devices found';
    } else {
      button.disabled = false;
      button.textContent = es ? 'Reintentar Google Cast' : 'Retry Google Cast';
    }
  };
  const timer = setTimeout(finish, 8000);
  if (win.cast?.framework || document.querySelector('script[src*="/cast_sender.js"]')) return;
  win.__onGCastApiAvailable ??= () => {};
  document.documentElement.setAttribute('data-ocme-sender', '');
  script = document.createElement('script');
  script.src = sender;
  script.async = true;
  script.referrerPolicy = 'no-referrer';
  script.onerror = () => { clearTimeout(timer); finish(); };
  document.head.append(script);
}
