import { describe, expect, it } from 'vitest';
import cikis from '../public/resim/cikis.json';
import { ADA13, BOLUM13 } from '../src/oyun/bolum13';
import { oyna, yuksel, type Beceri } from '../src/oyun/bot';
import { BOS, Dunya, type Girdi, type Olay } from '../src/oyun/dunya';
import { CIKIS as K } from '../src/oyun/olcu';

const rasgele = (s: number) => () => (s = (s * 16807) % 2147483647) / 2147483647, S = BOLUM13.cikis!, A = ADA13;
const baslat = (bayrak = 0) => { const d = new Dunya(BOLUM13, { bayrak, harfler: [] }); d.adim(BOS); d.al(); return d; };
const kos = (d: Dunya, sn: number, g: Partial<Girdi> | ((d: Dunya) => Partial<Girdi>) = {}) => { const o: Olay[] = []; for (let i = 0; i < sn * 120; i++) { d.adim({ ...BOS, ...(typeof g === 'function' ? g(d) : g) }); o.push(...d.al()); } return o; };
const bas = (d: Dunya) => { d.adim({ ...BOS, sapka: true }); const o = d.al(); d.adim(BOS); return [...o, ...d.al()]; };
const koy = (d: Dunya, x: number, y: number, yon = 1) => { Object.assign(d.m, { x, y, vx: 0, vy: 0, yerde: true, yon }); d.adim(BOS); d.al(); };
const suz = (x: number) => (d: Dunya) => ({ sag: d.m.x < x - 8, sol: d.m.x > x + 8 });
const lamba = (a: { x: number; y: number }) => BOLUM13.bayraklar.findIndex((q) => q.x === a.x + 60 && q.y === a.y);

describe('13. bölüm', () => {
  it('otomatik oyuncu hiç yakalanmadan, altı harfle bitirir; her çember yırtılır', () => {
    const d = new Dunya(BOLUM13), bot = oyna(d, 13), iz: string[] = []; while (d.durum !== 'bitti' && d.t < 130) { const a = bot.next(); d.adim(a.done ? BOS : a.value!); const o = d.al().filter((q) => !/^(kapan|indi|zipla|at$)/.test(q)); if (o.length) iz.push(`${d.t.toFixed(1)} ${o.join('+')} @${d.m.x.toFixed(0)},${d.m.y.toFixed(0)}`); if (d.yakalanma) throw new Error(iz.slice(-12).join('\n')); }
    expect(d.durum, iz.slice(-10).join('\n')).toBe('bitti'); expect(d.harfler).toEqual([true, true, true, true, true, true]); expect(d.bayrak).toBe(BOLUM13.bayraklar.length - 1); expect(d.cikis!.cemberler.every(Boolean)).toBe(true);
  });
  it('orta oyuncu her tohumda bitirir', () => { const b: Beceri = { tepki: [0.16, 0.5], sapma: 28, erken: 0.1, harfler: true }; let kayip = 0; for (let s = 1; s <= 12; s++) { const d = new Dunya(BOLUM13), bot = yuksel(d, b, rasgele(s * 7919)); while (d.durum !== 'bitti' && d.t < 240) { const a = bot.next(); d.adim(a.done ? BOS : a.value!); d.al(); } expect(d.durum, `tohum ${s}, ${d.m.x.toFixed(0)}`).toBe('bitti'); kayip += d.yakalanma; } expect(kayip / 12).toBeLessThan(1.2); });
  it('yol hiç geri dönmez ve hep yukarı çıkar; her adada lamba, her numarada çember vardır', () => { S.omurga.forEach(([x, y], i) => { if (i) { expect(x).toBeGreaterThanOrEqual(S.omurga[i - 1][0]); if (!(x > A.ilk.x && x < A.p2.x)) expect(y, `${x}`).toBeLessThanOrEqual(S.omurga[i - 1][1] + 1); } }); expect(S.cemberler.map((c) => c.no)).toEqual([11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1]); for (const q of BOLUM13.bayraklar) expect(BOLUM13.yerler.some((y) => y.tur === 'zemin' && q.x > y.x && q.x < y.x + y.en && y.y === q.y), `${q.x}`).toBe(true); });

  describe('boşluğa atılan şapkayı biri tutar', () => {
    it('adanın her yerinden atılan şapkayı Eldiven tutar, içinden çıkanı üst adaya fırlatır', () => { for (const [no, a, x2] of [[0, A.dip12, A.ilk], [3 - 1, A.kilicli, A.deniz]] as const) for (const u of [30, 70, 120, 170]) { const d = baslat(no); koy(d, a.x2 - u, a.y); bas(d); const o = kos(d, 2); expect(o, `${no} ${u}`).toContain('avucTuttu'); if (no) { let i = 0; while (i++ < 600 && !(d.cikis!.kapilar[0].acik && d.cikis!.kapilar[0].kalan > 0.5 && d.cikis!.avuc.x > a.x2 + 180)) d.adim(BOS); } expect(bas(d)).toContain('avucAtti'); kos(d, 1.6, suz(x2.x + 60)); expect(d.m.y, `${no} ${u}`).toBe(x2.y); } });
    it('kapalı kılıçlardan geçilmez, düşeni Eldiven tutar', () => { const d = baslat(2); koy(d, A.kilicli.x2 - 60, A.kilicli.y); bas(d); kos(d, 1.6); let i = 0; while (i++ < 600 && !(!d.cikis!.kapilar[0].acik && d.cikis!.kapilar[0].kalan > 0.7)) d.adim(BOS); bas(d); const o = kos(d, 2, suz(A.deniz.x + 60)); expect(o).toContain('avucKurtardi'); expect(d.durum).toBe('oyun'); });
    it('denize atılan şapkayı vapur kaldırır; tepede çıkan karşıya varır, dipte çıkan denize düşer', () => { const c = lamba(A.deniz), dene = (t: number) => { const d = baslat(c); koy(d, A.deniz.x2 + 264, S.deniz.ust - 14); bas(d); let i = 0; while (i++ < 1800 && !(d.cikis!.gemi.yuk && d.cikis!.gemi.t > t)) { d.adim(BOS); d.al(); } expect(d.cikis!.gemi.yuk).toBe(true); bas(d); kos(d, 1.4, suz(A.tezgah.x + 50)); return d.m.y; }; expect(dene(1)).toBe(A.tezgah.y); expect(dene(1.25)).toBe(A.tezgah.y); expect(dene(0.3)).toBeGreaterThan(A.tezgah.y + 100); });
    it('aynaya giren şapka üstteki adaya iner; ikinci ayna yalnız aşağıdayken tutar', () => { const d = baslat(lamba(A.ayna)); koy(d, A.ayna.x2 - 30, A.ayna.y); bas(d); expect(kos(d, 1.6)).toContain('sapkaGecti'); expect(d.s.durum).toBe('yerde'); expect(d.s.y).toBe(A.ayna2.y); const e = baslat(lamba(A.ayna2)); koy(e, A.ayna2.x2 - 34, A.ayna2.y); const q = e.bardak.liste[2]; let i = 0; while (i++ < 900 && !(q.y > A.ayna2.y - 64 && (q.kalan ?? 0) > 0.5 && !q.kayar)) e.adim(BOS); bas(e); expect(kos(e, 1.2)).toContain('sapkaGecti'); });
    it('Karo Kızı şapkanın düştüğü yere kart serer; kart bir süre sonra düşer, üstünde duran varken düşmez', () => { const d = baslat(lamba(A.kart)); koy(d, A.kart.x2 - 40, A.kart.y); bas(d); const o = kos(d, 0.8); expect(o).toContain('kartAtildi'); expect(d.s.durum).toBe('yerde'); const q = d.cikis!.kartlar.find((k) => k.yer.x > 0)!; bas(d); kos(d, 0.9); expect(d.m.y).toBe(q.yer.y); d.cikis!.sokuk.hal = 'bitti'; kos(d, K.kartOmur + 1); expect(d.m.y).toBe(q.yer.y); });
  });

  describe('düşen ölmez', () => {
    it('Eldiven düşeni tutup bastığı son yere koyar', () => { for (const a of [A.ilk, A.kilicli, A.deniz, A.tezgah, A.gece, A.kahve, A.kart, A.mendil]) { const d = baslat(Math.max(1, lamba(a))); koy(d, a.x2 - 20, a.y); d.cikis!.sokuk.hal = 'bitti'; const o = kos(d, 0.9, { sag: true }); o.push(...kos(d, 2.6)); if (a !== A.kahve) expect(o, `${a.no}`).toContain('avucKurtardi'); expect(d.durum).toBe('oyun'); if (a !== A.kahve) { expect(d.m.y, `${a.no}`).toBe(a.y); expect(d.m.x).toBeLessThan(a.x2); } } });
    it('tek tehlike söküktür: duran yakalanır, lambadan sürdürür', () => { const d = baslat(1), o = kos(d, 12); expect(o).toContain('sokukAldi'); expect(o).toContain('dogdu'); });
    it('sökük en çok belli bir uzaklıkta kalır ama lambadan başlayana nefes tanır', () => { for (let i = 1; i < BOLUM13.bayraklar.length; i++) { const d = baslat(i); expect(d.cikis!.yolda - d.cikis!.sokuk.s, `${i}`).toBeGreaterThan(400); expect(kos(d, 2)).not.toContain('sokukAldi'); } });
  });

  describe('tramvay', () => {
    const bin = () => { const d = baslat(lamba(A.durak)); koy(d, S.tramvay.x + 330, S.tramvay.y); const o = kos(d, 0.5); expect(o).toContain('tramKalkti'); return d; };
    it('çatısında duranı da zıplayanı da götürür', () => { const d = bin(); kos(d, 0.9); const u = d.m.x - d.cikis!.tram.yer.x; kos(d, 0.05, { zipla: true }); kos(d, 0.8, {}); expect(Math.abs(d.m.x - d.cikis!.tram.yer.x - u)).toBeLessThan(30); });
    it('top çarpar ama düşürmez; üstünden atlanır', () => { const d = bin(); let o = kos(d, 4); expect(o).toContain('topCarpti'); expect(d.durum).toBe('oyun'); const e = bin(); o = kos(e, 8.4, (w) => ({ zipla: w.cikis!.tram.toplar.some((q) => q.x > w.m.x && q.x - w.m.x < 100) })); expect(o.filter((q) => q === 'topAtladi').length).toBeGreaterThanOrEqual(4); expect(o).not.toContain('topCarpti'); });
    it('toplar arasında inip yeniden zıplamaya yetecek süre vardır', () => { S.tramvay.toplar.forEach((t, i) => { if (i) expect(t - S.tramvay.toplar[i - 1]).toBeGreaterThan(0.85); }); });
  });

  it('Paşa\'nın sırtında yukarı uçulur; kafes yavaşlatır, öldürmez', () => { const d = baslat(lamba(A.dam)); koy(d, A.dam.x2 - 40, A.dam.y); bas(d); expect(kos(d, 1)).toContain('pasaKapti'); expect(bas(d)).toContain('bindi'); const o = kos(d, 9, (w) => ({ sag: Math.sin(w.t * 2) > 0, sol: Math.sin(w.t * 2) < 0 })); expect(o).toContain('atladi'); expect(d.durum).toBe('oyun'); expect(d.m.y).toBe(A.mendil.y); });
  describe('zincir ve tepe', () => {
    const cik = (d: Dunya) => { koy(d, A.tepe.x2 - 40, A.tepe.y); const o: Olay[] = []; for (let i = 0; i < 60 && d.cikis!.son.hal === 'yok'; i++) { const Q = d.cikis!; if (Q.tutan === 'zincir' && S.zincir.tutanlar[Q.zincir.no].kim === 'vapur') { let j = 0; while (j++ < 600 && !(Q.dostYeri(Q.zincir.no).y < S.zincir.tutanlar[Q.zincir.no].y - 40)) d.adim(BOS); } o.push(...bas(d)); o.push(...kos(d, 0.42, (w) => (w.s.durum === 'basta' && w.m.y < S.zincir.tutanlar[6].y ? suz(S.zincir.avuc.x + 78)(w) : {}))); } return o; };
    it('at, çık, at, çık: yedi dost sırayla tutar, avuca varılır', () => { const d = baslat(lamba(A.tepe)), o = cik(d); expect(o.filter((q) => q === 'dostTuttu').length).toBeGreaterThanOrEqual(7); expect(d.cikis!.son.hal).toBe('toplanir'); expect(d.m.y).toBe(S.zincir.avuc.y); });
    it('kulaklarını çözer; şapka ışığa gider, içinden çıkınca bölüm biter', () => { const d = baslat(lamba(A.tepe)); cik(d); const o = kos(d, K.toplan + 0.2); expect(o).toContain('mendilCozuldu'); expect(o).toContain('hazir'); bas(d); expect(kos(d, 1.6)).toContain('isigaVardi'); expect(bas(d)).toContain('bitti'); });
  });
  it('ampullerin çoğu yolun üstündedir, toplayan uğraşmadan yarısından çoğunu bulur', () => { const d = new Dunya(BOLUM13), bot = oyna(d, 13); while (d.durum !== 'bitti' && d.t < 130) { const a = bot.next(); d.adim(a.done ? BOS : a.value!); d.al(); } expect(d.pullar!.sayi / d.pullar!.yerler.length).toBeGreaterThan(0.7); });
  it('kullanılan bütün resimler atlasta vardır', () => { const f = (cikis as unknown as { frames: Record<string, unknown> }).frames; for (const ad of ['avuc0', 'avuc1', 'gemi0', 'gemi1', 'tram0', 'tramM', 'ampulP', 'top13', 'yansi0', 'yansi1', 'agiz13', 'cemberY', 'kagit0', 'kagit1', 'kagit2', 'yayli9', 'testere0', 'testere1', 'simit10', 'bicakY', 'dik00', 'dik02', 'dik10', 'dik12', 'masa13', 'bez13', 'gul13', 'kulak13', 'eldivenK', 'ampul0', 'ampul1', 'cember', 'asma', 'tbebek', 'aybebek', 'kasnak', 'ayDisk', 'ay_acik', 'ay_uyku', 'ay_uf', 'bebek5', 'camDikIc', ...[0, 1, 2].flatMap((i) => [`camDik${i}`, `goz${i}`, `gozYum${i}`, `gozKis${i}`]), ...['kulak', 'goz', 'uzat', 'iki', 'yuz', 'selam', 'ip'].map((a) => `sb_${a}`), ...[12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1].flatMap((i) => [`ada${i}`, `adaU${i}`]), ...S.cemberler.map((c) => `cember${c.no}`)]) expect(ad in f, ad).toBe(true); });
});
