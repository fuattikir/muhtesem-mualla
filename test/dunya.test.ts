import { describe, expect, it } from 'vitest';
import type { Bolum } from '../src/oyun/bolum';
import { BOLUM1 } from '../src/oyun/bolum1';
import { BOS, Dunya, type Girdi } from '../src/oyun/dunya';
import { ADIM } from '../src/oyun/olcu';

const duz = (ek: Partial<Bolum> = {}): Bolum => ({
  ...BOLUM1, yerler: [{ x: -2000, y: 500, en: 6000, boy: 400, tur: 'zemin' }], havuzlar: [], harfler: [],
  bayraklar: [{ x: 0, y: 500 }], kacis: 1e6, bitis: 1e6, ...ek,
});
const g = (ek: Partial<Girdi>): Girdi => ({ ...BOS, ...ek });
const yurut = (d: Dunya, sn: number, girdi: Girdi, her?: () => void) => { for (let t = 0; t < sn; t += ADIM) { d.adim(girdi); her?.(); } };
const bas = (d: Dunya, ne: Partial<Girdi>, taban: Partial<Girdi> = {}) => { d.adim(g({ ...taban, ...ne })); d.adim(g(taban)); };
const hazir = (b = duz()) => { const d = new Dunya(b); yurut(d, 0.2, BOS); d.al(); return d; };

describe('zıplama', () => {
  it('basılı tutunca 104 yükselir', () => {
    const d = hazir(); let tepe = 500;
    yurut(d, 1, g({ zipla: true }), () => (tepe = Math.min(tepe, d.m.y)));
    expect(500 - tepe).toBeGreaterThan(101); expect(500 - tepe).toBeLessThan(107);
  });
  it('kısa basınca belirgin biçimde alçak kalır', () => {
    const d = hazir(); let tepe = 500;
    yurut(d, 0.06, g({ zipla: true })); yurut(d, 1, BOS, () => (tepe = Math.min(tepe, d.m.y)));
    expect(500 - tepe).toBeLessThan(70); expect(500 - tepe).toBeGreaterThan(20);
  });
  it('koşarken yaklaşık 137 uzağa gider', () => {
    const d = hazir(); yurut(d, 0.4, g({ sag: true })); const x = d.m.x;
    d.adim(g({ sag: true, zipla: true })); while (!d.m.yerde) d.adim(g({ sag: true, zipla: true }));
    expect(d.m.x - x).toBeGreaterThan(130); expect(d.m.x - x).toBeLessThan(145);
  });
  it('kenardan düştükten 0,08 sn sonra hâlâ zıplar, 0,2 sn sonra zıplamaz', () => {
    for (const [bekle, olur] of [[0.08, true], [0.2, false]] as const) {
      const d = hazir(duz({ yerler: [{ x: -200, y: 500, en: 300, boy: 400, tur: 'zemin' }] }));
      while (d.m.yerde) d.adim(g({ sag: true }));
      yurut(d, bekle, g({ sag: true })); d.adim(g({ sag: true, zipla: true }));
      expect(d.m.vy < 0).toBe(olur);
    }
  });
  it('yere değmeden az önce basılan zıplama hatırlanır, basılı tutmak ise tekrar zıplatmaz', () => {
    const d = hazir(); bas(d, { zipla: true }); while (d.m.vy < 0 || d.m.y < 480) d.adim(BOS);
    bas(d, { zipla: true }); d.al(); yurut(d, 0.1, BOS); expect(d.al()).toContain('zipla');
    const e = hazir(); yurut(e, 3, g({ zipla: true })); expect(e.al().filter((o) => o === 'zipla')).toHaveLength(1);
  });
});

describe('şapka', () => {
  it('atılınca 210 birimlik yarığın ötesine düşer', () => {
    const d = hazir(); bas(d, { sapka: true }); while (d.s.durum !== 'yerde') d.adim(BOS);
    expect(d.s.x - d.m.x).toBeGreaterThan(290); expect(d.s.x - d.m.x).toBeLessThan(330);
  });
  it('ikinci basışta Mualla şapkanın yerinden 72 yükselir, şapka başına döner', () => {
    const d = hazir(); bas(d, { sapka: true }); while (d.s.durum !== 'yerde') d.adim(BOS);
    const x = d.s.x; bas(d, { sapka: true }); expect(d.m.x).toBeCloseTo(x, 0); expect(d.s.durum).toBe('basta');
    let tepe = 500; yurut(d, 0.8, BOS, () => (tepe = Math.min(tepe, d.m.y)));
    expect(500 - tepe).toBeGreaterThan(69); expect(500 - tepe).toBeLessThan(75);
  });
  it('havadayken de içinden çıkılır; havada yalnızca bir kez atılır, yere değince hak yenilenir', () => {
    const d = hazir(); yurut(d, 0.25, g({ zipla: true })); bas(d, { sapka: true }); yurut(d, 0.15, BOS);
    expect(d.s.durum).toBe('ucuyor'); bas(d, { sapka: true }); expect(d.s.durum).toBe('basta'); expect(d.m.yerde).toBe(false);
    bas(d, { sapka: true }); expect(d.s.durum).toBe('basta');
    while (!d.m.yerde) d.adim(BOS); bas(d, { sapka: true }); expect(d.s.durum).toBe('ucuyor');
  });
  it('ışınlandıktan sonra yere basmadan yeniden atılamaz: yerden atıp havada ikinci kez ışınlanılmaz', () => {
    const d = hazir(); bas(d, { sapka: true }); yurut(d, 0.3, BOS); bas(d, { sapka: true }); expect(d.m.yerde).toBe(false); d.al();
    yurut(d, 0.05, BOS); bas(d, { sapka: true }); expect(d.s.durum).toBe('basta'); expect(d.al()).toContain('atamaz');
    while (!d.m.yerde) d.adim(BOS); yurut(d, 0.2, BOS); bas(d, { sapka: true }); expect(d.s.durum).toBe('ucuyor');
  });
  it('yere değmeden az önce basılan şapka hatırlanır, iner inmez atılır', () => {
    const d = hazir(); bas(d, { sapka: true }); yurut(d, 0.3, BOS); bas(d, { sapka: true }); while (d.m.vy < 0 || d.m.y < 480) d.adim(BOS);
    bas(d, { sapka: true }); expect(d.s.durum).toBe('basta'); yurut(d, 0.12, BOS); expect(d.s.durum).toBe('ucuyor');
  });
  it('boşluğa düşünce ve 4 saniye beklenince kendiliğinden döner', () => {
    const b = duz({ yerler: [{ x: -200, y: 500, en: 260, boy: 400, tur: 'zemin' }] });
    const d = hazir(b); bas(d, { sapka: true }); yurut(d, 2, BOS); expect(d.s.durum).toBe('basta');
    const e = hazir(); bas(e, { sapka: true }); yurut(e, 3.5, BOS); expect(e.s.durum).toBe('yerde'); yurut(e, 1.5, BOS); expect(e.s.durum).toBe('basta');
  });
  it('duvardan sekince Mualla duvarın içinde kalmaz', () => {
    const d = hazir(duz({ yerler: [{ x: -200, y: 500, en: 2000, boy: 400, tur: 'zemin' }, { x: 120, y: 200, en: 300, boy: 300, tur: 'sandik' }] }));
    bas(d, { sapka: true }); yurut(d, 1.2, BOS); bas(d, { sapka: true }); yurut(d, 0.5, g({ sag: true }));
    expect(d.m.x).toBeLessThanOrEqual(106.01);
  });
});

describe('eldiven', () => {
  const havuz = duz({ havuzlar: [{ x: 200, en: 190, golge: 0.45 }] });
  it('şapka başındayken havuza girip duranı yakalar, son bayraktan geri getirir', () => {
    const d = hazir(havuz); while (d.m.x < 290) d.adim(g({ sag: true })); yurut(d, 1, BOS);
    expect(d.al()).toContain('yakalandi'); expect(d.durum).toBe('yakalandi'); yurut(d, 2, BOS);
    expect(d.durum).toBe('oyun'); expect(d.m.x).toBeCloseTo(0, 0);
  });
  it('düz koşanı da yakalar', () => {
    const d = hazir(havuz); yurut(d, 2.2, g({ sag: true })); expect(d.al()).toContain('yakalandi');
  });
  it('şapkayı yoklarken şapkasız geçen Mualla\'ya dokunmaz', () => {
    const d = hazir(havuz); bas(d, { sapka: true }); while (d.e.durum !== 'yoklar') d.adim(BOS);
    expect(d.s.durum).toBe('elde'); while (d.m.x < 430) d.adim(g({ sag: true })); expect(d.al()).not.toContain('yakalandi');
    yurut(d, 5, BOS); expect(d.s.durum).toBe('basta'); expect(d.durum).toBe('oyun');
  });
  it('şapka elindeyken içinden çıkılırsa irkilip kaçar', () => {
    const d = hazir(havuz); bas(d, { sapka: true }); while (d.e.durum !== 'yoklar') d.adim(BOS);
    bas(d, { sapka: true }); expect(d.al()).toContain('irkildi'); expect(d.s.durum).toBe('basta');
    yurut(d, 1.2, g({ sag: true })); expect(d.durum).toBe('oyun');
  });
  it('ışığın dışında duran Mualla\'ya dokunmaz', () => {
    const d = hazir(havuz); while (d.m.x < 210) d.adim(g({ sag: true })); while (d.m.x > 185) d.adim(g({ sol: true })); yurut(d, 3, BOS);
    expect(d.al()).toContain('golge'); expect(d.durum).toBe('oyun'); expect(d.yakalanma).toBe(0);
  });
  it('kaçışta arkadan gelir, atılan şapkayla oyalanır', () => {
    const d = hazir(duz({ kacis: 100 })); while (d.m.x < 300) d.adim(g({ sag: true })); expect(d.e.durum).toBe('kovala');
    d.adim(g({ sol: true })); bas(d, { sapka: true }); let oyalandi = false; yurut(d, 2, g({ sag: true }), () => (oyalandi ||= d.e.durum === 'oyalanir'));
    expect(oyalandi).toBe(true); expect(d.durum).toBe('oyun');
  });
});

describe('dayanıklılık', () => {
  it('ilerle() takılan karede zeminden düşürmez ve zamanı sınırlar', () => {
    const d = hazir(); d.ilerle(5, g({ sag: true })); expect(d.m.y).toBe(500); expect(d.m.x).toBeLessThan(40);
  });
  it('boşluğa düşen Mualla bayraktan geri gelir', () => {
    const d = hazir(duz({ yerler: [{ x: -200, y: 500, en: 300, boy: 400, tur: 'zemin' }] }));
    while (d.durum === 'oyun') d.adim(g({ sag: true })); expect(d.al()).toContain('dustu'); yurut(d, 1.2, BOS); expect(d.durum).toBe('oyun'); expect(d.m.y).toBe(500);
  });
});
