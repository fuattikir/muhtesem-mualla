import { describe, expect, it } from 'vitest';
import { KareBekcisi, Saat } from '../src/oyun/saat';

const ADIM_MS = 1000 / 120;
/** Ekran düzenli yenilenir ama tarayıcı saati 1 ms'ye yuvarlar (Safari). Sonuç: her karede atılan adım sayısı. */
function oynat(hz: number, faz: number, sapma: number, sn = 60) {
  const s = new Saat(), adet: number[] = []; let once = Math.floor(faz);
  for (let i = 1; i <= sn * hz; i++) { const t = Math.floor((i * 1000) / (hz * (1 + sapma)) + faz); adet.push(s.adim(t - once)); once = t; }
  return adet;
}

describe('Saat', () => {
  for (const hz of [60, 120]) it(`${hz} karede her kareye eşit adım düşer, saat yuvarlansa da`, () => {
    for (let f = 0; f < 34; f++) for (const sapma of [-2e-4, 0, 2e-4]) {
      const a = oynat(hz, f * 0.49, sapma), bozuk = a.filter((n) => n !== 120 / hz).length;
      expect(bozuk / a.length).toBeLessThan(0.002);
    }
  });
  it('oyunun hızı gerçek zamandan şaşmaz', () => {
    for (const hz of [60, 75, 90, 120, 144]) expect(Math.abs(oynat(hz, 0.3, 0).reduce((x, y) => x + y) - 7200)).toBeLessThan(3);
  });
  it('kaçan karenin süresini bir sonrakinde tamamlar', () => {
    const s = new Saat(); for (let i = 0; i < 60; i++) s.adim(2 * ADIM_MS);
    expect(s.adim(4 * ADIM_MS)).toBe(4); expect(s.adim(2 * ADIM_MS)).toBe(2);
  });
  it('uzun duraklamada en çok 0,1 saniye ilerler ve sonrasında borç bırakmaz', () => {
    const s = new Saat(); expect(s.adim(9000)).toBe(12); expect(s.adim(2 * ADIM_MS)).toBe(2);
  });
});

describe('KareBekcisi', () => {
  const besle = (b: KareBekcisi, sn: number, aralik: (i: number) => number) => { for (let i = 0, t = 0; t < sn * 1000; i++) { const a = aralik(i); t += a; b.olc(a); } };
  it('120 karelik ekran yetişiyorsa dokunmaz', () => { const b = new KareBekcisi(); besle(b, 10, (i) => (i % 50 ? 8 + (i % 3 === 0 ? 1 : 0) : 17)); expect(b.yari).toBe(false); });
  it('120 karelik ekranda kareler kaçıyorsa düzgün 60 kareye iner', () => { const b = new KareBekcisi(); besle(b, 6, (i) => (i % 4 ? 8 : 17)); expect(b.yari).toBe(true); });
  it('60 karelik ekranda kaçan kare hızı 30a düşürmez', () => { const b = new KareBekcisi(); besle(b, 10, (i) => (i % 4 ? 17 : 33)); expect(b.yari).toBe(false); });
  it('açılıştaki tek uzun takılma sayılmaz', () => { const b = new KareBekcisi(); besle(b, 10, (i) => (i === 40 ? 400 : 8)); expect(b.yari).toBe(false); });
});
