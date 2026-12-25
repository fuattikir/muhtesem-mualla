import { describe, expect, it } from 'vitest';
import type { Bolum, Kus, PasaSahnesi, Simit } from '../src/oyun/bolum';
import { BOLUM1 } from '../src/oyun/bolum1';
import { BOS, Dunya, type Girdi } from '../src/oyun/dunya';
import { UcusYolu } from '../src/oyun/kus';
import { ADIM, KUS } from '../src/oyun/olcu';

const ac = (o: { kuslar?: Kus[]; pasa?: PasaSahnesi[]; simitler?: Simit[]; havuzlar?: Bolum['havuzlar'] }, x = 0) => new Dunya({ ...BOLUM1, yerler: [{ x: -500, y: 500, en: 900, boy: 300, tur: 'zemin' }, { x: 900, y: 500, en: 900, boy: 300, tur: 'zemin' }], harfler: [], havuzlar: [], bayraklar: [{ x, y: 500 }], kacis: 1e6, bitis: 1e6, ...o });
const yurut = (d: Dunya, sn: number, g: Partial<Girdi> = {}, dur?: () => boolean) => { for (let t = 0; t < sn; t += ADIM) { d.adim({ ...BOS, ...g }); if (dur?.()) return t; } return sn; };
const KUS1: Kus = { yol: [[200, 440], [500, 300], [1000, 400]] };
const at = (d: Dunya) => { d.adim({ ...BOS, sapka: true }); d.adim(BOS); };

describe('kuşlar', () => {
  it('uçuş yolu bütün noktalardan geçer, hızı düzgündür', () => {
    const y = new UcusYolu([[0, 0], [100, -80], [260, 40]]); expect(y.at(0)).toEqual({ x: 0, y: 0 }); expect(y.at(1e9)).toEqual({ x: 260, y: 40 }); expect(y.nokta.some((p) => Math.hypot(p.x - 100, p.y + 80) < 1)).toBe(true);
    let enCok = 0, once = y.at(0); for (let u = 5; u < y.boy; u += 5) { const p = y.at(u); enCok = Math.max(enCok, Math.hypot(p.x - once.x, p.y - once.y)); once = p; } expect(enCok).toBeLessThan(5.6);
  });
  it('yakınına atılan şapkayı kapar, düğmeye basınca Mualla kuşun olduğu yerden çıkar', () => {
    const d = ac({ kuslar: [KUS1] }); yurut(d, 0.1); at(d); yurut(d, 2, {}, () => d.s.durum === 'kusta'); expect(d.kus.tasiyan).toBe(d.kus.liste[0]);
    yurut(d, 9, {}, () => d.s.x > 950); const { x, y } = d.s; at(d); expect(Math.hypot(d.m.x - x, d.m.y - y)).toBeLessThan(12); expect(d.s.durum).toBe('basta'); yurut(d, 0.05); expect(d.kus.liste[0].durum).toBe('doner'); expect(d.al()).toContain('kusUrktu');
  });
  it('kuştan çıkınca şapka havada bir kez daha atılabilir, yerdeki şapkadan çıkınca atılamaz', () => {
    const d = ac({ kuslar: [KUS1] }); yurut(d, 0.1); at(d); yurut(d, 2, {}, () => d.s.durum === 'kusta'); yurut(d, 0.8); at(d); expect(d.m.yerde).toBe(false); expect(d.sapkaHazir).toBe(true); at(d); expect(d.s.durum).toBe('ucuyor');
    const e = ac({}); yurut(e, 0.1); at(e); yurut(e, 2, {}, () => e.s.durum === 'yerde'); at(e); expect(e.sapkaHazir).toBe(false);
  });
  it('alınmayan şapka Mualla\'ya döner, kuş tüneğine gider', () => { const d = ac({ kuslar: [KUS1] }); yurut(d, 0.1); at(d); yurut(d, 12); expect(d.s.durum).toBe('basta'); expect(d.kus.liste[0].durum).toBe('bekler'); });
  it('şapkası kuştayken yavaş süzülür', () => {
    const dus = (kuslu: boolean) => { const d = ac({ kuslar: kuslu ? [{ yol: [[200, 440], [260, 420], [320, 440]] }] : [] }); yurut(d, 0.1); at(d); yurut(d, 2, {}, () => d.s.durum !== 'ucuyor'); Object.assign(d.m, { x: 650, y: 100, vy: 0, yerde: false }); yurut(d, 1.2); return d.m.y - 100; };
    expect(dus(true)).toBeLessThan(KUS.suzulme * 1.3); expect(dus(false)).toBeGreaterThan(400);
  });
  it('ışıkta uçan kuşun elinden şapkayı Eldiven alır', () => { const d = ac({ kuslar: [{ yol: [[200, 440], [300, 420], [700, 420]], hiz: 90 }], havuzlar: [{ x: 280, en: 160, golge: 0.2 }] }); d.e.bekle = 0; yurut(d, 0.1); at(d); let o: string[] = []; yurut(d, 6, {}, () => { o = o.concat(d.al()); return o.includes('elBuldu'); }); expect(o).toContain('elBuldu'); expect(d.s.durum).toBe('elde'); });
});

describe('Paşa', () => {
  const P: PasaSahnesi[] = [{ bolge: [100, 380], ev: { x: 300, y: 440 }, gotur: { x: 340, y: 200 } }];
  it('bölgeye girenin başından şapkayı kapıp bildiği yere götürür', () => { const d = ac({ pasa: P }); yurut(d, 0.8, { sag: true }); yurut(d, 3, {}, () => d.kus.pasa!.durum === 'tutar'); expect(d.s.durum).toBe('kusta'); at(d); expect(d.m.y).toBeLessThan(260); expect(d.s.durum).toBe('basta'); });
  it('simide dokununca simidin gittiği yere uçar', () => { const d = ac({ pasa: P, simitler: [{ x: 350, y: 440, hedef: { x: 980, y: 300 } }] }); yurut(d, 0.7, { sag: true }); yurut(d, 3, {}, () => d.kus.pasa!.durum === 'tutar'); yurut(d, 1.2, { sag: true }, () => d.kus.simitler[0].durum !== 'asili'); yurut(d, 5, {}, () => d.kus.pasa!.x > 975); at(d); expect(d.m.x).toBeGreaterThan(960); });
  it('Mualla başından fırlayınca bir an donakalır, sonra uçar', () => { const d = ac({ pasa: [...P, { bolge: [900, 1200], ev: { x: 1000, y: 300 }, gotur: { x: 1000, y: 300 } }] }); yurut(d, 0.8, { sag: true }); yurut(d, 3, {}, () => d.kus.pasa!.durum === 'tutar'); const { x, y } = d.kus.pasa!; expect(d.s.y).toBeLessThan(y); at(d); d.m.x = 700; yurut(d, 0.35); expect(Math.hypot(d.kus.pasa!.x - x, d.kus.pasa!.y - y)).toBeLessThan(1); yurut(d, 0.8); expect(Math.abs(d.kus.pasa!.x - x)).toBeGreaterThan(30); });
  it('şapka sahibine dönünce hemen yeniden kapmaz', () => { const d = ac({ pasa: P }); yurut(d, 0.8, { sag: true }); yurut(d, 3, {}, () => d.kus.pasa!.durum === 'tutar'); at(d); yurut(d, 1.2); expect(d.s.durum).toBe('basta'); });
});
