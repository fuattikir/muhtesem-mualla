import { describe, expect, it } from 'vitest';
import { BOLUM2 } from '../src/oyun/bolum2';
import { oyna } from '../src/oyun/bot';
import { BOS, Dunya } from '../src/oyun/dunya';
import { KOSU } from '../src/oyun/olcu';

describe('2. bölüm', () => {
  it('otomatik oyuncu ölmeden, altı harfle bitirir', () => {
    const d = new Dunya(BOLUM2), bot = oyna(d, 2), iz: string[] = [];
    while (d.durum !== 'bitti' && d.t < 120) {
      const a = bot.next(); d.adim(a.done ? BOS : a.value!); const o = d.al(); if (o.length) iz.push(`${d.t.toFixed(1)} ${o.join('+')} @${d.m.x.toFixed(0)},${d.m.y.toFixed(0)}`);
      if (d.yakalanma) throw new Error(iz.slice(-9).join('\n'));
    }
    expect(d.durum, `x=${d.m.x.toFixed(0)} y=${d.m.y.toFixed(0)}\n${iz.slice(-6).join('\n')}`).toBe('bitti');
    expect(d.harfler, iz.join('\n')).toEqual([true, true, true, true, true, true]);
    expect(d.bayrak).toBe(BOLUM2.bayraklar.length - 1); expect(d.t).toBeLessThan(90);
  });
  for (const g of BOLUM2.gecisler) it(`${g.ad}: şapkasız ve mendilsiz ${g.arac === 'zipla' ? 'geçilir' : 'geçilemez'}`, () => {
    let gecti = 0, deneme = 0;
    for (let geri = 0; geri <= 60; geri += 4) {
      const d = new Dunya({ ...BOLUM2, yollar: BOLUM2.yollar!.filter((k) => k.tur === 'kopru'), kacis: 1e6 }); Object.assign(d.m, { x: g.kenar - geri - (g.kenar === g.hedef ? 14 : 0), y: g.y, vx: KOSU, vy: 0, yerde: true }); deneme++;
      for (let t = 0; t < 1.2 && d.durum === 'oyun'; t += 1 / 120) { d.adim({ ...BOS, sag: true, zipla: d.m.vy <= 0 && t < 0.4 }); if (t > 0.05 && d.m.yerde && d.m.y <= g.hedefY + 6 && d.m.x + 14 > g.hedef) { gecti++; break; } }
    }
    if (g.arac === 'sapka') expect(gecti).toBe(0); else expect(gecti / deneme).toBeGreaterThan(0.15);
  });
});
