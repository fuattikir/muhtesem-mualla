import { describe, expect, it } from 'vitest';
import { numara, NUMARA_SAYISI } from '../src/oyun/bolumler';
import { oyna } from '../src/oyun/bot';
import { BOS, Dunya, type Girdi } from '../src/oyun/dunya';

// Geri dönen, düşen, şapkasını olmadık yere atan oyuncu bölümün dışına çıkamaz, görünmez bir yerde kalamaz.
const adim = (d: Dunya, g: Girdi) => { d.adim(g); d.al(); };
/** Kusursuz oyuncuyla koşul sağlanana kadar oynar. */
const kadar = (no: number, f: (d: Dunya) => boolean) => { const d = new Dunya(numara(no).bolum), bot = oyna(d, no); for (let i = 0; i < 120 * 200 && !f(d); i++) { const a = bot.next(); adim(d, a.done ? BOS : a.value); } expect(f(d)).toBe(true); return d; };

describe('köşe bucak', () => {
  for (let no = 1; no <= NUMARA_SAYISI; no++) it(`${no}. bölümde kameranın gösterdiği yerden çıkılmaz`, () => {
    const B = numara(no).bolum; let t = no * 7919; const r = () => (t = (t * 16807) % 2147483647) / 2147483647;
    for (let lamba = 0; lamba < B.bayraklar.length; lamba++) for (const yon of [-1, 1]) {
      const d = new Dunya(B, { bayrak: lamba, harfler: [] }); let g = BOS; for (let i = 0; i < 120 * 7 && d.durum !== 'bitti'; i++) { if (i % 50 === 0) g = { sol: yon < 0 && r() < 0.9, sag: yon > 0 && r() < 0.9, zipla: r() < 0.5, sapka: false }; adim(d, { ...g, sapka: i % 130 === 0 && r() < 0.4 }); if (d.kule) continue; expect(d.m.x).toBeGreaterThanOrEqual((B.sol ?? 0) - 120.01); expect(d.m.x).toBeLessThanOrEqual(B.en + 106.01); }
    }
  }, 20000);

  for (const kat of [1, 2, 3, 4]) for (const zipla of [false, true]) it(`13: ${kat}. kattan ${zipla ? 'zıplayarak' : 'yürüyerek'} geri dönen söküğün altında kalmaz`, () => {
    const d = kadar(13, (q) => q.cikis!.veda === kat && q.m.yerde && q.cikis!.vedaT > 0.4), C = d.cikis!; let gizli = 0, enUzun = 0;
    for (let i = 0; i < 120 * 14 && d.durum === 'oyun'; i++) { adim(d, { ...BOS, sol: true, zipla: zipla && i % 80 < 30 }); const Q = C.sokuk; gizli = !C.kurtar && (Q.yan ? d.m.x < Q.x : d.m.y > Q.y + 40) ? gizli + 1 / 120 : 0; enUzun = Math.max(enUzun, gizli); }
    expect(enUzun).toBeLessThan(0.6);
  });
  for (const kat of [0, 1, 2, 3, 4]) for (const yon of ['sol', 'sag'] as const) it(`13: ${kat}. lambadan doğar doğmaz ${yon} yana atlayanı Eldiven tutar`, () => {
    const d = new Dunya(numara(13).bolum, { bayrak: kat, harfler: [] }), y0 = d.m.y, K = d.cikis!.s.katlar[kat]; d.m.x = yon === 'sol' ? K.x + 30 : K.x2 - 30; let alt = 0; for (let i = 0; i < 120 * 8 && d.durum === 'oyun'; i++) { adim(d, { ...BOS, [yon]: true, zipla: i < 20 }); alt = Math.max(alt, d.m.y - y0); } expect(alt).toBeLessThan(420);
  });
  it('10: şapka tavanı delip açık denize çıkarmaz', () => {
    for (const lamba of [0, 1, 3]) { const B = numara(10).bolum, d = new Dunya(B, { bayrak: lamba, harfler: [] }); let ust = 1e9, daldi = false; for (let i = 0; i < 120 * 40 && d.durum === 'oyun'; i++) { adim(d, { ...BOS, zipla: i % 30 < 20, sapka: i % 100 < 3 }); const t = B.derin!.tavanlar.find(([a, b]) => d.m.x > a && d.m.x < b); /* bölüm tavanın üstünden dalarak başlar */ if (t && d.m.y > t[2] + 90) daldi = true; if (t && daldi) ust = Math.min(ust, d.m.y - t[2]); } expect(ust).toBeGreaterThan(-300); }
  });
  it('6: dolunayda düğme parlarken basan öbür yana varır, yanlış anda basan ölmez', () => {
    const B = numara(6).bolum; for (const no of [0, 1]) for (let der = -180; der < 180; der += 10) {
      const d = new Dunya(B, { bayrak: 5, harfler: [] }), H = d.halka, q = H.dolunaylar[no]; H.tut({ tur: 'dolunay', no, fi: (der * Math.PI) / 180 - q.a - q.d.hiz * 0.25, t: 0 }); d.m.yon = 1; for (let i = 0; i < 30; i++) adim(d, BOS); const parlak = H.iyiAn; let son = '', birakti = false;
      for (let i = 0; i < 120 * 6 && !son; i++) { adim(d, { ...BOS, zipla: i < 20 }); if (!H.el) birakti = true; if (!birakti) continue; if (H.el) son = H.el.tur === 'dolunay' && H.el.no === no ? 'aynı ay' : 'geçti'; else if (d.m.yerde) son = d.m.x > q.d.x ? 'geçti' : 'geri'; else if (d.durum !== 'oyun') son = 'öldü'; }
      expect(son).not.toBe('öldü'); if (parlak) expect(son).toBe('geçti');
    }
  });
});
