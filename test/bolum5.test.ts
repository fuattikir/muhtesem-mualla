import { describe, expect, it } from 'vitest';
import { BOLUM5 } from '../src/oyun/bolum5';
import { bardakla, oyna, type Beceri } from '../src/oyun/bot';
import { BOS, Dunya, type Girdi } from '../src/oyun/dunya';
import { kacan, type Insan } from '../src/oyun/insan';
import { izlenen } from '../src/oyun/kamera';
import { KOSU } from '../src/oyun/olcu';

const rasgele = (s: number) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const baslat = (bayrak = 0, ek: object = {}) => new Dunya({ ...BOLUM5, ...ek }, { bayrak, harfler: [] });
const kos = (d: Dunya, sn: number, g: Partial<Girdi> = {}) => { const o: string[] = []; for (let i = 0; i < sn * 120; i++) { d.adim({ ...BOS, ...g }); o.push(...d.al()); } return o; };

describe('5. bölüm', () => {
  it('otomatik oyuncu yakalanmadan, altı harfle bitirir; boş bekleme azdır', () => {
    const d = new Dunya(BOLUM5), bot = oyna(d, 5), iz: string[] = []; let bos = 0, n = 0;
    while (d.durum !== 'bitti' && d.t < 120) {
      const a = bot.next(), g = a.done ? BOS : a.value!; d.adim(g); n++; if (!g.sol && !g.sag && !g.zipla && !g.sapka) bos++; const o = d.al(); if (o.length) iz.push(`${d.t.toFixed(1)} ${o.join('+')} @${d.m.x.toFixed(0)},${d.m.y.toFixed(0)}`);
      if (d.yakalanma) throw new Error(iz.slice(-12).join('\n'));
    }
    expect(d.durum, iz.slice(-10).join('\n')).toBe('bitti'); expect(d.harfler, iz.join('\n')).toEqual([true, true, true, true, true, true]);
    expect(d.bayrak).toBe(BOLUM5.bayraklar.length - 1); expect(bos / n).toBeLessThan(0.27);
  });
  it('her bardağın eşi vardır, eşler karşılıklıdır ve aynı renktedir', () => { const B = BOLUM5.bardaklar!; B.forEach((b, i) => { expect(B[b.es].es).toBe(i); expect(B[b.es].renk).toBe(b.renk); expect(B[b.es].tur).toBe(b.tur); }); });
  it('koşarak giren, eşinden aynı yöne çıkar', () => { const d = baslat(); Object.assign(d.m, { x: 560 }); const o = kos(d, 1.2, { sag: true }); expect(o).toEqual(expect.arrayContaining(['bardagaGirdi', 'bardaktanCikti'])); expect(d.m.y).toBe(210); expect(d.m.x).toBeGreaterThan(910); });
  it('yüksekten düşen, alçaktan girenden daha uzağa fırlar', () => {
    const uc = (y: number) => { const d = baslat(2); Object.assign(d.m, { x: 2430, y, vx: 0, vy: 1, yerde: false }); let en = 0; for (let i = 0; i < 300 && !(d.m.x > 2600 && d.m.vx < 1); i++) { d.adim({ ...BOS, sag: d.m.x > 2600 }); if (d.al().includes('bardaktanCikti')) en = d.m.vx; } return en; };
    expect(uc(140)).toBeGreaterThan(uc(400) + 100);
  });
  it('fincana Mualla sığmaz, şapka sığar', () => { const d = baslat(1); Object.assign(d.m, { x: 1200 }); expect(kos(d, 1, { sag: true })).not.toContain('bardagaGirdi'); const e = baslat(1); Object.assign(e.m, { x: 1130, yon: 1 }); kos(e, 1 / 120, { sapka: true }); const o = kos(e, 2); expect(o).toContain('sapkaGecti'); expect(e.s.durum).toBe('yerde'); expect(e.s.y).toBe(140); expect(Math.abs(e.s.x - 1890)).toBeGreaterThan(34); });
  it('şapka fincandan geçince kamera çıktığı yeri gösterir; atmadan önce de hedefi gösterir', () => { const e = baslat(1); Object.assign(e.m, { x: 1130, yon: 1 }); expect(izlenen(e)?.x).toBe(1890); kos(e, 1 / 120, { sapka: true }); kos(e, 1.8); expect(izlenen(e)?.x).toBeGreaterThan(1800); });
  it('yer değiştiren bardak iki yerden birine çıkarır, kayarken içeride bekletir', () => { const y = new Set<number>(); for (let n = 0; n < 24; n++) { const d = baslat(6); kos(d, n * 0.15); Object.assign(d.m, { x: 7000 }); for (let i = 0; i < 240; i++) { d.adim({ ...BOS, sag: true }); if (d.al().includes('bardaktanCikti')) { y.add(Math.round(d.m.y)); break; } } } expect([...y].sort((a, b) => a - b)).toEqual([166, 436]); });
  describe('bul karayı', () => {
    const masada = () => { const d = baslat(3), q = d.bardak.oyunlar[0]; Object.assign(d.m, { x: 3700 }); let i = 0; while (q.hal !== 'sec' && i++ < 1200) d.adim(BOS); d.al(); return { d, q }; };
    it('doğru bardak yukarı çıkarır', () => { const { d, q } = masada(); Object.assign(d.m, { x: q.o.x[q.sira.indexOf(q.yildiz)] }); const o = kos(d, 1 / 120, { sapka: true }); expect(o).toContain('bildi'); expect(o).not.toContain('at'); kos(d, 1.6); expect(d.m.y).toBe(200); });
    it('yanlış bardak ceza vermez, yeniden karıştırır ve kolaylaşır', () => { const { d, q } = masada(); Object.assign(d.m, { x: q.o.x[(q.sira.indexOf(q.yildiz) + 1) % 3] }); expect(kos(d, 1 / 120, { sapka: true })).toContain('bilemedi'); kos(d, 4.5); expect(q.hal).toBe('sec'); expect(q.n).toBe(2); expect(d.yakalanma).toBe(0); });
    it('karışırken şapka yine atılabilir; seçim yalnızca bardaklar durunca olur', () => { const d = baslat(3), q = d.bardak.oyunlar[0]; Object.assign(d.m, { x: 3880 }); while (q.hal !== 'karistir') d.adim(BOS); d.al(); expect(kos(d, 1 / 120, { sapka: true })).toContain('at'); expect(q.hal).toBe('karistir'); });
  });
  it('bardaktan yana fırlayanın önünde tepki verecek kadar yol vardır', () => { const B = BOLUM5; for (const b of B.bardaklar!.filter((q) => q.yon === 'sag' && !q.tur)) for (const x of [b, ...(b.gezer ? [b.gezer] : [])]) { const z = B.yerler.find((q) => q.tur === 'zemin' && Math.abs(q.y - x.y) < 3 && x.x >= q.x && x.x < q.x + q.en)!; expect(z.x + z.en - x.x, `${x.x} önündeki kenar`).toBeGreaterThan(250); for (const s of B.yerler) if (s.tur === 'sandik' && s.x > x.x && s.x < z.x + z.en) expect(s.x - x.x, `${x.x} önündeki şeker`).toBeGreaterThan(250); } });
  for (const [lamba, ad, p, enAz] of [[8, 'orta', { kor: [0.25, 0.5], tepki: [0.18, 0.4], sapma: 26, duraksama: 0.35 }, 0.9], [8, 'acemi', { kor: [0.35, 0.75], tepki: [0.25, 0.6], sapma: 40, duraksama: 0.6 }, 0.7], [9, 'acemi', { kor: [0.35, 0.75], tepki: [0.25, 0.6], sapma: 40, duraksama: 0.6 }, 0.7]] as [number, string, Insan, number][]) it(`haritayı bilmeyen ${ad} oyuncu kaçışı ${lamba}. lambadan geçer`, () => { let g = 0; for (let s = 1; s <= 100; s++) { const d = baslat(lamba), bot = kacan(d, p, rasgele(s * 7919)); while (d.t < 60 && !d.yakalanma && d.m.x < 12600) { const a = bot.next(); d.adim(a.done ? BOS : a.value!); d.al(); } if (d.m.x >= 12600) g++; } console.log(ad, lamba, '%' + g); expect(g / 100).toBeGreaterThan(enAz); });
  it('son masada Eldiven çekilir ve geri gelmez', () => { const d = baslat(10); Object.assign(d.e, { durum: 'kovala', x: 12400, t: 1 }); Object.assign(d.m, { x: 12660 }); kos(d, 3); expect(d.e.durum).toBe('yok'); expect(d.yakalanma).toBe(0); });
  for (const g of BOLUM5.gecisler) it(`${g.ad}: bardaksız geçilemez`, () => {
    for (let geri = 0; geri <= 60; geri += 6) {
      const d = baslat(0, { bardaklar: [], bulKarayi: [], kacis: 1e9 }); Object.assign(d.m, { x: g.kenar - geri - (g.kenar === g.hedef ? 14 : 0), y: g.y, vx: KOSU, vy: 0, yerde: true });
      for (let t = 0; t < 1.2 && d.durum === 'oyun'; t += 1 / 120) { d.adim({ ...BOS, sag: true, zipla: d.m.vy <= 0 && t < 0.4 }); expect(t > 0.05 && d.m.yerde && d.m.y <= g.hedefY + 6).toBe(false); }
    }
  });
  for (const [ad, b, enUzun, kacis] of [['orta oyuncu', { tepki: [0.1, 0.34], sapma: 18, erken: 0.1, harfler: true }, 90, 0.85], ['acemi', { tepki: [0.18, 0.6], sapma: 34, erken: 0.3, harfler: true }, 170, 0.6]] as [string, Beceri, number, number][]) it(`${ad} takılmadan bitirir`, () => {
    let deneme = 0, gecme = 0, uzun = 0; for (let s = 1; s <= 30; s++) { const d = baslat(), bot = bardakla(d, b, rasgele(s * 7919)); while (d.durum !== 'bitti' && d.t < 400) { const a = bot.next(); d.adim(a.done ? BOS : a.value!); for (const o of d.al()) if (o === 'kovala') deneme++; } expect(d.durum, `tohum ${s} x ${d.m.x.toFixed(0)}`).toBe('bitti'); gecme++; uzun = Math.max(uzun, d.t); }
    console.log(ad, '5. bölüm kaçışı %' + ((100 * gecme) / deneme).toFixed(0), 'en uzun', uzun.toFixed(0)); expect(gecme / deneme).toBeGreaterThan(kacis); expect(uzun).toBeLessThan(enUzun);
  });
});
