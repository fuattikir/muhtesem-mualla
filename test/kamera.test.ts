import { describe, expect, it } from 'vitest';
import { BOLUM1 } from '../src/oyun/bolum1';
import { BOLUM3 } from '../src/oyun/bolum3';
import { oyna } from '../src/oyun/bot';
import { BOS, Dunya } from '../src/oyun/dunya';
import { EN_GENIS, izlenen, kadraj, kusGorus, kusSol, TABAN } from '../src/oyun/kamera';

const bak = (x: number, y: number, yon = 1) => kadraj(BOLUM1.yerler, { x, y, yon });
/** Yüksekliğin ekrandaki yeri: 0 en üst, 1 en alt. */
const ekranda = (y: number, k: { gorus: number; ky: number }) => (y - k.ky) / k.gorus;

describe('kamera', () => {
  it('Paşa molada şapkayı kapınca geride kalmış simide dönmez', () => {
    const d = new Dunya(BOLUM3, { bayrak: 6, harfler: [] }); Object.assign(d.kus.simitler[0], { ...BOLUM3.simitler![0].hedef, durum: 'kondu' });
    d.m.x = 6240; let gordu = 0;
    for (let i = 0; i < 600; i++) { d.adim(BOS); const h = izlenen(d); if (h) { gordu++; expect(Math.abs(h.x - d.m.x)).toBeLessThan(400); } } expect(gordu).toBeGreaterThan(100);
  });
  for (const [ad, oran, uzak] of [['telefon', 2.17, 1000], ['tablet', 1.44, 620]] as const) it(`kuş şapkayı götürürken Mualla hep ekrandadır, ${uzak} birime kadar şapka da (${ad})`, () => {
    for (let u = -1400; u <= 1400; u += 20) { const g = kusGorus(0, u, oran), en = g * oran, x = kusSol(0, u, en); expect(-x).toBeGreaterThan(en * 0.08); expect(-x).toBeLessThan(en * 0.92); if (Math.abs(u) <= uzak) { expect(u - x).toBeGreaterThan(30); expect(u - x).toBeLessThan(en - 30); } }
  });
  it('3. bölüm boyunca izlediği şey yerinden sıçramaz', () => {
    const d = new Dunya(BOLUM3), bot = oyna(d, 3); let once: { x: number; y: number } | undefined;
    while (d.durum !== 'bitti' && d.t < 120) { const a = bot.next(); d.adim(a.done ? BOS : a.value!); const h = izlenen(d), y = h && { x: h.x, y: h.y }; if (y) expect(Math.abs(y.x - d.m.x)).toBeLessThan(1100); if (y && once) expect(Math.hypot(y.x - once.x, y.y - once.y)).toBeLessThan(700); once = y; }
  });
  for (const g of BOLUM1.gecisler) {
    it(`${g.ad}: kenarda dururken ineceği yer düğmelerin üstünde görünür`, () => {
      const k = bak(g.kenar - (g.kenar === g.hedef ? 40 : 10), g.y);
      expect(ekranda(g.hedefY, k)).toBeGreaterThan(0.05); expect(ekranda(g.hedefY, k)).toBeLessThan(0.79);
      expect(ekranda(g.y - 104, k)).toBeGreaterThan(0); // şapkası taşmaz
    });
  }
  it('yüksek raftan bakınca hem ilk kart hem en alttaki zemin görünür', () => {
    const k = bak(3640, 150); expect(ekranda(270, k)).toBeLessThan(0.6); expect(ekranda(440, k)).toBeLessThan(0.88); expect(k.gorus).toBeGreaterThan(TABAN + 80);
  });
  it('düz yolda yakın kalır, hiçbir yerde en geniş kadrajı aşmaz', () => {
    expect(bak(1200, 500)).toMatchObject({ gorus: TABAN, genis: false }); expect(bak(3400, 150).genis).toBe(false);
    for (const y of BOLUM1.yerler) for (const yon of [1, -1]) for (let x = y.x; x <= y.x + y.en; x += 20) { const k = bak(x, y.y, yon); expect(k.gorus).toBeLessThanOrEqual(EN_GENIS); expect(ekranda(y.y - 104, k)).toBeGreaterThan(0); }
  });
});
