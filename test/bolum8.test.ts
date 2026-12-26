import { describe, expect, it } from 'vitest';
import { BOLUM8, VAGONLAR } from '../src/oyun/bolum8';
import { oyna, trenle, type Beceri } from '../src/oyun/bot';
import { BOS, Dunya, type Girdi, type Olay } from '../src/oyun/dunya';
import { TREN } from '../src/oyun/olcu';

const rasgele = (s: number) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const baslat = (bayrak = 0, tren: object = {}) => new Dunya({ ...BOLUM8, tren: { ...BOLUM8.tren!, ...tren } }, { bayrak, harfler: [] });
const kos = (d: Dunya, sn: number, g: Partial<Girdi> | ((d: Dunya) => Partial<Girdi>) = {}) => { const o: Olay[] = []; for (let i = 0; i < sn * 120; i++) { d.adim({ ...BOS, ...(typeof g === 'function' ? g(d) : g) }); o.push(...d.al()); } return o; };
const BOSYOL = { olaylar: [], gelisler: [] }, koy = (d: Dunya, x: number, y: number = TREN.cati) => Object.assign(d.m, { x, y, vx: 0, vy: 0, yerde: true });
const engel = (d: Dunya, tur: 'kapi' | 'bariyer' | 'makas', x: number) => { const k = { tur, x, no: 0, oldu: false, tokat: 0 }; d.tren!.engeller.push(k); return k; };

describe('8. bölüm', () => {
  it('otomatik oyuncu yakalanmadan, altı harfle bitirir', () => {
    const d = new Dunya(BOLUM8), bot = oyna(d, 8), iz: string[] = []; let bos = 0, n = 0;
    while (d.durum !== 'bitti' && d.t < 140) { const a = bot.next(), g = a.done ? BOS : a.value!; d.adim(g); n++; if (!g.sol && !g.sag && !g.zipla && !g.sapka) bos++; const o = d.al(); if (o.length) iz.push(`${d.t.toFixed(1)} ${o.join('+')} @${d.m.x.toFixed(0)},${d.m.y.toFixed(0)}`); if (d.yakalanma) throw new Error(iz.slice(-12).join('\n')); }
    expect(d.durum, iz.slice(-10).join('\n')).toBe('bitti'); expect(d.harfler, iz.join('\n')).toEqual([true, true, true, true, true, true]); expect(d.bayrak).toBe(BOLUM8.bayraklar.length - 1); expect(bos / n).toBeLessThan(0.12);
  });
  it('tramvay Mualla yürüyünce ya da biraz bekleyince kalkar', () => { const d = baslat(0, BOSYOL); expect(d.tren!.v).toBe(0); expect(kos(d, 2.5)).toContain('kalkti'); kos(d, 2); expect(d.tren!.v).toBeCloseTo(BOLUM8.tren!.hizlar[0][1], 0); });
  describe('alçak kapı', () => {
    it('çatıdakini yassıltır, geçince kalkar; yerinden oynatmaz, öldürmez', () => { for (const n of [0, 5, 7, 11, 12, 13, 20, 22]) for (const ic of [30, 200, 400]) { const d = baslat(2, BOSYOL), v = VAGONLAR[n]; koy(d, v.x + ic); d.tren!.evre = 'gider'; engel(d, 'kapi', v.x + ic + 300); const o = kos(d, 4); expect(o, `vagon ${n}`).toContain('ezildi'); expect(o).not.toContain('dustu'); expect(d.m.x).toBeCloseTo(v.x + ic, 0); expect(d.m.y).toBe(TREN.cati); expect(kos(d, 0.5, { sag: true })).not.toContain('ezildi'); expect(d.m.vx).toBeGreaterThan(100); } });
    it('aralığın üstünde yakalanan boşluğa itilmez, en yakın çatıya alınır', () => { const n = 11, d = baslat(2, BOSYOL), v = VAGONLAR[n]; expect(v.ara).toBe('bos'); d.tren!.evre = 'gider'; Object.assign(d.m, { x: v.x + v.en + 40, y: 400, vx: 0, vy: 0, yerde: false }); engel(d, 'kapi', d.m.x + 80); const o = kos(d, 3); expect(o).toContain('ezildi'); expect(o).not.toContain('dustu'); });
    it('yassılmışken Eldiven yakalamaz; ev onu da geriye atar', () => { const d = baslat(6, { olaylar: [], gelisler: [VAGONLAR[15].x + 60] }); koy(d, VAGONLAR[15].x + 300); kos(d, 1.3); koy(d, VAGONLAR[15].x + 380); d.e.x = VAGONLAR[15].x + 200; engel(d, 'kapi', d.m.x + 95); const o = kos(d, 1.1); expect(o).toContain('ezildi'); expect(o).toContain('tokat'); expect(o).not.toContain('yakalandi'); });
    it('buluştuğu vagonun iki yanı da sığınaktır: ileri koşan da geri yürüyen de kurtulur', () => { for (const o of BOLUM8.tren!.olaylar.filter((q) => q.tur === 'kapi')) { const kos_ = o.x + 210 * (o.uzak / 455), n = VAGONLAR.findIndex((v) => v.x + v.en > kos_ - 160) ; expect([VAGONLAR[n - 1].ara, VAGONLAR[n].ara], `vagon ${n}`).toEqual(['sahanlik', 'sahanlik']); } });
    it('hiçbiri salonun ya da tentenin üstünde buluşmaz', () => { for (const o of BOLUM8.tren!.olaylar.filter((q) => q.tur === 'kapi')) { const n = VAGONLAR.findIndex((v) => o.x + 480 < v.x) - 1; for (const k of [n, n + 1]) expect(['salon', 'tente'], `vagon ${k}`).not.toContain(VAGONLAR[k].tur); } });
    it('aralıkta duranın üstünden geçer; orada zıplayan altına başını vurur', () => { const d = baslat(2, BOSYOL), x = VAGONLAR[2].x + VAGONLAR[2].en + 48; koy(d, x, TREN.taban); engel(d, 'kapi', x + 300); let ust = 999; for (let i = 0; i < 360; i++) { d.adim({ ...BOS, zipla: i % 40 < 20 && Math.abs(d.tren!.engeller[0].x - d.m.x) < 40 }); ust = Math.min(ust, d.m.y); } expect(d.al()).not.toContain('ezildi'); expect(ust).toBeGreaterThanOrEqual(TREN.kapiAlt + 60 - 1); expect(d.m.x).toBeCloseTo(x, 0); });
  });
  describe('bariyer', () => {
    it('üstünden atlanır; atlamayana çarpar, sersemletir', () => {
      const v = VAGONLAR[2], a = baslat(2, BOSYOL); koy(a, v.x + 150); engel(a, 'bariyer', v.x + 420); const o = kos(a, 2); expect(o).toContain('bariyereCarpti');
      const b = baslat(2, BOSYOL); koy(b, v.x + 150); const k = engel(b, 'bariyer', v.x + 420); const p = kos(b, 2, (d) => ({ zipla: k.x - d.m.x < 58 && k.x > d.m.x - 60 })); expect(p).not.toContain('bariyereCarpti');
    });
    it('aralıktakine değmez', () => { const d = baslat(2, BOSYOL), x = VAGONLAR[2].x + VAGONLAR[2].en + 48; koy(d, x, TREN.taban); engel(d, 'bariyer', x + 300); expect(kos(d, 3)).not.toContain('bariyereCarpti'); });
  });
  describe('makas', () => {
    it('şapka kola değince döner', () => { const d = baslat(2, BOSYOL), x = VAGONLAR[2].x + 100; koy(d, x); engel(d, 'makas', x + 330); expect(kos(d, 1.2, (q) => ({ sapka: q.tren!.engeller[0].x - q.m.x < 240 }))).toContain('makasDondu'); expect(d.s.durum).toBe('basta'); });
    it('kaçırılırsa tramvay fren yapar, geri alır ve yeniden denetir', () => { const d = baslat(2, BOSYOL), x = VAGONLAR[2].x + 200; koy(d, x); const k = engel(d, 'makas', x + 200); expect(kos(d, 5)).toContain('frenledi'); let v = 0; for (let i = 0; i < 480; i++) { d.adim(BOS); v = Math.min(v, d.tren!.v); } expect(v).toBeLessThan(-100); const o = kos(d, 12, (q) => ({ sapka: q.tren!.v > 100 && k.x - q.m.x < 260 && k.x - q.m.x > 200 })); expect(o).toContain('makasDondu'); expect(d.yakalanma).toBe(0); });
  });
  it('uzun aralık zıplayarak geçilmez; şapka karşıya konur, içinden çıkılır', () => {
    const n = VAGONLAR.findIndex((v) => v.ara === 'uzun'), son = VAGONLAR[n].x + VAGONLAR[n].en, a = baslat(2, BOSYOL); koy(a, son - 160); const o = kos(a, 3, (q) => ({ sag: true, zipla: q.m.x > son - 16 })); expect(o).toContain('dustu');
    const b = baslat(2, BOSYOL); koy(b, son - 40); kos(b, 1 / 120, { sapka: true }); expect(kos(b, 1.2)).toContain('sapkaKondu'); expect(b.s.x).toBeGreaterThan(son + TREN.uzun); kos(b, 1 / 120, { sapka: true }); kos(b, 1); expect(b.m.x).toBeGreaterThan(son + TREN.uzun); expect(b.durum).toBe('oyun');
  });
  it('kovalayan Eldiven bariyeri kırar', () => { const d = baslat(6, { olaylar: [], gelisler: [VAGONLAR[15].x + 60] }); koy(d, VAGONLAR[15].x + 200); kos(d, 1); koy(d, VAGONLAR[15].x + 400); d.e.x = VAGONLAR[15].x + 120; engel(d, 'bariyer', d.e.x + 60); expect(kos(d, 0.6)).toContain('kirildi'); });
  describe('Eldiven ve kanca', () => {
    const vagonda = () => { const n = BOLUM8.tren!.kancalar[0], d = baslat(6, { olaylar: [], gelisler: [VAGONLAR[n - 1].x + 150] }); koy(d, VAGONLAR[n - 1].x + 380); kos(d, 1.2); koy(d, VAGONLAR[n].x + 40); d.e.x = VAGONLAR[n].x - 160; return { d, n }; };
    it('kancanın vagonunda şapka hep arkaya gider; Eldiven üstüne atılır, kanca çözülünce geride kalır', () => { const { d, n } = vagonda(); expect(d.e.durum).toBe('kovala'); expect(d.tren!.arkaya).toBeGreaterThanOrEqual(0); kos(d, 1 / 120, { sapka: true, sag: true }); expect(d.s.vx).toBeLessThan(0); const o = kos(d, 1.5, (q) => ({ sag: q.t % 1 >= 0 && (q.s.durum === 'yerde' || q.e.durum === 'oyalanir' || q.tren!.goturdu) })); o.push(...kos(d, 2, { sag: true })); expect(o).toContain('kancaAldi'); expect(d.tren!.kopuk).toBe(n); const x = d.e.x; koy(d, VAGONLAR[n].x + 380); kos(d, 2.5); expect(d.e.x).toBeLessThan(x - 150); kos(d, 4); expect(d.e.durum).toBe('yok'); expect(d.s.durum).toBe('basta'); });
    it('şapka atılmadan basılan kanca vagonu ayırır ama Eldiven gelmeyi sürdürür', () => { const { d } = vagonda(); d.e.x -= 60; expect(kos(d, 1.6, { sag: true })).toContain('kancaCozuldu'); expect(d.tren!.goturdu).toBe(false); expect(['kovala', 'oyalanir']).toContain(d.e.durum); });
    it('kopan vagonda kalan düşer; lambadan başlayınca vagonlar yerine gelir', () => { const { d, n } = vagonda(); d.e.durum = 'yok'; Object.assign(d.tren!, { goturdu: false, tur: 99 }); koy(d, d.tren!.kanca(n)); kos(d, 0.05); koy(d, VAGONLAR[n - 1].x + 200); expect(kos(d, 6)).toContain('dustu'); kos(d, 1); expect(d.durum).toBe('oyun'); expect(d.tren!.vagonX(n - 1)).toBe(VAGONLAR[n - 1].x); expect(d.yerler.filter((y) => y.vagon === n - 1)[0].x).toBe(VAGONLAR[n - 1].x); });
  });
  it('ray bitince gerilim için süre kalır; zıplayan bitirir, zıplamayan da takılmaz, Eldiven yakalamaz', () => { for (const zipla of [true, false]) { const d = baslat(BOLUM8.bayraklar.length - 1); koy(d, BOLUM8.tren!.son + 5); const o = kos(d, TREN.sonErken - 0.1); expect(o).toContain('rayBitti'); expect(o).not.toContain('bitti'); const q = kos(d, zipla ? 0.5 : 3, (w) => ({ zipla: zipla && w.t % 0.2 < 0.1 })); expect(q).toContain('bitti'); expect(q).not.toContain('yakalandi'); } });
  for (const [ad, b, enUzun, enCok] of [['orta oyuncu', { tepki: [0.14, 0.42], sapma: 22, erken: 0.06, harfler: true }, 110, 0.6], ['acemi', { tepki: [0.22, 0.7], sapma: 40, erken: 0.2, harfler: true }, 160, 2]] as [string, Beceri, number, number][]) it(`${ad} takılmadan bitirir`, () => {
    let uzun = 0, kayip = 0; const N = 16; for (let s = 1; s <= N; s++) { const d = baslat(), bot = trenle(d, b, rasgele(s * 7919)); while (d.durum !== 'bitti' && d.t < 300) { const a = bot.next(); d.adim(a.done ? BOS : a.value!); kayip += d.al().filter((o) => o === 'dustu' || o === 'yakalandi').length; } expect(d.durum, `tohum ${s} vagon ${d.tren!.vagonda(d.m.x)}`).toBe('bitti'); uzun = Math.max(uzun, d.t); }
    console.log(ad, '8. bölüm: kayıp', (kayip / N).toFixed(1), 'en uzun', uzun.toFixed(0)); expect(uzun).toBeLessThan(enUzun); expect(kayip / N).toBeLessThan(enCok);
  });

  /** Kuralı bilmeyen insan: arada durup bakar, alçak evi görünce durur, geri yürür ya da zıplar; tentede zıplaya basılı tutar. */
  const saf = (huy: 'durur' | 'geri' | 'zipla') => { let dur = 0, zip = 0; return (d: Dunya, r: () => number): Girdi => {
    const m = d.m, T = d.tren!, n = T.vagonda(m.x), son = T.vagonX(n) + VAGONLAR[n].en, g: Girdi = { ...BOS, sag: true }; dur -= 1 / 120; zip -= 1 / 120; if (r() < 0.0012) dur = 0.4 + r() * 1.4;
    const k = T.engeller.filter((q) => q.x > m.x - 60 && q.x - m.x < 330 && !q.oldu).sort((a, b) => a.x - b.x)[0];
    if (k?.tur === 'kapi' && m.y < 500) return huy === 'durur' ? BOS : huy === 'geri' ? { ...BOS, sol: true } : { ...g, zipla: Math.floor(d.t * 3) % 2 === 0 };
    if (k?.tur === 'bariyer' && k.x - m.x < 120 + r() * 60 && m.yerde) zip = 0.3; if (k?.tur === 'makas' && k.x - m.x < 300 && d.s.durum === 'basta' && r() < 0.05) return { ...g, sapka: true }; if (T.arkaya >= 0 && r() < 0.03) return { ...g, sapka: true };
    if (VAGONLAR[n].ara === 'uzun' && m.yerde && son - m.x < 40) return { ...BOS, sapka: (d.s.durum === 'basta' || d.s.durum === 'yerde') && r() < 0.03 };
    if (zip < -0.08 && m.yerde && ((son - m.x < 26 && m.y < 500) || ((m.y > 500 || (Math.abs(m.vx) < 5 && dur <= 0)) && r() < 0.06))) zip = 0.35; if (d.yol?.tur === 'yay') zip = 0.4; if (T.evre === 'bosluk' && T.t > 1.7) zip = 0.2;
    return { ...(dur > 0 ? BOS : g), zipla: zip > 0 }; }; };
  for (const huy of ['durur', 'geri', 'zipla'] as const) it(`kuralı bilmeyen oyuncu hiçbir lambada takılıp kalmaz (${huy})`, () => {
    for (let b = 0; b < BOLUM8.bayraklar.length; b++) { let olum = 0; const N = 5; for (let i = 1; i <= N; i++) { const d = baslat(b), r = rasgele(i * 7919 + b * 31), p = saf(huy); while (d.bayrak === b && d.durum !== 'bitti' && d.t < 70) { d.adim(p(d, r)); olum += d.al().filter((o) => o === 'dustu' || o === 'yakalandi').length; } expect(d.bayrak > b || d.durum === 'bitti', `lamba ${b}, tohum ${i}, vagon ${d.tren!.vagonda(d.m.x)}`).toBe(true); } expect(olum / N, `lamba ${b}`).toBeLessThan(3); }
  });
});
