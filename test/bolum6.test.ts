import { describe, expect, it } from 'vitest';
import { BOLUM6 } from '../src/oyun/bolum6';
import { halkala, oyna, type Beceri } from '../src/oyun/bot';
import { BOS, Dunya, type Girdi } from '../src/oyun/dunya';
import { yayAlani } from '../src/oyun/halka';
import { DOLUNAY, HALKA } from '../src/oyun/olcu';

const rasgele = (s: number) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const baslat = (bayrak = 0, ek: object = {}) => new Dunya({ ...BOLUM6, ...ek }, { bayrak, harfler: [] });
const kos = (d: Dunya, sn: number, g: Partial<Girdi> = {}) => { const o: string[] = []; for (let i = 0; i < sn * 120; i++) { d.adim({ ...BOS, ...g }); o.push(...d.al()); } return o; };
/** Mualla'yı i numaralı halkaya soldan tutundurur. */
const tut = (d: Dunya, i: number) => { const q = d.halka.halkalar[i]; Object.assign(d.m, { x: q.x - 40, y: q.y + q.ip + HALKA.aski - 14, vx: 200, vy: -40, yerde: false, yon: 1 }); d.adim({ ...BOS, sag: true }); return q; };

describe('6. bölüm', () => {
  it('otomatik oyuncu yakalanmadan, altı harfle bitirir', () => {
    const d = new Dunya(BOLUM6), bot = oyna(d, 6), iz: string[] = []; let bos = 0, n = 0;
    while (d.durum !== 'bitti' && d.t < 120) { const a = bot.next(), g = a.done ? BOS : a.value!; d.adim(g); n++; if (!g.sol && !g.sag && !g.zipla && !g.sapka) bos++; const o = d.al(); if (o.length) iz.push(`${d.t.toFixed(1)} ${o.join('+')} @${d.m.x.toFixed(0)},${d.m.y.toFixed(0)}`); if (d.yakalanma) throw new Error(iz.slice(-12).join('\n')); }
    expect(d.durum, iz.slice(-10).join('\n')).toBe('bitti'); expect(d.harfler, iz.join('\n')).toEqual([true, true, true, true, true, true]); expect(d.bayrak).toBe(BOLUM6.bayraklar.length - 1); expect(bos / n).toBeLessThan(0.25);
  });
  describe('halka', () => {
    it('havadan değen tutunur, sallanır; yerdeyken tutunmaz', () => { const d = baslat(1), q = tut(d, 1); expect(d.halka.el).toMatchObject({ tur: 'halka', no: 1 }); let en = 0; for (let i = 0; i < 200; i++) { d.adim({ ...BOS, sag: true }); en = Math.max(en, q.a); } expect(en).toBeGreaterThan(0.75); expect(en).toBeLessThan(1.3); });
    it('kendi haline bırakılınca da sallanmayı sürdürür', () => { const d = baslat(1), q = tut(d, 1); kos(d, 8); let en = 0; for (let i = 0; i < 260; i++) { d.adim(BOS); en = Math.max(en, Math.abs(q.a)); } expect(en).toBeGreaterThan(0.6); });
    it('öne savrulunca bırakan, geriye savrulunca bırakandan uzağa düşer; tepede bırakmak da iyidir', () => {
      const uc = (kosul: (a: number, w: number) => boolean) => { const d = baslat(1, { halkalar: [BOLUM6.halkalar![1]], havuzlar: [] }), q = tut(d, 0); for (let i = 0; i < 600 && !kosul(q.a, q.w); i++) d.adim({ ...BOS, sag: true }); d.adim({ ...BOS, sag: true, zipla: true }); const x0 = q.x; let x = d.m.x; for (let i = 0; i < 200 && d.m.y < 460; i++) { d.adim({ ...BOS, sag: true }); x = d.m.x; } return x - x0; };
      const on = uc((a, w) => a > 0.6 && w > 0), tepe = uc((a, w) => a > 0.8 && w <= 0), geri = uc((a, w) => a < -0.3 && w < 0); expect(on).toBeGreaterThan(300); expect(tepe).toBeGreaterThan(300); expect(geri).toBeLessThan(on - 150);
    });
    it('tutunduktan hemen sonra yanlışlıkla bırakılmaz', () => { const d = baslat(1); tut(d, 1); kos(d, 0.05, { zipla: true }); expect(d.halka.el).toBeDefined(); });
    it('ardışık her iki halka arasında bırakmak için en az yarım saniye vardır', () => {
      const H = BOLUM6.halkalar!; for (const [i, j] of [[1, 2], [3, 4], [7, 8], [13, 14], [14, 15], [16, 17], [17, 18]]) { let iyi = 0; const q = H[i].kilit ? { ...H[i], ...H[i].kilit, kilit: undefined } : H[i];
        for (let u = 0.1; u < 1.4; u += 0.05) { const d = baslat(0, { halkalar: [q, { ...H[j], tel: undefined }], dolunaylar: [], havuzlar: [], kacis: 1e9, perdeler: [] }); tut(d, 0); let t = 0; while (t < 3 && d.halka.el?.no !== 1 && d.durum === 'oyun') { t += 1 / 120; d.adim({ ...BOS, sag: true, zipla: d.halka.el?.no === 0 && t >= u }); } if (d.halka.el?.no === 1) iyi += 0.05; } expect(iyi, `${H[i].x} → ${H[j].x}`).toBeGreaterThan(0.5); }
    });
    it('sallanan gövde kürsülere çarpmaz', () => { for (const h of BOLUM6.halkalar!) for (const q of [h.kilit ? { ...h, ...h.kilit } : h, ...(h.tel ? [{ ...h, ...h.tel }] : [])]) { const a = yayAlani(q); for (const y of BOLUM6.yerler) if (y.x < q.x + 60 && y.x + y.en > q.x - 60) expect(a.alt, `${q.x} altında ${y.x}`).toBeLessThan(y.y + 1); } });
    it('telde kayan ucuna varır, bırakılınca geri döner', () => { const d = baslat(6), q = tut(d, 9); const o = kos(d, 2.6, { sag: true }); expect(o).toContain('telBitti'); expect(q.x).toBeCloseTo(BOLUM6.halkalar![9].tel!.x, 0); d.adim({ ...BOS, zipla: true }); Object.assign(d.m, { x: 7500, y: 100, vx: 0, vy: 0 }); kos(d, 3); expect(q.x).toBeCloseTo(BOLUM6.halkalar![9].x, 0); });
  });
  describe('şapka', () => {
    it('uzaktaki halkaya takılır, düğmeye basınca Mualla oraya asılır', () => { const d = baslat(2); Object.assign(d.m, { x: 2550, yon: 1 }); kos(d, 1 / 120, { sapka: true }); expect(kos(d, 1)).toContain('sapkaTakildi'); expect(d.s.durum).toBe('halkada'); const o = kos(d, 1 / 120, { sapka: true }); expect(o).toEqual(expect.arrayContaining(['tuttu', 'cik'])); expect(d.halka.el?.no).toBe(3); expect(d.s.durum).toBe('basta'); });
    it('takılı kalan şapka bir süre sonra geri döner', () => { const d = baslat(2); Object.assign(d.m, { x: 2550, yon: 1 }); kos(d, 1 / 120, { sapka: true }); kos(d, 8); expect(d.s.durum).toBe('basta'); expect(d.halka.sapkada).toBeUndefined(); });
    it('halkada asılıyken de atılır; geniş aralığı ancak o geçer', () => {
      const H = BOLUM6.halkalar!; let sapkayla = 0, ziplayarak = 0; for (let u = 0.1; u < 1.1; u += 0.05) for (const s of [true, false]) { const d = baslat(0, { halkalar: [H[5], H[6]], havuzlar: [], dolunaylar: [], yollar: [] }); tut(d, 0); let t = 0; while (t < 3 && d.durum === 'oyun' && !d.halka.sapkada && d.halka.el?.no !== 1) { t += 1 / 120; d.adim({ ...BOS, sag: true, sapka: s && t >= u && t < u + 0.02, zipla: !s && t >= u }); } if (d.halka.sapkada) sapkayla += 0.05; if (d.halka.el?.no === 1) ziplayarak++; } expect(sapkayla).toBeGreaterThan(0.45); expect(ziplayarak).toBe(0);
    });
  });
  describe('geçmiş halkalar', () => {
    it('Eldiven şapkaya gelir, halkaları kırmadan ayırır; ışık söner, şapka döner', () => { const d = baslat(4); Object.assign(d.m, { x: 5180, yon: 1 }); kos(d, 1 / 120, { sapka: true }); const o = kos(d, 5); expect(o).toEqual(expect.arrayContaining(['sapkaTakildi', 'elBuldu', 'ayrildi', 'sapkaDondu'])); const q = d.halka.halkalar[7]; expect(q.kilitli).toBe(false); expect(q.x).toBeCloseTo(BOLUM6.halkalar![7].kilit!.x, 0); expect(d.isikVar(BOLUM6.havuzlar[0])).toBe(false); expect(d.yakalanma).toBe(0); });
    it('ayrılmadan zıplayarak geçilemez', () => { for (let u = 0; u < 40; u++) { const d = baslat(4, { havuzlar: [] }); Object.assign(d.m, { x: 5100 + u, yon: 1 }); let t = 0; while (t < 4 && d.durum === 'oyun' && d.m.x < 5700) { t += 1 / 120; d.adim({ ...BOS, sag: true, zipla: d.halka.el ? Math.floor(t * (3 + u * 0.1)) % 2 === 0 : d.m.x > 5196 - u * 0.5 && d.m.vy <= 0 && d.m.y > 290 }); } expect(d.halka.el?.no === 8 || (d.m.yerde && d.m.x > 5900), `deneme ${u}`).toBe(false); } });
    it('lambadan dönünce ayrılmış halka yerinde kalır', () => { const d = baslat(4); d.halka.ayir(7); kos(d, 1.5); d.sonBayrak(); expect(d.halka.halkalar[7].x).toBeCloseTo(5330, 0); });
    it('kaçışta Eldiven zincirin önünde durup ayırır', () => { const d = baslat(8), P = BOLUM6.perdeler![0]; Object.assign(d.m, { x: P.x + 300, y: 300, yerde: false }); Object.assign(d.e, { durum: 'kovala', x: P.x - 70, y: 300, t: 2 }); let dur = 0, goruldu = false; for (let i = 0; i < 260; i++) { Object.assign(d.m, { x: P.x + 300, y: 300, vy: 0 }); const x = d.e.x; d.adim(BOS); if (d.al().includes('perdeAcildi')) goruldu = true; if (goruldu && Math.abs(d.e.x - x) < 0.001) dur++; } expect(goruldu).toBe(true); expect(dur / 120).toBeGreaterThan(HALKA.perde - 0.1); });
  });
  it('ıskalanan şapkaya Eldiven boşuna inmez; takılınca tek inişte ayırır', () => { const d = baslat(4); Object.assign(d.m, { x: 4950, yon: 1 }); kos(d, 1 / 120, { sapka: true }); expect(kos(d, 2)).not.toContain('golge'); for (const i of [7, 12]) for (const w of [-1.4, 0, 1.4]) { const e = baslat(i === 7 ? 4 : 7), q = e.halka.halkalar[i], y = e.halka.yer({ tur: 'halka', no: i, fi: 0, t: 0 }); Object.assign(e.m, { x: q.x - 260, y: 300, yerde: false }); q.w = w; Object.assign(e.s, { durum: 'ucuyor', x: y.x - 30, y: y.y - 30, vx: 300, vy: 0, sure: 0.4 }); const o: string[] = []; for (let n = 0; n < 420; n++) { Object.assign(e.m, { x: q.h.x - 300, y: 300, vx: 0, vy: 0 }); e.adim(BOS); o.push(...e.al()); } expect(o.filter((x) => x === 'golge').length, String([i, w])).toBe(1); expect(o, String([i, w])).toContain('ayrildi'); } });
  it('kaçışta Eldiven hep yakındadır: insan gibi oynayanın çoğu anında ekranda', () => { let yakin = 0, top = 0; for (let s = 1; s <= 12; s++) { const d = baslat(8), b = oyna(d, 6, s); while (d.durum !== 'bitti' && d.t < 120) { const a = b.next(); d.adim(a.done ? BOS : a.value!); d.al(); if (d.e.durum === 'kovala' && d.durum === 'oyun') { top++; if ((d.halka.sabitX ?? d.m.x) - d.e.x < 340) yakin++; } } } expect(yakin / top).toBeGreaterThan(0.5); });
  it('dolunay döndürür; ondan fırlayan hafifler', () => { const d = baslat(5), q = d.halka.dolunaylar[0].d; Object.assign(d.m, { x: q.x - q.r, y: q.y + HALKA.aski, vx: 0, vy: 0, yerde: false }); d.adim(BOS); expect(d.halka.el?.tur).toBe('dolunay'); const y = d.m.y; kos(d, 0.5); expect(d.m.y).toBeLessThan(y - 40); d.adim({ ...BOS, zipla: true }); expect(d.halka.el).toBeUndefined(); expect(d.hafif).toBeCloseTo(DOLUNAY.hafif, 1); });
  it('asılı Mualla geri sallanınca yakalanmaz, Eldiven halkaya yetişince yakalanır', () => { const d = baslat(8), q = tut(d, 13); Object.assign(d.e, { durum: 'kovala', x: q.x - 300, y: 300, t: 2 }); expect(kos(d, 0.9)).not.toContain('yakalandi'); d.e.x = q.x - 80; expect(kos(d, 0.1)).toContain('yakalandi'); });
  for (const [ad, b, enUzun, kacis] of [['orta oyuncu', { tepki: [0.12, 0.38], sapma: 24, erken: 0.06, harfler: true }, 140, 0.8], ['acemi', { tepki: [0.2, 0.65], sapma: 42, erken: 0.2, harfler: true }, 260, 0.5]] as [string, Beceri, number, number][]) it(`${ad} takılmadan bitirir`, () => {
    let deneme = 0, uzun = 0, dus = 0; const N = 24; for (let s = 1; s <= N; s++) { const d = baslat(), bot = halkala(d, b, rasgele(s * 7919)); while (d.durum !== 'bitti' && d.t < 400) { const a = bot.next(); d.adim(a.done ? BOS : a.value!); for (const o of d.al()) { if (o === 'kovala') deneme++; if (o === 'dustu') dus++; } } expect(d.durum, `tohum ${s} x ${d.m.x.toFixed(0)}`).toBe('bitti'); uzun = Math.max(uzun, d.t); }
    console.log(ad, '6. bölüm: düşüş', (dus / N).toFixed(1), 'kaçış denemesi', (deneme / N).toFixed(2), 'en uzun', uzun.toFixed(0)); expect(uzun).toBeLessThan(enUzun); expect(N / deneme).toBeGreaterThan(kacis);
  });
});
