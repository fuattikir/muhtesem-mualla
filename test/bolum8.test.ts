import { describe, expect, it } from 'vitest';
import { BOLUM8 } from '../src/oyun/bolum8';
import { oyna, suzul, type Beceri } from '../src/oyun/bot';
import { BOS, Dunya, type Girdi } from '../src/oyun/dunya';
import { GOK } from '../src/oyun/olcu';

const rasgele = (s: number) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const baslat = (bayrak = 0, gok: object = {}) => new Dunya({ ...BOLUM8, gok: { ...BOLUM8.gok!, ...gok } }, { bayrak, harfler: [] });
const kos = (d: Dunya, sn: number, g: Partial<Girdi> = {}) => { const o: string[] = []; for (let i = 0; i < sn * 120; i++) { d.adim({ ...BOS, ...g }); o.push(...d.al()); } return o; };
const SAKIN = { lodoslar: [], poyrazlar: [], zerreler: [] };

describe('8. bölüm', () => {
  it('otomatik oyuncu düşmeden, altı harfle bitirir', () => {
    const d = new Dunya(BOLUM8), bot = oyna(d, 8), iz: string[] = []; let bos = 0, n = 0;
    while (d.durum !== 'bitti' && d.t < 140) { const a = bot.next(), g = a.done ? BOS : a.value!; d.adim(g); n++; if (!g.sol && !g.sag && !g.zipla && !g.sapka) bos++; const o = d.al(); if (o.length) iz.push(`${d.t.toFixed(1)} ${o.join('+')} @${d.m.x.toFixed(0)},${d.m.y.toFixed(0)}`); if (d.yakalanma) throw new Error(iz.slice(-12).join('\n')); }
    expect(d.durum, iz.slice(-10).join('\n')).toBe('bitti'); expect(d.harfler, iz.join('\n')).toEqual([true, true, true, true, true, true]); expect(d.bayrak).toBe(BOLUM8.bayraklar.length - 1); expect(bos / n).toBeLessThan(0.26);
  });
  it('zıpla basılı tutulunca yavaş süzülür, bırakılınca hızlı iner', () => { const sure = (basili: boolean) => { const d = baslat(0, SAKIN); Object.assign(d.m, { x: 230, y: 0, yerde: false }); let t = 0; while (!d.m.yerde && t < 20) { d.adim({ ...BOS, zipla: basili }); t += 1 / 120; } return t; }; expect(sure(true)).toBeGreaterThan(sure(false) * 2); });
  describe('havada duran şapka', () => {
    it('atılınca havada durur, düşmez; süresi dolunca döner', () => { const d = baslat(0, SAKIN); kos(d, 1 / 120, { sapka: true }); expect(kos(d, 1)).toContain('sapkaDurdu'); expect(d.s.durum).toBe('havada'); const y = d.s.y; kos(d, 3); expect(d.s.y).toBe(y); kos(d, GOK.omur); expect(d.s.durum).toBe('basta'); });
    it('üstüne konunca taşır, sonra yavaşça batar; ayrılınca şapka başına döner ve yeniden atılabilir', () => {
      const d = baslat(0, SAKIN); kos(d, 1 / 120, { sapka: true }); kos(d, 1); Object.assign(d.m, { x: d.s.x, y: d.s.y - 80, vy: 0, yerde: false }); expect(kos(d, 1.2)).toContain('sapkayaBasti'); expect(d.m.yerde).toBe(true); expect(d.m.y).toBeCloseTo(d.s.y, 0);
      const y = d.m.y; kos(d, GOK.dayan); expect(d.m.y).toBeGreaterThan(y); d.adim({ ...BOS, zipla: true }); kos(d, 0.1, { zipla: true }); expect(d.s.durum).toBe('basta'); expect(d.m.yerde).toBe(false); expect(d.sapkaHazir).toBe(true);
    });
    it('şapkadan şapkaya geniş boşluk geçilir, tavandan yukarı çıkılmaz', () => { const d = baslat(4), bot = suzul(d); let ust = 0; while (d.bayrak < 5 && d.t < 40) { const a = bot.next(); d.adim(a.done ? BOS : a.value!); ust += d.al().filter((o) => o === 'sapkayaBasti').length; } expect(d.bayrak).toBe(5); expect(ust).toBeGreaterThan(0); const e = baslat(0, SAKIN); let en = 999; for (let i = 0; i < 9000; i++) { if (e.m.y < 300) Object.assign(e.m, { vy: Math.min(e.m.vy, -400) }); e.adim({ ...BOS, zipla: i % 200 < 150 }); en = Math.min(en, e.m.y); } expect(en).toBeGreaterThan(BOLUM8.gok!.tavan - 40); });
  });
  describe('rüzgârlar', () => {
    it('lodos, zıpla basılıyken yukarı taşır', () => { const l = BOLUM8.gok!.lodoslar[1], d = baslat(1); Object.assign(d.m, { x: l.x + l.en / 2, y: 500, yerde: false, vy: 100 }); kos(d, 1.2, { zipla: true }); expect(d.m.y).toBeLessThan(300); });
    it('poyraz havadakini geri iter, şapkasının üstündekine dokunmaz; şapkayı kıpırdatmaz', () => {
      const p = BOLUM8.gok!.poyrazlar[0], yel = { ...SAKIN, poyrazlar: [{ ...p, dinlen: 0.0001, ufle: 1e6 }] }, d = baslat(5, yel); Object.assign(d.m, { x: 6100, y: 0, yerde: false }); kos(d, 0.6, { sag: true, zipla: true }); expect(d.m.x).toBeLessThan(6100);
      const e = baslat(5, yel); Object.assign(e.s, { durum: 'havada', x: 6100, y: 100, sure: 0 }); Object.assign(e.m, { x: 6100, y: 99.9, vy: 40, yerde: false }); kos(e, 1); expect(Math.abs(e.m.x - 6100)).toBeLessThan(6); expect(e.s.x).toBe(6100);
    });
    it('üflemeden önce haber verir', () => { const d = baslat(5); let gordu = false; for (let i = 0; i < 120 * 5; i++) { d.adim(BOS); d.al(); const n = d.gok.poyraz(0); if (n > 0 && n < 1) gordu = true; } expect(gordu).toBe(true); });
  });
  it('bulut denizine düşen, lodosla geri çıkabilir', () => { for (const y of BOLUM8.yerler.filter((q) => q.y === 660)) expect(BOLUM8.gok!.lodoslar.some((l) => l.x > y.x - 40 && l.x + l.en < y.x + y.en + 40 && l.y1 >= 660), `${y.x}`).toBe(true); });
  describe('prova', () => {
    it('ışıklar sırayla yanar; atlayan değil, dokunan ilerler', () => { const d = baslat(11); Object.assign(d.m, { x: 11660 }); expect(kos(d, 0.1)).toContain('provaBasladi'); kos(d, 2); const [x, y] = d.gok.isik!; Object.assign(d.m, { x: x + 200, y }); kos(d, 0.02); expect(d.gok.prova.isik).toBe(0); Object.assign(d.m, { x, y: y + 32, yerde: false }); expect(kos(d, 0.02)).toContain('isik'); expect(d.gok.prova.isik).toBe(1); });
    it('sonunda havada, şapkasının üstünde duran bitirir; çatıda duran bitirmez', () => { const d = baslat(11); d.gok.prova = { tur: 2, isik: 0, durdu: 0, ara: 0 }; expect(kos(d, 2)).not.toContain('bitti'); Object.assign(d.s, { durum: 'havada', x: 11800, y: 200, sure: 0 }); Object.assign(d.m, { x: 11800, y: 170, vy: 0, yerde: false }); expect(kos(d, GOK.dur + 1)).toEqual(expect.arrayContaining(['sapkayaBasti', 'havadaDurdu', 'bitti'])); });
  });
  for (const [ad, b, enUzun, enCokDusus] of [['orta oyuncu', { tepki: [0.12, 0.38], sapma: 24, erken: 0.06, harfler: true }, 170, 1], ['acemi', { tepki: [0.2, 0.65], sapma: 42, erken: 0.2, harfler: true }, 230, 2]] as [string, Beceri, number, number][]) it(`${ad} takılmadan bitirir`, () => {
    let uzun = 0, dus = 0; const N = 16; for (let s = 1; s <= N; s++) { const d = baslat(), bot = suzul(d, b, rasgele(s * 7919)); while (d.durum !== 'bitti' && d.t < 400) { const a = bot.next(); d.adim(a.done ? BOS : a.value!); dus += d.al().filter((o) => o === 'dustu').length; } expect(d.durum, `tohum ${s} x ${d.m.x.toFixed(0)}`).toBe('bitti'); uzun = Math.max(uzun, d.t); }
    console.log(ad, '8. bölüm: düşüş', (dus / N).toFixed(1), 'en uzun', uzun.toFixed(0)); expect(uzun).toBeLessThan(enUzun); expect(dus / N).toBeLessThan(enCokDusus);
  });
});
