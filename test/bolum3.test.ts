import { describe, expect, it } from 'vitest';
import { BOLUM3 } from '../src/oyun/bolum3';
import { oyna } from '../src/oyun/bot';
import { BOS, Dunya } from '../src/oyun/dunya';
import { KOSU } from '../src/oyun/olcu';

describe('3. bölüm', () => {
  it('otomatik oyuncu ölmeden, altı harfle bitirir', () => {
    const d = new Dunya(BOLUM3), bot = oyna(d, 3), iz: string[] = [];
    while (d.durum !== 'bitti' && d.t < 120) {
      const a = bot.next(); d.adim(a.done ? BOS : a.value!); const o = d.al(); if (o.length) iz.push(`${d.t.toFixed(1)} ${o.join('+')} @${d.m.x.toFixed(0)},${d.m.y.toFixed(0)}`);
      if (d.yakalanma) throw new Error(iz.slice(-9).join('\n'));
    }
    expect(d.durum, `x=${d.m.x.toFixed(0)} y=${d.m.y.toFixed(0)}\n${iz.slice(-6).join('\n')}`).toBe('bitti');
    expect(d.harfler, iz.join('\n')).toEqual([true, true, true, true, true, true]);
    expect(d.bayrak).toBe(BOLUM3.bayraklar.length - 1); expect(d.t).toBeLessThan(100);
  });
  for (const g of BOLUM3.gecisler) it(`${g.ad}: şapkasız ve kuşsuz ${g.arac === 'zipla' ? 'geçilir' : 'geçilemez'}`, () => {
    let gecti = 0, deneme = 0;
    for (let geri = 0; geri <= 60; geri += 4) {
      const d = new Dunya({ ...BOLUM3, kuslar: [], pasa: [], kacis: 1e6 }); Object.assign(d.m, { x: g.kenar - geri - (g.kenar === g.hedef ? 14 : 0), y: g.y, vx: KOSU, vy: 0, yerde: true }); deneme++;
      for (let t = 0; t < 1.2 && d.durum === 'oyun'; t += 1 / 120) { d.adim({ ...BOS, sag: true, zipla: d.m.vy <= 0 && t < 0.4 }); if (t > 0.05 && d.m.yerde && d.m.y <= g.hedefY + 6 && d.m.x + 14 > g.hedef) { gecti++; break; } }
    }
    if (g.arac === 'sapka') expect(gecti).toBe(0); else expect(gecti / deneme).toBeGreaterThan(0.15);
  });
});

/** Tereddüt eden bir insan: kenarda rastgele yerde durur, her karardan önce duraksar, kuş inilecek yere gelince gecikerek basar. */
describe('3. bölümün finali insan hızında geçilir', () => {
  let r = 12345; const rs = (a: number, b: number) => { r = (r * 16807) % 2147483647; return a + (b - a) * (r / 2147483647); };
  const INIS: [number, number][] = [[9690, 9840], [10310, 10460], [10940, 11600]];
  const oyna1 = (tepki: [number, number]) => {
    const d = new Dunya(BOLUM3, { bayrak: 8, harfler: [] }); let t = 0; const adim = (g = {}) => { d.adim({ ...BOS, ...g }); t += 1 / 120; return !d.yakalanma && t < 90; }, bekle = (sn: number) => { for (let i = 0; i < sn * 120; i++) if (!adim()) return false; return true; }, kusta = () => d.kus.tasiyan !== undefined;
    let hedef = 9200 - rs(12, 90);
    for (const [k, [a, b]] of INIS.entries()) {
      while (d.m.yerde && d.m.x < hedef) if (!adim({ sag: true })) return false;
      for (let i = 0; !kusta(); i++) { if (i > 5 || !bekle(rs(...tepki)) || !adim({ sapka: true }) || !adim()) return false; while (d.s.durum === 'ucuyor') if (!adim()) return false; }
      while (kusta() && d.s.x < a + 8) if (!adim()) return false;
      if (!bekle(rs(...tepki)) || !kusta()) return false; adim({ sapka: true }); adim();
      if (k < 2) { while (!d.m.yerde) if (!adim({ sol: d.m.x > b - 14, sag: d.m.x < a + 14 })) return false; hedef = rs(a + 20, b - 12); }
    }
    while (d.durum === 'oyun') if (!adim({ sag: true })) return false; return d.durum === 'bitti';
  };
  for (const [ad, tepki, enAz] of [['orta', [0.35, 0.9], 0.97], ['yavaş', [0.7, 1.6], 0.95]] as [string, [number, number], number][]) it(`${ad} tepkiyle`, () => { let g = 0; for (let i = 0; i < 120; i++) if (oyna1(tepki)) g++; expect(g / 120).toBeGreaterThanOrEqual(enAz); });
});
