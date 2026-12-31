import { describe, expect, it } from 'vitest';
import { Defter } from '../src/kayit';
import { BOLUM1 } from '../src/oyun/bolum1';
import { BOS, Dunya } from '../src/oyun/dunya';

const depo = (ilk: Record<string, string> = {}) => { const m = new Map(Object.entries(ilk)); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), m }; };

describe('kayıt', () => {
  it('ilk açılışta devam edilecek bir şey yoktur, ses varsayılandadır', () => {
    const d = new Defter(depo()); expect(d.devamVar).toBe(false); expect(d.veri).toMatchObject({ acilis: false, muzik: 80, efekt: 80 });
  });
  it('kapatıp açınca aynı bölümün aynı lambasından ve aynı harflerle sürer', () => {
    const s = depo(); new Defter(s).lamba(2, 3, [true, false, true]);
    const d = new Defter(s); expect(d.devamVar).toBe(true); expect(d.veri.ilerleme).toMatchObject({ bolum: 2, bayrak: 3, harfler: [true, false, true] });
  });
  it('lambaya varmadan alınan harf de kaydolur', () => {
    const s = depo(); new Defter(s).harf(1, [true]); const d = new Defter(s); expect(d.devamVar).toBe(true); expect(d.veri.ilerleme.bayrak).toBe(0);
  });
  it('bölüm bitince harfler birikir ve sıradaki bölümün başına geçilir; sıradaki yoksa bölüm başına döner', () => {
    const s = depo(), d = new Defter(s); d.bolumBitti(1, [true, false], 2); expect(d.veri.ilerleme).toMatchObject({ bolum: 2, bayrak: 0, harfler: [] }); expect(d.devamVar).toBe(true);
    d.bolumBitti(1, [false, true]); expect(new Defter(s).veri.biten['1']).toEqual([true, true]); expect(d.veri.ilerleme.bolum).toBe(1); expect(d.devamVar).toBe(false);
  });
  it('bölüme baştan başlamak lambayı ve harfleri sıfırlar, bitirilenleri ve sesi korur', () => {
    const s = depo(), d = new Defter(s); d.bolumBitti(1, [true], 2); d.ayar(30, 0); d.lamba(2, 4, [true]); d.bastan(2);
    expect(new Defter(s).veri).toMatchObject({ ilerleme: { bolum: 2, bayrak: 0, harfler: [] }, biten: { 1: [true] }, muzik: 30, efekt: 0 });
  });
  it('bölümün ortasında kalınmışsa yarım sayılır; bölümün başında ya da bitince sayılmaz', () => {
    const d = new Defter(depo()); expect(d.yarim).toBeUndefined(); d.harf(2, [true]); expect(d.yarim).toMatchObject({ bolum: 2, bayrak: 0 }); d.lamba(2, 3, []); expect(d.yarim).toMatchObject({ bolum: 2, bayrak: 3 }); d.bolumBitti(2, [true], 3); expect(d.yarim).toBeUndefined();
  });
  it('bozuk ya da yabancı kayıt oyunu açılmaz hale getirmez', () => {
    for (const ham of ['', '{', 'null', '[]', '{"ilerleme":5}', '{"surum":1,"ilerleme":{"bolum":"x","bayrak":-3,"harfler":"abc"},"muzik":999,"efekt":null}']) {
      const d = new Defter(depo({ 'mualla-kayit': ham })); expect(d.veri.ilerleme.bolum).toBe(1); expect(d.veri.ilerleme.bayrak).toBe(0); expect(d.veri.muzik).toBeLessThanOrEqual(100); expect(d.veri.efekt).toBe(80);
    }
  });
  it('yeniden kurulan bölümde eski lamba geçersizdir; öteki bölümlerin kaydı durur', () => {
    const eski = (bolum: number) => new Defter(depo({ 'mualla-kayit': JSON.stringify({ surum: 1, ilerleme: { bolum, bayrak: 4, harfler: [true, true] }, biten: { 12: [true] } }) })).veri;
    expect(eski(13)).toMatchObject({ ilerleme: { bolum: 13, bayrak: 0, harfler: [] }, biten: { 12: [true] } }); expect(eski(12).ilerleme).toMatchObject({ bolum: 12, bayrak: 4, harfler: [true, true] });
    const s = depo(), d = new Defter(s); d.lamba(13, 3, [true]); expect(new Defter(s).veri.ilerleme).toMatchObject({ bolum: 13, bayrak: 3, harfler: [true] });
  });
  it('depo kapalıysa (gizli pencere) hata vermeden bellekte sürer', () => {
    const d = new Defter({ getItem() { throw new Error('kapalı'); }, setItem() { throw new Error('kapalı'); } }); d.lamba(1, 2, [true]); expect(d.veri.ilerleme.bayrak).toBe(2);
    expect(() => new Defter(null).ayar(10, 10)).not.toThrow();
  });
  it('eski sürümden kalan "açılışı gördü" bilgisi korunur', () => { expect(new Defter(depo({ 'mualla-acilis': '1' })).veri.acilis).toBe(true); });
});

describe('kayıttan başlama', () => {
  it('dünya verilen lambadan ve harflerle başlar', () => {
    const d = new Dunya(BOLUM1, { bayrak: 3, harfler: [true, false, true] }); expect(d.m).toMatchObject(BOLUM1.bayraklar[3]); expect(d.harfler).toEqual([true, false, true, false, false, false]); d.adim(BOS); expect(d.al()).not.toContain('bayrak');
  });
  it('geçersiz lamba numarası bölümün başına düşer', () => { expect(new Dunya(BOLUM1, { bayrak: 99, harfler: [] }).m.x).toBe(BOLUM1.bayraklar[0].x); });
  it('son lambaya dön: Mualla lambaya gelir, harfler ve yakalanma sayısı değişmez', () => {
    const d = new Dunya(BOLUM1, { bayrak: 3, harfler: [true] }); for (let i = 0; i < 200; i++) d.adim({ ...BOS, sag: true });
    d.sonBayrak(); expect(d.m.x).toBe(BOLUM1.bayraklar[3].x); expect(d.durum).toBe('oyun'); expect(d.harfler[0]).toBe(true); expect(d.yakalanma).toBe(0);
  });
  it('bulunan harfleri sayar, Sıfırıncı gece\'nin izlendiğini saklar', () => {
    const s = depo(), d = new Defter(s); d.bolumBitti(1, [true, false, true], 2); d.bolumBitti(2, [true, true, true, true, true, true], 3); d.bolumBitti(1, [false, true, true], 2); expect(d.harfSayisi).toBe(9); expect(d.veri.sifir).toBe(false); d.sifirGoruldu(); expect(new Defter(s).veri.sifir).toBe(true);
  });
});
