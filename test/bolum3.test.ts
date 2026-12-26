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

/** İnsan gibi pilot: kararını ancak arada bir verir, hedefi de biraz şaşırır. */
export function ucur(d: Dunya, r: () => number, tepki: [number, number], sapma: number) {
  let tut = false, bekle = 0, hedef = 0, son = -1; const u = d.ucus;
  while (u.aktif && d.durum === 'oyun') {
    const m = d.m, on = u.aktif.engeller.filter((e) => e.x + e.en > m.x - 30), x = on[0]?.x ?? 0, k = on.filter((e) => e.x === x), b = k.find((e) => e.tur === 'baca'), f = k.find((e) => e.tur === 'kafes');
    if (x !== son) { son = x; hedef = (b && f ? (b.y + f.y) / 2 + 16 : b ? b.y - 74 : f ? f.y + 108 : 190) + (r() - 0.5) * 2 * sapma; }
    if ((bekle -= 1 / 120) <= 0) { tut = m.y + m.vy * 0.2 > hedef; bekle = tepki[0] + r() * (tepki[1] - tepki[0]); }
    d.adim({ ...BOS, zipla: tut });
  }
  return d.durum === 'oyun';
}
describe('Paşa\'nın sırtında uçuş', () => {
  const baslat = (i: number, lamba: number) => { const d = new Dunya(BOLUM3, { bayrak: lamba, harfler: [] }); Object.assign(d.m, { x: i ? 9300 : 6590, y: 230 }); d.ucus.basla(i); return d; };
  const rasgele = (s: number) => () => (s = (s * 16807) % 2147483647) / 2147483647;
  it('basılı tutunca yükselir, bırakınca alçalır', () => { const d = baslat(0, 6), y = d.m.y; for (let i = 0; i < 60; i++) d.adim({ ...BOS, zipla: true }); const ust = d.m.y; expect(ust).toBeLessThan(y - 60); for (let i = 0; i < 80; i++) d.adim(BOS); expect(d.m.y).toBeGreaterThan(ust + 40); });
  it('engele çarpınca düşürmez, sersemletir; Eldiven yaklaşır', () => { const d = baslat(1, 7), o: string[] = []; for (let i = 0; i < 400 && !o.includes('carpti'); i++) { d.adim(BOS); o.push(...d.al()); } expect(o).toContain('carpti'); expect(d.durum).toBe('oyun'); expect(d.ucus.ara).toBeLessThan(230); });
  it('hiç yükselmeyen Eldiven\'e yakalanır', () => { const d = baslat(1, 7); for (let i = 0; i < 120 * 14 && d.durum === 'oyun'; i++) d.adim(BOS); expect(d.durum).toBe('yakalandi'); });
  it('susamların hepsi güvenli yoldadır', () => { for (const s of BOLUM3.ucuslar!) for (const [x, y] of s.susam) for (const e of s.engeller) if (x > e.x - 10 && x < e.x + e.en + 10) { if (e.tur === 'baca') expect(y).toBeLessThan(e.y - 30); else expect(y).toBeGreaterThan(e.y + 30); } });
  it('uçuştaki harflerin çevresi boştur, susamla karışmaz', () => { for (const h of BOLUM3.harfler.slice(4)) for (const s of BOLUM3.ucuslar!) for (const [x, y] of s.susam) expect(Math.hypot(x - h.x, y - h.y), `${h.harf} ${h.x}`).toBeGreaterThan(60); });
  it('uçuştaki harfi, yolu izleyen acemi de alır', () => { for (const i of [0, 1]) { let g = 0, n = 0; const r = rasgele(41); for (let k = 0; k < 200; k++) { const d = baslat(i, i ? 7 : 6); ucur(d, r, [0.14, 0.42], 40); if (d.m.x > BOLUM3.harfler[4 + i].x + 60) { n++; if (d.harfler[4 + i]) g++; } } console.log('uçuş harfi', i + 5, 'alma %' + ((100 * g) / n).toFixed(0), n); expect(g / n).toBeGreaterThan(0.85); } });
  for (const [ad, tepki, sapma, i, enAz, enCok] of [['ilk uçuş, acemi', [0.12, 0.38], 34, 0, 1, 1], ['Eldiven\'li uçuş, orta oyuncu', [0.08, 0.26], 24, 1, 0.75, 1], ['Eldiven\'li uçuş, acemi', [0.14, 0.42], 40, 1, 0.35, 0.95]] as [string, [number, number], number, number, number, number][])
    it(ad, () => { let g = 0, c = 0; const r = rasgele(77); for (let n = 0; n < 200; n++) { const d = baslat(i, i ? 7 : 6); if (ucur(d, r, tepki, sapma)) g++; c += d.ucus.carpma; } console.log(ad, 'geçme %' + (g / 2).toFixed(0), 'uçuş başına çarpma', (c / 200).toFixed(1)); expect(g / 200).toBeGreaterThanOrEqual(enAz); expect(g / 200).toBeLessThanOrEqual(enCok); });
});
