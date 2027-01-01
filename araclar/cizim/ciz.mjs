// Bütün resimleri üretir: node araclar/cizim/ciz.mjs
// Çizimler Chrome'da resme çevrilir, boşlukları kırpılır ve public/resim içine WebP olarak yazılır.
import fs from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const burasi = path.dirname(fileURLToPath(import.meta.url)), hedef = path.resolve(burasi, '../../public/resim');
fs.mkdirSync(hedef, { recursive: true });
const tarayici = await chromium.launch({ channel: 'chrome' });
const sayfa = await tarayici.newPage();
sayfa.on('pageerror', (e) => console.error('SAYFA HATASI', e.message));
await sayfa.setContent('<!DOCTYPE html><body></body>');
// Mualla'nın çizimi oyunun kendi kodundan gelir (src/cizim); tek kaynak, iki yerde kullanılır.
const canli = ['firca', 'mualla', 'pozlar'].map((f) => stripTypeScriptTypes(fs.readFileSync(path.join(burasi, `../../src/cizim/${f}.ts`), 'utf8')).replace(/^import .*$/gm, '').replace(/^export /gm, '')).join('\n');
const oku = (f) => fs.readFileSync(path.join(burasi, f), 'utf8');
const kod = [oku('kit.js'), `const CANLI=(()=>{${canli.replace('const RENK =', 'const C =').replace(/\bRENK\b/g, 'C')}\nreturn {muallaCiz,basCiz,DUR,CIK,YUZ,SALLAN,KOS,REVERANS,REV,REV_SAPKA,elYeri,sapkaYeri,KARE};})();`, oku('svg.js'), oku('dekor.js'), oku('sus.js'), oku('mendil.js'), oku('cati.js'), oku('kule.js'), oku('bardak.js'), oku('halka.js'), oku('ayna.js'), oku('tren.js'), oku('marangoz.js'), oku('vapur.js'), oku('kilic.js'), oku('dip.js'), `const JOSEFIN13='${fs.readFileSync(path.join(burasi, '../../node_modules/@fontsource/josefin-sans/files/josefin-sans-latin-700-normal.woff2')).toString('base64')}';`, oku('cikis.js'), oku('final.js'), oku('sifir.js'), oku('radyo.js')].join('\n');
await sayfa.addScriptTag({ content: `${kod}\nwindow.CIZIM={simge,DEKOR:{...DEKOR,...SUS,...MENDIL,...CATI,...TREN_DEKOR,...KUTU9_DEKOR},BUYUK:{...BUYUK,...SUS_BUYUK,...MENDIL_BUYUK,...CATI_BUYUK,...KULE_BUYUK,...BARDAK_BUYUK,...HALKA_BUYUK,...AYNA7_BUYUK,...TREN_BUYUK,...KUTU9_BUYUK,...VAPUR_BUYUK,...KILIC11_BUYUK,...DIP12_BUYUK,...CIKIS13_BUYUK,...SIFIR_BUYUK,...RADYO_BUYUK},VAPUR,KILIC:KILIC11,DIP:DIP12,CIKIS:CIKIS13,SIFIR,KULE,BARDAK,HALKA,AYNA7,TREN,KUTU9,TANIM:TANIM.replace('</defs>',TANIM12+TANIM2+TANIM3+TANIM4+TANIM5+TANIM6+TANIM7+'<linearGradient id="afis6I" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0B1033" stop-opacity=".8"/><stop offset=".4" stop-color="#0B1033" stop-opacity=".1"/><stop offset="1" stop-color="#0B1033" stop-opacity=".5"/></linearGradient><linearGradient id="afis5I" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0B2230" stop-opacity=".72"/><stop offset=".5" stop-color="#0B2230" stop-opacity=".12"/><stop offset="1" stop-color="#0B2230" stop-opacity=".5"/></linearGradient>'+'</defs>')};` });

// YALNIZ=cikis:13 yalnız o atlası ve adı bununla biten büyük resimleri üretir; ötekilere dokunmaz.
const [yalniz, sonek] = (process.env.YALNIZ ?? '').split(':');
const sonuc = await sayfa.evaluate(async ([yalniz, sonek]) => {
  if (yalniz) { const Z = window.CIZIM; for (const ad of ['DEKOR', 'KULE', 'BARDAK', 'HALKA', 'AYNA7', 'TREN', 'KUTU9', 'VAPUR', 'KILIC', 'DIP', 'CIKIS', 'SIFIR']) if (ad.toLowerCase() !== yalniz) { Z[ad] = ad === 'BARDAK' ? { kup1: Z[ad].kup1 } : ad === 'KUTU9' ? { ucurum9: Z[ad].ucurum9 } : {}; } Z.BUYUK = Object.fromEntries(Object.entries(Z.BUYUK).filter(([ad]) => sonek && ad.endsWith(sonek))); }
  const { simge, DEKOR, KULE, BARDAK, HALKA, AYNA7, TREN, KUTU9, VAPUR, KILIC, DIP, CIKIS, SIFIR, BUYUK, TANIM } = window.CIZIM, PX = 3;
  const resim = (en, boy, s, px) => new Promise((tamam, hata) => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${en * px}" height="${boy * px}" viewBox="0 0 ${en} ${boy}">${TANIM}${s}</svg>`;
    const i = new Image(); i.onload = () => { const c = new OffscreenCanvas(Math.round(en * px), Math.round(boy * px)); c.getContext('2d', { willReadFrequently: true }).drawImage(i, 0, 0); URL.revokeObjectURL(i.src); tamam(c); };
    i.onerror = () => hata(new Error('çizilemedi')); i.src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  });
  const b64 = async (c, q) => { const b = new Uint8Array(await (await c.convertToBlob({ type: 'image/webp', quality: q })).arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768)); return btoa(s); };
  const kirp = (c) => { const w = c.width, h = c.height, d = c.getContext('2d').getImageData(0, 0, w, h).data; let a = w, b = h, e = -1, f = -1; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 3) { if (x < a) a = x; if (x > e) e = x; if (y < b) b = y; if (y > f) f = y; } return { x: a, y: b, w: e - a + 1, h: f - b + 1 }; };
  /** Parçaları ufuk çizgisinin en alçak yerine oturtur: raflara dizmekten daha az boşluk bırakır. */
  const ufkaDiz = (parcalar, en) => {
    let ufuk = [{ x: 0, y: 2, w: en }];
    for (const p of parcalar) {
      const w = p.k.w + 4, h = p.k.h + 4; let iyi;
      ufuk.forEach((_, i) => { const x = ufuk[i].x; if (x + w > en) return; let y = 0, kalan = w; for (let j = i; kalan > 0; j++) { y = Math.max(y, ufuk[j].y); kalan -= ufuk[j].w; } if (!iyi || y < iyi.y) iyi = { x, y }; });
      p.x = iyi.x + 2; p.y = iyi.y; const son = [], bas = iyi.x, bit = iyi.x + w; let kondu = false;
      for (const u of ufuk) { const s = u.x + u.w; if (s <= bas || u.x >= bit) { if (u.x >= bit && !kondu) { son.push({ x: bas, y: iyi.y + h, w }); kondu = true; } son.push(u); continue; } if (u.x < bas) son.push({ x: u.x, y: u.y, w: bas - u.x }); if (!kondu) { son.push({ x: bas, y: iyi.y + h, w }); kondu = true; } if (s > bit) son.push({ x: bit, y: u.y, w: s - bit }); }
      if (!kondu) son.push({ x: bas, y: iyi.y + h, w }); ufuk = son.sort((a, b) => a.x - b.x);
    }
    return Math.max(...ufuk.map((u) => u.y)) + 2;
  };
  const atlas = async (isler, en, q, siki) => {
    const parcalar = await Promise.all(isler.map(async ([ad, w, h, s, kirpma]) => { const c = await resim(w, h, s, PX); return { ad, c, k: kirpma ? kirp(c) : { x: 0, y: 0, w: c.width, h: c.height } }; }));
    parcalar.sort((a, b) => b.k.h - a.k.h || (siki ? b.k.w - a.k.w : 0)); if (siki) parcalar.sort((a, b) => Math.max(b.k.w, b.k.h) - Math.max(a.k.w, a.k.h)); let x = 2, y = 2, sira = 0; const sik = siki ? ufkaDiz(parcalar, en) : 0;
    if (!siki) for (const p of parcalar) { if (x + p.k.w + 2 > en) { x = 2; y += sira + 4; sira = 0; } p.x = x; p.y = y; x += p.k.w + 4; sira = Math.max(sira, p.k.h); }
    const boy = siki ? sik : y + sira + 2, tuval = new OffscreenCanvas(en, boy), g = tuval.getContext('2d'), frames = {};
    for (const p of parcalar) { g.drawImage(p.c, p.k.x, p.k.y, p.k.w, p.k.h, p.x, p.y, p.k.w, p.k.h); frames[p.ad] = { frame: { x: p.x, y: p.y, w: p.k.w, h: p.k.h }, rotated: false, trimmed: true, spriteSourceSize: { x: p.k.x, y: p.k.y, w: p.k.w, h: p.k.h }, sourceSize: { w: p.c.width, h: p.c.height } }; }
    return { json: { frames, meta: { app: 'ciz.mjs', size: { w: en, h: boy }, scale: PX } }, webp: await b64(tuval, q), en, boy };
  };
  // Kumpanya her bölümde gezer: kareleri ayrı durur ki onlar için iskambil ve bardak atlasları yüklenmesin.
  const EKIP = Object.fromEntries([...Object.entries(KULE).filter(([ad]) => /^(hanim_|isk_sirt$)/.test(ad)), ['kup1', BARDAK.kup1]]); VAPUR.ucurum9 = KUTU9.ucurum9;
  const [ekip, dekor, kule, bardak, halka, ayna, tren, kutu, vapur, kilic, dip, cikis, sifir, ...buyukler] = await Promise.all([atlas(Object.entries(EKIP).map(([ad, [w, h, s]]) => [ad, w, h, s, true]), 2048, 0.94), atlas(Object.entries(DEKOR).map(([ad, [w, h, s]]) => [ad, w, h, s, !/^(zemin|isik|kat_|sacak|iris)/.test(ad)]), 4096, 0.94), atlas(Object.entries(KULE).map(([ad, [w, h, s]]) => [ad, w, h, s, !/^(kuleKat|kuleYan|masaZemin)/.test(ad)]), 2800, 0.94), atlas(Object.entries(BARDAK).map(([ad, [w, h, s]]) => [ad, w, h, s, !/^(zemin5|kat5)/.test(ad)]), 2800, 0.94), atlas(Object.entries(HALKA).map(([ad, [w, h, s]]) => [ad, w, h, s, !/^(kursu$|govde6|ag6)/.test(ad)]), 2800, 0.94), atlas(Object.entries(AYNA7).map(([ad, [w, h, s]]) => [ad, w, h, s, !/^(kemer|sutun[AB]|etek|parke|alt7|cam7|ayna7)/.test(ad)]), 3000, 0.94), atlas(Object.entries(TREN).map(([ad, [w, h, s]]) => [ad, w, h, s, true]), 4096, 0.94), atlas(Object.entries(KUTU9).map(([ad, [w, h, s]]) => [ad, w, h, s, ad !== 'kiris9']), 3000, 0.94), atlas(Object.entries(VAPUR).map(([ad, [w, h, s]]) => [ad, w, h, s, !/^(kupeste10|yarik10)$/.test(ad)]), 3600, 0.94),
    atlas(Object.entries(KILIC).map(([ad, [w, h, s]]) => [ad, w, h, s, true]), 3600, 0.94), atlas(Object.entries(DIP).map(([ad, [w, h, s]]) => [ad, w, h, s, true]), 4000, 0.94), atlas(Object.entries(CIKIS).map(([ad, [w, h, s]]) => [ad, w, h, s, !/^ada/.test(ad)]), 3768, 0.94, true), atlas(Object.entries(SIFIR).map(([ad, [w, h, s]]) => [ad, w, h, s, !/^(serit0|kose0)/.test(ad)]), 2048, 0.94, true),
    ...Object.entries(BUYUK).map(async ([ad, [w, h, s, px, q = 0.94]]) => ({ ad, webp: await b64(await resim(w, h, s, px), q) }))]);
  const ic = await resim(180, 180, simge(), 3), sb = new Uint8Array(await (await ic.convertToBlob({ type: 'image/png' })).arrayBuffer());
  return { simge: btoa(Array.from(sb, (v) => String.fromCharCode(v)).join('')), ekip, dekor, kule, bardak, halka, ayna, tren, kutu, vapur, kilic, dip, cikis, sifir, buyukler };
}, [yalniz, sonek]);
await tarayici.close();

const yazB = (ad, b) => { const v = Buffer.from(b, 'base64'); fs.writeFileSync(path.join(hedef, ad), v); return v.length; };
if (!yalniz) fs.writeFileSync(path.resolve(hedef, '../simge.png'), Buffer.from(sonuc.simge, 'base64'));
let toplam = 0;
for (const ad of ['ekip', 'dekor', 'kule', 'bardak', 'halka', 'ayna', 'tren', 'kutu', 'vapur', 'kilic', 'dip', 'cikis', 'sifir'].filter((ad) => !yalniz || ad === yalniz)) { const a = sonuc[ad]; const n = yazB(`${ad}.webp`, a.webp); toplam += n; fs.writeFileSync(path.join(hedef, `${ad}.json`), JSON.stringify(a.json)); console.log(ad, `${a.en}x${a.boy}`, Object.keys(a.json.frames).length, 'parça', (n / 1024).toFixed(0), 'KB'); }
for (const b of sonuc.buyukler) { const n = yazB(`${b.ad}.webp`, b.webp); toplam += n; console.log(b.ad, (n / 1024).toFixed(0), 'KB'); }
console.log('toplam', (toplam / 1048576).toFixed(2), 'MB');
