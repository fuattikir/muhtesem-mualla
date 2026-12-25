import { describe, expect, it } from 'vitest';
import { BOLUM1 } from '../src/oyun/bolum1';
import { asagiBak, GORUS, ZEMIN_CIZGISI } from '../src/oyun/kamera';

describe('kamera', () => {
  for (const g of BOLUM1.gecisler) {
    it(`${g.ad}: kenarda dururken ineceği yer ekranda görünür`, () => {
      const m = { x: g.kenar - (g.kenar === g.hedef ? 40 : 10), y: g.y, yon: 1 }, ky = asagiBak(BOLUM1.yerler, m) ?? m.y - ZEMIN_CIZGISI;
      expect(g.hedefY - ky).toBeGreaterThan(20); expect(g.hedefY - ky).toBeLessThan(GORUS - 35);
      expect(m.y - ky).toBeGreaterThan(105);
    });
  }
  it('düz yolda ve kenardan uzakta kamera aşağı bakmaz', () => {
    expect(asagiBak(BOLUM1.yerler, { x: 1200, y: 500, yon: 1 })).toBeUndefined();
    expect(asagiBak(BOLUM1.yerler, { x: 3400, y: 150, yon: 1 })).toBeUndefined();
  });
});
