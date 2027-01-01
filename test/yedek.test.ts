import { describe, expect, it } from 'vitest';
import { Defter, type Kayit } from '../src/kayit';
import { numara } from '../src/oyun/bolumler';
import { kodOku, kodYaz } from '../src/yedek';

const depo = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) }; };
let t = 7; const r = () => (t = (t * 16807) % 2147483647) / 2147483647, harf = () => Array.from({ length: 6 }, () => r() < 0.6);
const rastgele = (): Kayit => ({ surum: 1, ilerleme: { bolum: 1 + Math.floor(r() * 13), bayrak: Math.floor(r() * 20), harfler: harf(), yapi: 1 + Math.floor(r() * 2) }, biten: Object.fromEntries(Array.from({ length: 13 }, (_, i) => i + 1).filter(() => r() < 0.7).map((no) => [no, harf()])), acilis: r() < 0.5, sifir: r() < 0.5, muzik: 80, efekt: 80 });

describe('kayıt bileti', () => {
  it('koda yazılan kayıt aynen okunur, kod hep 28 işarettir', () => { for (let i = 0; i < 300; i++) { const { surum: _, muzik: _m, efekt: _e, ...k } = rastgele(), kod = kodYaz(k); expect(kod).toMatch(/^([0-9A-HJKMNP-TV-Z]{4}-){6}[0-9A-HJKMNP-TV-Z]{4}$/); expect(kodOku(kod)).toEqual(k); } });
  it('bütün bölümlerin lambaları koda sığar', () => { for (let no = 1; no <= 13; no++) expect(numara(no).bolum.bayraklar.length).toBeLessThanOrEqual(32); });
  it('küçük harfle, boşlukla, karışan harflerle ya da mesajın içinde de okunur', () => {
    for (let i = 0; i < 40; i++) { const k = rastgele(), kod = kodYaz(k), ne = kodOku(kod)!; for (const s of [kod.toLowerCase(), kod.replace(/-/g, ''), kod.replace(/-/g, ' '), ` ${kod}\n`, kod.replace(/0/g, 'O').replace(/1/g, 'I'), kod.toLowerCase().replace(/0/g, 'o').replace(/1/g, 'ı'), `Mualla'daki kayıt biletim: ${kod} Oyun: https://ornek.com/oyun/`]) expect(kodOku(s), s).toEqual(ne); }
  });
  it('bir işareti yanlış ya da yeri değişmiş kod kabul edilmez', () => { let kabul = 0; for (let i = 0; i < 400; i++) { const k = kodYaz(rastgele()).replace(/-/g, ''), y = Math.floor(r() * 28), h = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'[Math.floor(r() * 32)]; if (h !== k[y] && kodOku(k.slice(0, y) + h + k.slice(y + 1))) kabul++; if (y < 27 && k[y] !== k[y + 1] && kodOku(k.slice(0, y) + k[y + 1] + k[y] + k.slice(y + 2))) kabul++; } expect(kabul).toBe(0); for (const s of ['', 'merhaba', '0000-0000-0000-0000-0000-0000-0000', 'https://ornek.com']) expect(kodOku(s)).toBeUndefined(); });
  it('birleşince iki taraftaki harfler de kalır, ileride olan yerden sürülür', () => {
    const d = new Defter(depo()); d.bolumBitti(1, [true, false, false, false, false, false], 2); d.lamba(2, 3, [true]);
    const g = { ilerleme: { bolum: 12, bayrak: 4, harfler: [true, false, false, false, false, false], yapi: 1 }, biten: { 1: [false, true, false, false, false, false], 5: [true, true, true, true, true, true] }, acilis: true, sifir: false };
    expect(d.ileride(g)).toBe(true); d.birlestir(g); expect(d.veri.biten['1'].slice(0, 3)).toEqual([true, true, false]); expect(d.harfSayisi).toBe(8); expect(d.veri.ilerleme).toMatchObject({ bolum: 12, bayrak: 4 });
    const geri = { ...g, ilerleme: { bolum: 3, bayrak: 9, harfler: [], yapi: 1 } }; expect(d.ileride(geri)).toBe(false); d.birlestir(geri); expect(d.veri.ilerleme).toMatchObject({ bolum: 12, bayrak: 4 });
  });
  it('bölümün yapısı değiştiyse o bölümün başından sürülür', () => { const d = new Defter(depo()); d.birlestir({ ilerleme: { bolum: 13, bayrak: 3, harfler: [true], yapi: 1 }, biten: {}, acilis: true, sifir: false }); expect(d.veri.ilerleme).toMatchObject({ bolum: 13, bayrak: 0, harfler: [] }); });
});
