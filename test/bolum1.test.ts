import { describe, expect, it } from 'vitest';
import { BOLUM1 } from '../src/oyun/bolum1';
import { oyna } from '../src/oyun/bot';
import { BOS, Dunya } from '../src/oyun/dunya';
import { KOSU } from '../src/oyun/olcu';

const kenarda = (x: number, y: number) => {
  const d = new Dunya(BOLUM1);
  Object.assign(d.m, { x, y, vx: KOSU, vy: 0, yerde: true });
  return d;
};
const zeminVar = (d: Dunya, hedef: number, y: number) => d.m.yerde && d.m.y <= y + 1 && d.m.x + 14 > hedef;

describe('1. bölüm', () => {
  it('otomatik oyuncu ölmeden, altı harfle bitirir', () => {
    const d = new Dunya(BOLUM1), bot = oyna(d);
    while (d.durum !== 'bitti' && d.t < 150) {
      const a = bot.next(); d.adim(a.done ? BOS : a.value!);
      if (d.yakalanma) throw new Error(`${d.al().slice(-6)} x=${d.m.x.toFixed(0)} y=${d.m.y.toFixed(0)} t=${d.t.toFixed(1)}`);
    }
    expect(d.durum, `x=${d.m.x.toFixed(0)} y=${d.m.y.toFixed(0)}`).toBe('bitti');
    expect(d.harfler.filter(Boolean)).toHaveLength(6);
    expect(d.bayrak).toBe(BOLUM1.bayraklar.length - 1);
    expect(d.t).toBeLessThan(100);
  });

  for (const g of BOLUM1.gecisler) {
    it(`${g.ad}: şapkasız ${g.arac === 'zipla' ? 'geçilir' : 'geçilemez'}`, () => {
      let gecti = 0, deneme = 0;
      for (let geri = 0; geri <= 60; geri += 4) {
        const d = kenarda(g.kenar - geri - (g.kenar === g.hedef ? 14 : 0), g.y); deneme++;
        for (let t = 0; t < 1.2 && d.durum === 'oyun'; t += 1 / 120) {
          d.adim({ ...BOS, sag: true, zipla: d.m.vy <= 0 && t < 0.4 });
          if (t > 0.05 && zeminVar(d, g.hedef, g.hedefY)) { gecti++; break; }
        }
      }
      if (g.arac === 'sapka') expect(gecti).toBe(0); else expect(gecti / deneme).toBeGreaterThan(0.15);
    });
  }

  it('üçüncü ışık havuzundan düz koşarak geçilemez, birincisinden geçilir', () => {
    for (const [i, yakalar] of [[0, false], [2, true]] as const) {
      const h = BOLUM1.havuzlar[i], d = kenarda(h.x - 60, 440); d.e.bekle = 0;
      while (d.m.x < h.x + h.en + 80 && d.durum === 'oyun') d.adim({ ...BOS, sag: true });
      expect(d.durum === 'yakalandi').toBe(yakalar);
    }
  });
});
