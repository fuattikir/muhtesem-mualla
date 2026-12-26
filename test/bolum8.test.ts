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
    it('çatıdakini geriye süpürüp aralığa düşürür, öldürmez', () => { const d = baslat(2, BOSYOL); const v = VAGONLAR[2]; koy(d, v.x + 200); engel(d, 'kapi', v.x + 500); const o = kos(d, 4); expect(o).toContain('ezildi'); expect(o).not.toContain('dustu'); expect(d.m.y).toBe(TREN.taban); expect(d.m.x).toBeLessThan(v.x); });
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
  it('ray bitince zıplayan bölümü bitirir; zıplamayan da takılmaz', () => { for (const zipla of [true, false]) { const d = baslat(9, BOSYOL); koy(d, BOLUM8.tren!.son + 5); expect(kos(d, 0.8)).toContain('rayBitti'); const o = kos(d, zipla ? 0.4 : 3, { zipla }); expect(o).toContain('bitti'); } });
  for (const [ad, b, enUzun, enCok] of [['orta oyuncu', { tepki: [0.14, 0.42], sapma: 22, erken: 0.06, harfler: true }, 110, 0.6], ['acemi', { tepki: [0.22, 0.7], sapma: 40, erken: 0.2, harfler: true }, 160, 2]] as [string, Beceri, number, number][]) it(`${ad} takılmadan bitirir`, () => {
    let uzun = 0, kayip = 0; const N = 16; for (let s = 1; s <= N; s++) { const d = baslat(), bot = trenle(d, b, rasgele(s * 7919)); while (d.durum !== 'bitti' && d.t < 300) { const a = bot.next(); d.adim(a.done ? BOS : a.value!); kayip += d.al().filter((o) => o === 'dustu' || o === 'yakalandi').length; } expect(d.durum, `tohum ${s} vagon ${d.tren!.vagonda(d.m.x)}`).toBe('bitti'); uzun = Math.max(uzun, d.t); }
    console.log(ad, '8. bölüm: kayıp', (kayip / N).toFixed(1), 'en uzun', uzun.toFixed(0)); expect(uzun).toBeLessThan(enUzun); expect(kayip / N).toBeLessThan(enCok);
  });
});
