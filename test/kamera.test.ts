import { describe, expect, it } from 'vitest';
import { BOLUM1 } from '../src/oyun/bolum1';
import { EN_GENIS, kadraj, TABAN } from '../src/oyun/kamera';

const bak = (x: number, y: number, yon = 1) => kadraj(BOLUM1.yerler, { x, y, yon });
/** Yüksekliğin ekrandaki yeri: 0 en üst, 1 en alt. */
const ekranda = (y: number, k: { gorus: number; ky: number }) => (y - k.ky) / k.gorus;

describe('kamera', () => {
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
