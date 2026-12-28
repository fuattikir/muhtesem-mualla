import { describe, expect, it } from 'vitest';
import vapur from '../public/resim/vapur.json';
import { BOLUM10 } from '../src/oyun/bolum10';
import { dalan, oyna, type Beceri } from '../src/oyun/bot';
import { BOS, Dunya, type Girdi, type Olay } from '../src/oyun/dunya';
import { DERIN } from '../src/oyun/olcu';

const rasgele = (s: number) => () => (s = (s * 16807) % 2147483647) / 2147483647, S = BOLUM10.derin!;
const baslat = (bayrak = 0) => { const d = new Dunya(BOLUM10, { bayrak, harfler: [] }); d.adim(BOS); d.al(); return d; };
const kos = (d: Dunya, sn: number, g: Partial<Girdi> | ((d: Dunya) => Partial<Girdi>) = {}) => { const o: Olay[] = []; for (let i = 0; i < sn * 120; i++) { d.adim({ ...BOS, ...(typeof g === 'function' ? g(d) : g) }); o.push(...d.al()); } return o; };
const bas = (d: Dunya) => { d.adim({ ...BOS, sapka: true }); const o = d.al(); d.adim(BOS); return [...o, ...d.al()]; };
const koy = (d: Dunya, x: number, y: number, yerde = true) => Object.assign(d.m, { x, y, vx: 0, vy: 0, yerde });

describe('10. bölüm', () => {
  it('otomatik oyuncu boğulmadan, sele kapılmadan, altı harfle bitirir; suların gelgiti neresinde olursa olsun', () => {
    for (const kay of [0, 90, 210, 330, 450]) { const d = new Dunya(BOLUM10); for (let i = 0; i < kay; i++) d.adim(BOS); const bot = oyna(d, 10), iz: string[] = []; let bos = 0, n = 0;
      while (d.durum !== 'bitti' && d.t < 130) { const a = bot.next(), g = a.done ? BOS : a.value!; d.adim(g); n++; if (!g.sol && !g.sag && !g.zipla && !g.sapka) bos++; const o = d.al(); if (o.length) iz.push(`${d.t.toFixed(1)} ${o.join('+')} @${d.m.x.toFixed(0)},${d.m.y.toFixed(0)}`); if (d.yakalanma) throw new Error(iz.slice(-12).join('\n')); }
      expect(d.durum, iz.slice(-10).join('\n')).toBe('bitti'); expect(d.harfler, `${kay}`).toEqual([true, true, true, true, true, true]); expect(d.bayrak).toBe(BOLUM10.bayraklar.length - 1); expect(bos / n).toBeLessThan(0.25); }
  });
  describe('yüzme', () => {
    it('basılı tutunca durmadan yükselir, bırakınca usulca batar; suda koştuğundan yavaş değildir', () => { const d = baslat(); koy(d, 1100, 300, false); kos(d, 1, { zipla: true }); expect(300 - d.m.y).toBeGreaterThan(170); const y = d.m.y; kos(d, 1.2); expect(d.m.y).toBeGreaterThan(y); expect(d.m.vy).toBeLessThanOrEqual(DERIN.bat + 1); kos(d, 0.6, { sag: true, zipla: true }); expect(d.m.vx).toBeGreaterThan(210); });
    it('kaya yüzmeden aşılamaz, yüzünce aşılır', () => { const d = baslat(); koy(d, 560, 440); d.derin!.kulacT = 0; kos(d, 1.6, { sag: true }); expect(d.m.x).toBeLessThan(632); kos(d, 1.6, { sag: true, zipla: true }); expect(d.m.x).toBeGreaterThan(660); });
    it('yüzeyden sıçrayınca balkona ancak su yükselince çıkılır', () => { for (const yuksek of [false, true]) { const d = baslat(2); if (yuksek) { d.derin!.sular[2].hedef = S.musluklar[0].duzey![1]; kos(d, 1.2); } koy(d, 2560, d.derin!.sular[2].ust + 50, false); kos(d, 3, (q) => ({ sag: true, zipla: q.t % 0.5 < 0.3 })); expect(d.m.y <= -89 && d.m.x > 2640, `${yuksek}`).toBe(yuksek); } });
  });
  describe('nefes', () => {
    it('su altında biter, lambaya döndürür; başı çıkınca, kabarcıkta ve şapkadan çıkınca dolar', () => { const d = baslat(4); koy(d, 4700, 380); expect(kos(d, DERIN.nefes + 0.2)).toContain('nefesBitti'); expect(d.durum).toBe('dustu'); const e = baslat(4); koy(e, 5270, 380); kos(e, DERIN.nefes + 1); expect(e.durum).toBe('oyun'); expect(e.derin!.nefes).toBe(1); const f = baslat(4); koy(f, 4700, 380); kos(f, 7); expect(f.derin!.nefes).toBeLessThan(0.4); bas(f); kos(f, 0.5); expect(bas(f)).toContain('cik'); expect(f.derin!.nefes).toBeGreaterThan(0.95); });
    it('ambarın lambasından ağa tek nefeste, acele etmeden varılır', () => { const yol = 1200 / DERIN.kosu + 2; expect(yol).toBeLessThan(DERIN.nefes); });
    it('balon balığı nefes alır ama öldürmez', () => { const d = baslat(3), q = d.derin!.balonlar[0]; koy(d, q.x, q.y + 30, false); expect(kos(d, 0.1)).toContain('balonDegdi'); expect(d.derin!.nefes).toBeGreaterThan(0.6); expect(d.durum).toBe('oyun'); });
  });
  describe('şapka', () => {
    it('suda yükselir, ızgaradan geçer; Mualla ancak şapkadan çıkarak geçebilir', () => { for (const x of [1730, 1800, 1870, 1930]) { const d = baslat(1); koy(d, x, 380); Object.assign(d.m, { yon: 1 }); bas(d); kos(d, 1.6); expect(d.s.durum, `${x}`).toBe('yerde'); expect(d.s.y, `${x}`).toBeLessThan(175); bas(d); kos(d, 0.2); expect(d.m.y, `${x}`).toBeLessThan(182); } const e = baslat(1); koy(e, 1965, 380); kos(e, 3, { zipla: true }); expect(e.m.y).toBeGreaterThan(270); });
    it('ağdan geçer, öbür yanda çıkılır', () => { for (const [x, y] of [[5620, 330], [5690, 300], [5740, 350]] as const) { const d = baslat(4); koy(d, x, y, false); bas(d); kos(d, 0.9); expect(d.s.x, `${x}`).toBeGreaterThan(5822); bas(d); kos(d, 0.1); expect(d.m.x, `${x}`).toBeGreaterThan(5820); } const k = baslat(7); k.derin!.sel.hal = 'yok'; for (const x of [10140, 10190, 10240]) { k.derin!.sel.hal = 'bitti'; koy(k, x, 40); k.s.durum = 'basta'; k.m.yon = 1; bas(k); kos(k, 1.1); expect(k.s.x, `${x}`).toBeGreaterThan(10350); k.sapkaDon(); } });
    it('görünen musluğa nişan alır; su yükselir, yüzen eşya da onunla kalkar', () => { for (const x of [2230, 2300, 2420, 2500]) { const d = baslat(2), y0 = d.derin!.yuzenler[1].yer.y; koy(d, x, 120, false); d.m.yon = 1; bas(d); expect(kos(d, 0.8), `${x}`).toContain('muslukDondu'); kos(d, 1.4); expect(d.derin!.sular[2].ust).toBe(S.musluklar[0].duzey![1]); expect(d.derin!.yuzenler[1].yer.y).toBeLessThan(y0 - 120); expect(d.s.durum).toBe('basta'); } });
    it('hıçkıran musluğun hıçkırığını tutar: su yüksekte kalır', () => { const d = baslat(5); koy(d, 7560, 40, false); d.m.yon = 1; bas(d); kos(d, 1.6, { zipla: true }); for (let i = 0; i < 12; i++) { kos(d, 0.1); expect(d.derin!.sular[6].ust).toBeLessThan(106); } });
  });
  it('manikaya değen fırlar, zincir sonraki yere ulaştırır; şapkayı yutmaz, geri hapşırır', () => {
    const varis = [[3700, 3860], [3780, 3980], [4400, 4700]]; S.manikalar.slice(0, 3).forEach((M, i) => { const d = baslat(3); koy(d, M.x - 30, M.y + 50, false); const o = kos(d, 2.2, (q) => ({ sag: i === 1 && !!q.derin!.ucus, zipla: i === 0 && !!q.derin!.ucus && q.m.x < 3560 })); expect(o, `${i}`).toContain('manikaCekti'); expect(o, `${i}`).toContain('hapsirdi'); expect(d.m.x, `${i}`).toBeGreaterThan(varis[i][0]); expect(d.m.x, `${i}`).toBeLessThan(varis[i][1]); });
  });
  it('ilk uçuşta zıplaya basan balon balığını aşar; basmayanın kabarcığı patlar ama yüzerek öteki manikaya varır', () => {
    const M = S.manikalar[0], d = baslat(3); koy(d, M.x - 30, M.y + 50, false); const o = kos(d, 1.6); expect(o).toContain('balonDegdi'); expect(d.derin!.ucus).toBeUndefined(); expect(d.durum).toBe('oyun'); expect(d.derin!.nefes).toBeGreaterThan(0.4);
    const yuzer = kos(d, 7, (q) => ({ sag: q.m.x < 3796, zipla: q.m.y > -40 })); expect(yuzer).toContain('manikaCekti'); expect(d.yakalanma).toBe(0);
    for (const gec of [0.02, 0.1, 0.17]) { const e = baslat(3); koy(e, M.x - 30, M.y + 50, false); expect(kos(e, 1.4, (q) => ({ zipla: !!q.derin!.ucus && q.derin!.ucus.t > gec && q.m.x < 3560 })), `${gec}`).not.toContain('balonDegdi'); }
  });
  describe('kaçış', () => {
    it('ipliğin ucundaki tıpa çıkınca sel gelir; duran kapılır, koşan kurtulur; kapılar onu tutar', () => { const d = baslat(6); koy(d, S.tipa - 10, 40); expect(kos(d, 0.3, { sag: true })).toContain('tipaCikti'); expect(kos(d, 4)).toContain('selAldi'); const e = baslat(6); koy(e, 9200, 40); e.derin!.sel = { hal: 'gelir', x: 9050, t: 1, v: 200 }; const o = kos(e, 1, { sag: true }); expect(o).toContain('kapakKapandi'); expect(e.derin!.sel.x).toBeLessThanOrEqual(S.kapaklar[1].x); koy(e, 9900, 40); expect(kos(e, 2.4)).toContain('kapakPatladi'); });
    it('dev manika Mualla’yı köşke çıkarır, sel de biter; bacaya geri düşülmez', () => { const d = baslat(7), D = S.manikalar.at(-1)!; koy(d, D.x - 60, -170); const o = kos(d, 4.5, (q) => ({ sag: q.m.y > -300 && !q.derin!.ucus })); expect(o).toContain('devHapsirdi'); expect(d.derin!.sel.hal).toBe('bitti'); expect(d.m.y).toBe(-1000); kos(d, 1.6, { sag: true }); expect(d.durum).toBe('bitti'); });
  });
  it('her lambadan sürdürülünce bölüm biter', () => { for (let b = 0; b < BOLUM10.bayraklar.length; b++) { const d = baslat(b), bot = dalan(d); while (d.durum !== 'bitti' && d.t < 130) { const a = bot.next(); d.adim(a.done ? BOS : a.value!); d.al(); } expect(d.durum, `lamba ${b}`).toBe('bitti'); expect(d.yakalanma, `lamba ${b}`).toBeLessThan(2); } });
  it('bütün parçaların resmi vardır', () => { const kare = Object.keys(vapur.frames); for (const ad of ['manika0', 'manika1', 'manika2', 'manikaU0', 'manikaU1', 'manikaU2', 'dev0', 'dev1', 'dev2', 'musluk0', 'musluk1', 'musluk2', 'simit10', 'fici10', 'sira10', 'balon0', 'balon1', 'kapak0', 'kapak1', 'sel10', 'tipa10', 'izgara10', 'ag120', 'ag150', 'kabB', 'kasa10', 'kilic10', 'yirtik10', ...S.kaynaklar.flatMap((k) => [`${k.tur}0`, `${k.tur}1`])]) expect(kare).toContain(ad); for (const y of BOLUM10.yerler.filter((q) => q.tur === 'sandik')) expect([y.en, y.boy]).toEqual([70, 56]); });
  for (const [ad, b, enCok] of [['orta oyuncu', { tepki: [0.16, 0.5], sapma: 28, erken: 0.1, harfler: true }, 1.4], ['acemi', { tepki: [0.24, 0.75], sapma: 42, erken: 0.3, harfler: true }, 3]] as [string, Beceri, number][]) it(`${ad} takılmadan bitirir; sel ensesindedir`, () => {
    let kayip = 0, bos = 0, n = 0, yakin = 0, kov = 0; const N = 20; for (let s = 1; s <= N; s++) { const d = new Dunya(BOLUM10), bot = dalan(d, b, rasgele(s * 7919)); while (d.durum !== 'bitti' && d.t < 260) { const a = bot.next(), g = a.done ? BOS : a.value!; d.adim(g); n++; if (!g.sol && !g.sag && !g.zipla && !g.sapka) bos++; kayip += d.al().filter((o) => o === 'dustu').length; const K = d.derin!.sel; if (K.hal === 'gelir' && K.v > 0 && d.durum === 'oyun') { kov++; if (d.m.x - K.x < 185) yakin++; } } expect(d.durum, `tohum ${s} x ${d.m.x.toFixed(0)},${d.m.y.toFixed(0)}`).toBe('bitti'); }
    expect(kayip / N).toBeLessThan(enCok); expect(bos / n).toBeLessThan(0.28); expect(yakin / kov).toBeGreaterThan(0.24);
  });
  it('rastgele basan oyuncu hiçbir yerde kilitlenmez', () => { for (let b = 0; b < BOLUM10.bayraklar.length; b++) for (let s = 1; s <= 3; s++) { const d = baslat(b), r = rasgele(s * 7919 + b * 13); let g: Girdi = BOS, sure = 0; for (let i = 0; i < 20 * 120 && d.durum !== 'bitti'; i++) { if ((sure -= 1 / 120) <= 0) { const v = r(); g = { sol: v < 0.25, sag: v > 0.4, zipla: r() < 0.5, sapka: r() < 0.3 }; sure = 0.1 + r() * 0.5; } d.adim(g); d.al(); expect(Number.isFinite(d.m.x + d.m.y + d.s.x + d.s.y)).toBe(true); expect(d.m.y).toBeLessThan(1300); } } });
  it('kabarcık sütunu içine gireni yukarı taşır; suda şapkadan çıkan torpido gibi fırlar', () => {
    const d = baslat(0), K = BOLUM10.derin!.kaynaklar.find((k) => k.tasir)!; koy(d, K.x, K.y); kos(d, 1.2); expect(d.m.y).toBeLessThan(K.y - 90);
    const e = baslat(0); koy(e, 300, 440); e.m.yon = 1; bas(e); kos(e, 0.9); const x = e.s.x; bas(e); kos(e, 0.35); expect(e.m.x).toBeGreaterThan(x + 90);
  });
  it('sel yolundaki sandığı parçalar; yeniden doğunca sandık yerindedir', () => {
    const d = baslat(6), y = d.yerler.find((q) => q.tur === 'sandik' && q.x === 9070)!; koy(d, 9400, 40); for (const k of d.derin!.kapaklar) k.kapali = k.patladi = true; d.derin!.sel = { hal: 'gelir', x: 9060, t: 1, v: 200 }; const o = kos(d, 0.6); expect(o).toContain('kasaKirildi'); expect(y.x).toBeLessThan(0); d.ikizDustu(); kos(d, 3); expect(y.x).toBe(9070);
  });
});
