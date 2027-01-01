// Oyunu cihazda saklar: bir kez açılan sürüm internet olmadan da açılır, sonraki açılışlar inen dosyaları beklemez.
// Resim, ses ve kod dosyalarının adresi içeriğe bağlıdır: saklanmış olan hep doğrudur. Sayfanın kendisi önce internetten sorulur, yeni sürüm hemen gelir.
const DEPO = 'mualla-1', KOK = new URL('./', self.location).href, SAYFA = `${KOK}__sayfa`, BEKLEYEN = `${KOK}__bekleyen`, SABIR = 3000;
const KALICI = /^(assets\/[^?]+|(?:resim|ses)\/[^?]+\?[0-9a-f]{8})$/;
const kalici = (u) => u.startsWith(KOK) && KALICI.test(u.slice(KOK.length));

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const r = e.request; if (r.method !== 'GET' || !r.url.startsWith(KOK)) return;
  if (r.mode === 'navigate') { if (/^(index\.html)?([?#]|$)/.test(r.url.slice(KOK.length))) e.respondWith(sayfa(e)); } else if (kalici(r.url)) e.respondWith(dosya(e));
});

/** İnternet yoksa ya da çok yavaşsa saklanan sayfa açılır. Yeni gelen sayfa, oyun onunla eksiksiz açılana kadar kenarda bekler. */
async function sayfa(e) {
  const d = await caches.open(DEPO), eski = await d.match(SAYFA);
  const yeni = fetch(KOK, { cache: 'no-cache' }).then(async (y) => { if (!y.ok) throw new Error(String(y.status)); await d.put(BEKLEYEN, y.clone()).catch(() => {}); return y; });
  e.waitUntil(yeni.catch(() => {})); if (!eski) return yeni;
  return Promise.race([yeni, new Promise((r) => setTimeout(() => r(eski), SABIR))]).catch(() => eski);
}

async function dosya(e) {
  const { request: r } = e, d = await caches.open(DEPO), v = await d.match(r.url); if (v) return v;
  const y = await fetch(r); if (y.status === 200) e.waitUntil(koy(d, r.url, y.clone()).catch(() => {})); return y;
}

/** İçeriği adresindeki damgaya uymayan dosya saklanmaz: yayın sırasında eski sürümün istediği dosya yenisiyle değişmiş olabilir. */
async function koy(d, u, y) {
  const b = await y.arrayBuffer(), damga = new URL(u).search.slice(1);
  if (damga && [...new Uint8Array(await crypto.subtle.digest('SHA-1', b))].map((q) => q.toString(16).padStart(2, '0')).join('').slice(0, 8) !== damga) return false;
  await d.put(u, new Response(b, { headers: { 'content-type': y.headers.get('content-type') ?? 'application/octet-stream' } })); return true;
}
async function varOlsun(d, u) { if (await d.match(u)) return true; const y = await fetch(u); return y.status === 200 && koy(d, u, y); }

/** Oyun ana ekrana vardığında haber verir: betik, sayfanın kod dosyası; kullanilan, inmiş olanlar; gecerli, bu sürümün bütün resim ve sesleri. */
let sira = Promise.resolve();
self.addEventListener('message', (e) => { if (e.data?.tip === 'sakla') e.waitUntil(sira = sira.then(() => sakla(e.data)).catch(() => {})); });
async function sakla({ betik, kullanilan, gecerli }) {
  const d = await caches.open(DEPO); for (const u of kullanilan) if (kalici(u)) await varOlsun(d, u).catch(() => false); // ilk açılışta saklayıcı henüz yokken inenler
  const y = (await d.match(BEKLEYEN)) ?? (await d.match(SAYFA)) ?? (await fetch(KOK, { cache: 'no-cache' })), html = await y.text(); if (!html.includes(betik)) return;
  const tam = (yol, taban = KOK) => new URL(yol, taban).href, kod = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((m) => tam(m[1])).filter(kalici);
  for (const u of kod) if (!(await varOlsun(d, u))) return;
  await d.put(SAYFA, new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8' } })); await d.delete(BEKLEYEN);
  // Bu sürümde artık olmayan dosyalar silinir; yazı tipleri biçem dosyasından okunur.
  const kalsin = new Set([SAYFA, BEKLEYEN, ...kod, ...gecerli.map((g) => tam(g))]);
  for (const u of kod) if (u.endsWith('.css')) for (const m of (await (await d.match(u)).text()).matchAll(/url\(["']?([^"')]+)["']?\)/g)) kalsin.add(tam(m[1], u));
  for (const k of await d.keys()) if (!kalsin.has(k.url)) await d.delete(k);
}
