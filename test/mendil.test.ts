import { describe, expect, it } from 'vitest';
import type { Bolum, Yol } from '../src/oyun/bolum';
import { BOLUM1 } from '../src/oyun/bolum1';
import { BOS, Dunya, yolY, type Girdi } from '../src/oyun/dunya';
import { ADIM, KAY, KOSU, YAY } from '../src/oyun/olcu';

const ac = (yollar: Yol[], x: number, y: number) => {
  const b: Bolum = { ...BOLUM1, yerler: [{ x: -500, y: 300, en: 500, boy: 400, tur: 'zemin' }, { x: 400, y: 500, en: 900, boy: 200, tur: 'zemin' }], yollar, havuzlar: [], harfler: [], bayraklar: [{ x, y }], kacis: 1e6, bitis: 1e6 };
  return new Dunya(b);
};
const yurut = (d: Dunya, sn: number, g: Partial<Girdi>, her?: () => boolean | void) => { for (let t = 0; t < sn; t += ADIM) { d.adim({ ...BOS, ...g }); if (her?.()) return; } };
const SELALE: Yol = { tur: 'kayak', x: 0, y: 300, x2: 400, y2: 500 }, KOPRU: Yol = { tur: 'kopru', x: 0, y: 300, x2: 400, y2: 300, sark: 40 }, YAYLI: Yol = { tur: 'yay', x: 100, y: 400, x2: 220, y2: 400 };

describe('mendil şelalesi', () => {
  it('tuşa basmadan aşağı kaydırır, koşudan hızlıdır, zemine kesintisiz bağlanır', () => {
    const d = ac([SELALE], -20, 300); let kaydi = false, havada = 0, enHizli = 0;
    yurut(d, 0.25, { sag: true }); yurut(d, 3, {}, () => { if (d.kayiyor) kaydi = true; if (!d.m.yerde) havada++; enHizli = Math.max(enHizli, d.m.vx); });
    expect(kaydi).toBe(true); expect(havada).toBe(0); expect(enHizli).toBeGreaterThan(KOSU + 100); expect(d.m.y).toBe(500); expect(d.m.x).toBeGreaterThan(400); expect(d.al()).not.toContain('indi');
  });
  it('yukarı tırmanılmaz, ama ters yöne basınca yavaşlar', () => {
    const d = ac([SELALE], 440, 500); yurut(d, 2, { sol: true }); expect(d.m.x).toBeGreaterThan(380); expect(d.m.y).toBeGreaterThan(485);
    const e = ac([SELALE], -10, 300); yurut(e, 0.15, { sag: true }); yurut(e, 0.6, { sol: true }); expect(e.m.vx).toBeLessThanOrEqual(KAY.yavas + 1); expect(e.m.vx).toBeGreaterThan(0);
  });
  it('kayarken zıplayınca hızını korur', () => {
    const d = ac([SELALE], -10, 300); yurut(d, 3, { sag: true }, () => d.m.x > 330); const x = d.m.x; yurut(d, 2, { sag: true, zipla: true }, () => d.m.yerde && d.m.x > x + 30); expect(d.m.x - x).toBeGreaterThan(200);
  });
  it('şapka şelaleden aşağı kayar', () => {
    const d = ac([SELALE], -200, 300); yurut(d, 0.05, {}); d.adim({ ...BOS, sapka: true }); let kaydi = 0, once = 0;
    yurut(d, 2, {}, () => { if (d.s.durum === 'ucuyor' && d.s.x > 20 && Math.abs(d.s.y - yolY(d.yollar[0], d.s.x)) < 0.5 && d.s.x > once) kaydi++; once = d.s.x; }); expect(kaydi).toBeGreaterThan(20);
  });
});

describe('gergin mendil', () => {
  const tepe = (g: Partial<Girdi>) => { const d = ac([YAYLI], 160, 300); Object.assign(d.m, { y: 330, vy: 0, yerde: false }); let enUst = 999, sekti = false; yurut(d, 1.2, g, () => { if (d.al().some((o) => o === 'sekti' || o === 'yaySekti')) { sekti = true; } if (sekti) enUst = Math.min(enUst, d.m.y); }); return 400 - enUst; };
  it('kendiliğinden zıplatır, zıpla basılıyken daha da yükseğe', () => {
    expect(tepe({})).toBeGreaterThan(YAY.kucuk - 8); expect(tepe({})).toBeLessThan(YAY.kucuk + 8);
    expect(tepe({ zipla: true })).toBeGreaterThan(YAY.buyuk - 10);
  });
  it('sekince şapka yeniden atılabilir', () => { const d = ac([YAYLI], 160, 300); Object.assign(d.m, { y: 330, yerde: false }); yurut(d, 0.6, {}, () => d.m.vy < -300); expect(d.sapkaHazir).toBe(true); });
  it('üstüne düşen şapkayı havaya fırlatır', () => {
    const d = ac([YAYLI], -160, 300); d.adim({ ...BOS, sapka: true }); let sekti = false, enUst = 999; yurut(d, 2, {}, () => { if (d.al().includes('sapkaSekti')) sekti = true; if (sekti && d.s.durum === 'ucuyor') enUst = Math.min(enUst, d.s.y); }); expect(sekti).toBe(true); expect(400 - enUst).toBeGreaterThan(150);
  });
});

describe('asma köprü', () => {
  it('ağırlıkla esner, üstünden kesintisiz yürünür', () => {
    const d = ac([KOPRU], -30, 300), k = d.yollar[0]; let enCok = 0, havada = 0; d.yerler[1].y = 300; d.yerler[1].x = 400;
    yurut(d, 3, { sag: true }, () => { enCok = Math.max(enCok, k.z); if (!d.m.yerde) havada++; }); expect(enCok).toBeGreaterThan(8); expect(havada).toBe(0); expect(d.m.x).toBeGreaterThan(420); expect(d.m.y).toBe(300);
  });
});
