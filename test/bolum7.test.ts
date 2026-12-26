import { describe, expect, it } from 'vitest';
import { yansit } from '../src/oyun/ayna';
import { BOLUM7 } from '../src/oyun/bolum7';
import { aynala, oyna, type Beceri } from '../src/oyun/bot';
import { BOS, Dunya, type Girdi } from '../src/oyun/dunya';

const rasgele = (s: number) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const baslat = (bayrak = 0) => { const d = new Dunya(BOLUM7, { bayrak, harfler: [] }); d.adim(BOS); d.al(); return d; };
const kos = (d: Dunya, sn: number, g: Partial<Girdi> = {}) => { const o: string[] = []; for (let i = 0; i < sn * 120; i++) { d.adim({ ...BOS, ...g }); o.push(...d.al()); } return o; };
const ODA = BOLUM7.odalar!;

describe('7. bölüm', () => {
  it('otomatik oyuncu düşmeden, yakalanmadan, altı harfle bitirir', () => {
    const d = new Dunya(BOLUM7), bot = oyna(d, 7), iz: string[] = []; let bos = 0, n = 0;
    while (d.durum !== 'bitti' && d.t < 120) { const a = bot.next(), g = a.done ? BOS : a.value!; d.adim(g); n++; if (!g.sol && !g.sag && !g.zipla && !g.sapka) bos++; const o = d.al(); if (o.length) iz.push(`${d.t.toFixed(1)} ${o.join('+')} @${d.m.x.toFixed(0)},${d.m.y.toFixed(0)}`); if (d.yakalanma || o.includes('dustu')) throw new Error(iz.slice(-12).join('\n')); }
    expect(d.durum, iz.slice(-10).join('\n')).toBe('bitti'); expect(d.harfler, iz.join('\n')).toEqual([true, true, true, true, true, true]); expect(d.bayrak).toBe(BOLUM7.bayraklar.length - 1); expect(bos / n).toBeLessThan(0.25);
  });
  describe('yansıma', () => {
    it('odaya girince karşıda belirir, her hareketi ters yöne yapar', () => { const d = baslat(), o = ODA[0], x0 = d.m.x; expect(d.ayna!.gercek(d.ayna!.ikiz!.m.x)).toBeCloseTo(2 * o.eksen - x0, 0); kos(d, 0.4, { sag: true }); const A = d.ayna!; expect(d.m.x).toBeGreaterThan(x0 + 30); expect(A.gercek(A.ikiz!.m.x)).toBeCloseTo(2 * o.eksen - d.m.x, 0); kos(d, 0.1, { zipla: true }); expect(A.ikiz!.m.yerde).toBe(false); });
    it('yansıma çukura düşünce lambaya dönülür', () => { const d = baslat(1); const o = kos(d, 3, { sag: true, zipla: false }); expect(o).toContain('dustu'); });
    it('biri takılınca aradaki fark korunur: ikisi ayrı ayrı ilerler', () => { const d = baslat(1), o = ODA[1]; Object.assign(d.m, { x: o.eksen - 300 - 100 }); Object.assign(d.ayna!.ikiz!.m, { x: o.eksen - 380 }); kos(d, 0.3, { sag: true }); expect(Math.abs(d.m.x - d.ayna!.ikiz!.m.x)).toBeGreaterThan(4); });
    it('aynadaki dünya iki kez çevrilince kendisidir', () => { const o = ODA[2], b = yansit(yansit(BOLUM7, o), o), icte = BOLUM7.yerler.filter((y) => y.x + y.en > o.x0 - 60 && y.x < o.x1 + 60); expect(b.yerler.map((y) => [y.x, y.y, y.en])).toEqual(icte.map((y) => [y.x, y.y, y.en])); });
  });
  describe('dolap', () => {
    it('yalnız biri dayanınca ağzını açmaz, ikisi birden dayanınca yutar', () => {
      const d = baslat(), A = d.ayna!, [a] = ODA[0].kapilar; Object.assign(d.m, { x: a.x, y: a.y }); Object.assign(A.ikiz!.m, { x: a.x - 200 }); let o: string[] = []; for (let i = 0; i < 30; i++) { A.ikiz!.m.x = a.x - 200; d.adim({ ...BOS, sag: true }); o.push(...d.al()); } expect(o).not.toContain('dolapKapandi'); expect(o).toContain('kapida');
      A.ikiz!.m.x = a.x; o = kos(d, 1.2, { sag: true }); expect(o).toEqual(expect.arrayContaining(['dolapKapandi', 'dolapAcildi'])); expect(d.m.x).toBeGreaterThan(ODA[1].x0); expect(d.m.x).toBeLessThan(ODA[1].x1);
    });
    it('dolapların yanlış yanda olduğu odada soldakine yaslanmak yetmez; yer değiştirince ikisi de yutar', () => {
      const d = baslat(6), A = d.ayna!, o = ODA[5]; expect(A.no).toBe(5); const y = kos(d, 2, { sol: true }); expect(y).toContain('yanlisKapi'); expect(y).not.toContain('dolapKapandi');
      Object.assign(d.m, { x: o.kapilar[1].x }); Object.assign(A.ikiz!.m, { x: o.kapilar[1].x }); expect(kos(d, 0.4, { sag: true })).toContain('dolapKapandi');
    });
    it('her odanın çıkışı sıradaki lambanın yanındadır', () => { for (const o of ODA) expect(BOLUM7.bayraklar.some((q) => Math.abs(q.x - o.cikis.x) < 60 && q.y === o.cikis.y), `${o.eksen}`).toBe(true); });
  });
  describe('cam', () => {
    it('şapka geçer, beden geçmez', () => { const d = baslat(4), cam = d.yerler.find((y) => y.tur === 'cam' && y.x > ODA[3].x0)!; Object.assign(d.m, { x: cam.x - 60 }); kos(d, 1, { sag: true }); expect(d.m.x).toBeLessThan(cam.x); d.adim({ ...BOS, sapka: true }); kos(d, 0.5); expect(d.s.x).toBeGreaterThan(cam.x + 20); d.adim({ ...BOS, sapka: true }); expect(d.m.x).toBeGreaterThan(cam.x + 14); });
    it('kaçıştaki camların üstünden de yanından da geçilmez, ama şapkayla geçilir', () => { for (const cam of BOLUM7.yerler.filter((y) => y.tur === 'cam' && y.x > BOLUM7.kacis)) { const d = new Dunya({ ...BOLUM7, kacis: 1e9 }, { bayrak: 10, harfler: [] }); Object.assign(d.m, { x: cam.x - 90, y: cam.y + cam.boy }); for (let i = 0; i < 300; i++) d.adim({ ...BOS, sag: true, zipla: i % 60 < 30 }); expect(d.m.x).toBeLessThan(cam.x); while (!d.m.yerde) d.adim(BOS); d.adim({ ...BOS, sapka: true }); kos(d, 0.35); d.adim({ ...BOS, sapka: true }); expect(d.m.x).toBeGreaterThan(cam.x + 14); } });
  });
  it('gizli basamaklara gerçekten basılır, yalancılara basılmaz', () => { for (const y of BOLUM7.yerler.filter((q) => q.gizli)) { const d = baslat(10); Object.assign(d.m, { x: y.x + y.en / 2, y: y.y - 40, yerde: false }); kos(d, 0.6); expect(d.m.y, `${y.x}`).toBeCloseTo(y.y, 0); } for (const y of BOLUM7.yalancilar!) { const d = baslat(10); Object.assign(d.m, { x: y.x + 12, y: y.y - 40, yerde: false }); kos(d, 0.6); expect(d.m.y, `${y.x}`).toBeGreaterThan(y.y + 20); } });
  it('kaçışta Eldiven hep ensededir', () => { let yakin = 0, top = 0; for (let s = 1; s <= 12; s++) { const d = baslat(10), b = oyna(d, 7, s); while (d.durum !== 'bitti' && d.t < 60) { const a = b.next(); d.adim(a.done ? BOS : a.value!); d.al(); if (d.e.durum === 'kovala' && d.durum === 'oyun') { top++; if (d.m.x - d.e.x < 200) yakin++; } } } expect(yakin / top).toBeGreaterThan(0.75); });
  it('camın önünde oyalanan yakalanır', () => { const d = baslat(10), cam = BOLUM7.yerler.find((y) => y.tur === 'cam' && y.x > BOLUM7.kacis)!; let o: string[] = []; while (d.m.x < cam.x - 40 && d.t < 20) { d.adim({ ...BOS, sag: true }); o.push(...d.al()); } o = kos(d, 3, { sag: true }); expect(o).toContain('yakalandi'); });
  for (const [ad, b, enUzun, kacis] of [['orta oyuncu', { tepki: [0.12, 0.38], sapma: 24, erken: 0.06, harfler: true }, 120, 0.8], ['acemi', { tepki: [0.2, 0.65], sapma: 42, erken: 0.2, harfler: true }, 200, 0.5]] as [string, Beceri, number, number][]) it(`${ad} takılmadan bitirir`, () => {
    let deneme = 0, uzun = 0, dus = 0; const N = 24; for (let s = 1; s <= N; s++) { const d = baslat(), bot = aynala(d, b, rasgele(s * 7919)); while (d.durum !== 'bitti' && d.t < 400) { const a = bot.next(); d.adim(a.done ? BOS : a.value!); for (const o of d.al()) { if (o === 'kovala') deneme++; if (o === 'dustu') dus++; } } expect(d.durum, `tohum ${s} x ${d.m.x.toFixed(0)}`).toBe('bitti'); uzun = Math.max(uzun, d.t); }
    console.log(ad, '7. bölüm: düşüş', (dus / N).toFixed(1), 'kaçış denemesi', (deneme / N).toFixed(2), 'en uzun', uzun.toFixed(0)); expect(uzun).toBeLessThan(enUzun); expect(N / deneme).toBeGreaterThan(kacis);
  });
});
