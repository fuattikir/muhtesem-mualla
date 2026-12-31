import { butunAdresler } from './adres';

/** Oyunu cihazda saklayan sw.js'i kurar. Oyun açıldıktan sonra çağrılır, ilk yüklemeyi yavaşlatmaz. */
export async function saklayiciKur(sesler: Promise<unknown>) {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  try { await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }); } catch { return; /* saklanamazsa oyun eskisi gibi internetten açılır */ }
  const ilk = !navigator.serviceWorker.controller; await haberVer(); if (ilk) { await sesler; await haberVer(); } // ilk açılışta sesler saklayıcıdan önce inmeye başlamıştır
}

/** Şimdiye kadar inenleri bildirir: saklayıcı kurulmadan önce inmiş olanlar da saklansın. */
async function haberVer() {
  const betik = document.querySelector<HTMLScriptElement>('script[type=module][src*="assets/"]')?.src.split('/').pop(); if (!betik) return;
  (await navigator.serviceWorker.ready).active?.postMessage({ tip: 'sakla', betik, kullanilan: performance.getEntriesByType('resource').map((k) => k.name), gecerli: butunAdresler() });
}
