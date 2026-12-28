import { describe, expect, it } from 'vitest';
import kilic from '../public/resim/kilic.json';
import kutu from '../public/resim/kutu.json';
import vapur from '../public/resim/vapur.json';
import { BOLUM9 } from '../src/oyun/bolum9';
import { BOLUM10 } from '../src/oyun/bolum10';
import { BOLUM11 } from '../src/oyun/bolum11';
import type { Bolum } from '../src/oyun/bolum';
import { oyna } from '../src/oyun/bot';
import { BOS, Dunya, type Girdi } from '../src/oyun/dunya';
import { BOY } from '../src/oyun/olcu';
import { TEMA } from '../src/sahne/tema';

const baslat = (b: Bolum, bayrak = 1) => { const d = new Dunya(b, { bayrak, harfler: [] }); d.adim(BOS); d.al(); return d; };
const koy = (d: Dunya, x: number, y: number) => Object.assign(d.m, { x, y, vx: 0, vy: 0, yerde: true, yon: 1 });
const kos = (d: Dunya, sn: number, g: Partial<Girdi> = {}) => { for (let i = 0; i < sn * 120; i++) d.adim({ ...BOS, ...g }); };

describe('yolu gösteren pullar', () => {
  it('Mualla değince de atılan şapka değince de toplanır', () => {
    const d = baslat(BOLUM11, 3), P = d.pullar!; koy(d, 4290, 250); d.adim({ ...BOS, sapka: true }); kos(d, 0.5); expect(P.yerler.filter(([x], i) => x > 4330 && x < 4490 && P.alindi[i]).length).toBeGreaterThan(1); expect(d.m.x).toBeCloseTo(4290, 0);
    const e = baslat(BOLUM9), j = e.pullar!.yerler.findIndex(([x]) => x === 1960), [x, y] = e.pullar!.yerler[j]; koy(e, x, 282); expect(Math.abs(y + BOY / 2 - 282)).toBeLessThan(20); e.adim(BOS); expect(e.pullar!.alindi[j]).toBe(true); expect(e.al()).toContain('pul');
  });
  it('düşünce yalnız son lambadan ötekiler geri gelir', () => { const d = baslat(BOLUM9, 3), P = d.pullar!; P.alindi.fill(true); d.ikizDustu(); kos(d, 3); const x = BOLUM9.bayraklar[3].x; expect(P.yerler.every(([a], i) => P.alindi[i] === a < x)).toBe(true); });
  for (const [no, b, kare] of [[9, BOLUM9, kutu], [10, BOLUM10, vapur], [11, BOLUM11, kilic]] as const) {
    it(`${no}. bölümde yolundan giden neredeyse hepsini toplar; hiçbiri harfe binmez`, () => {
      const d = new Dunya(b), bot = oyna(d, no); while (d.durum !== 'bitti' && d.t < 120) { const a = bot.next(); d.adim(a.done ? BOS : a.value!); d.al(); } const P = d.pullar!; expect(P.alindi.filter(Boolean).length / P.alindi.length).toBeGreaterThan(0.88);
      for (const [x, y] of P.yerler) for (const h of b.harfler) expect(Math.hypot(h.x - x, h.y - y), `${h.harf} ${x}`).toBeGreaterThan(28);
      for (const ad of TEMA[no].pul!) expect(Object.keys(kare.frames)).toContain(ad.split(':')[1]);
    });
  }
});
