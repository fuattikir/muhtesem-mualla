import type { Kayit } from './kayit';

/** Kayıt bileti: ilerlemenin tamamı 28 işaretlik bir koda sığar. Karışan harfler (I, L, O, U) kullanılmaz, yanlış yazılan kod kabul edilmez. */
const ABECE = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', BOY = 28, NUMARA = 13, HARF = 6, SURUM = 1;
export type Yedek = Pick<Kayit, 'ilerleme' | 'biten' | 'acilis' | 'sifir'>;

const sayi = (n: number, kac: number) => Array.from({ length: kac }, (_, i) => (n >> (kac - 1 - i)) & 1);
/** Bilginin özeti: kodun bir işareti bile değişse tutmaz. */
function ozet(bitler: number[]) { let h = 0x811c9dc5; for (const b of bitler) h = Math.imul(h ^ (b + 1), 0x01000193) >>> 0; h ^= h >>> 15; return (Math.imul(h, 0x2c1b3c6d) >>> 0) >>> 6; }
/** Bitleri özetle karıştırır, ikinci kez uygulanınca geri açar: kod "ZZZZ-ZZZZ" gibi tekrarlı durmaz. */
const karistir = (bitler: number[], tohum: number) => { let t = (tohum % 2147483646) + 1; return bitler.map((b) => { t = (t * 48271) % 2147483647; return b ^ ((t >> 12) & 1); }); };

export function kodYaz({ ilerleme: i, biten, acilis, sifir }: Yedek) {
  const b = [...sayi(SURUM, 3), ...sayi(i.bolum, 4), ...sayi(Math.min(31, i.bayrak), 5), ...Array.from({ length: HARF }, (_, n) => +!!i.harfler[n]), ...sayi(Math.min(7, i.yapi ?? 1), 3), +acilis, +sifir];
  for (let no = 1; no <= NUMARA; no++) b.push(+!!biten[no], ...Array.from({ length: HARF }, (_, n) => +!!biten[no]?.[n]));
  const o = ozet(b), q = [...karistir(b, o), ...sayi(o, 26)]; let k = ''; for (let n = 0; n < BOY * 5; n += 5) k += ABECE[parseInt(q.slice(n, n + 5).join(''), 2)];
  return k.match(/.{4}/g)!.join('-');
}

/** Kodu okur: küçük harf, boşluk, eksik çizgi sorun değildir; paylaşılan mesajın tamamı da yapıştırılabilir. Tutmazsa undefined. */
export function kodOku(metin: string): Yedek | undefined {
  const duz = (s: string) => s.replace(/[iıİl]/gi, '1').toUpperCase().replace(/O/g, '0').replace(/U/g, 'V').replace(/[^0-9A-Z]/g, ''), parca = metin.match(/(?:[0-9a-zıİ]{4}[-–— ]+){6}[0-9a-zıİ]{4}/i), k = duz(parca?.[0] ?? metin);
  if (k.length !== BOY || [...k].some((h) => !ABECE.includes(h))) return undefined;
  const b = [...k].flatMap((h) => sayi(ABECE.indexOf(h), 5)), o = parseInt(b.slice(-26).join(''), 2), veri = karistir(b.slice(0, -26), o); if (ozet(veri) !== o) return undefined;
  let y = 0; const al = (kac: number) => parseInt(veri.slice(y, (y += kac)).join(''), 2), harfler = () => Array.from({ length: HARF }, () => al(1) === 1);
  if (al(3) !== SURUM) return undefined; const bolum = al(4), bayrak = al(5), h = harfler(), yapi = al(3), acilis = al(1) === 1, sifir = al(1) === 1, biten: Record<string, boolean[]> = {};
  for (let no = 1; no <= NUMARA; no++) { const var_ = al(1) === 1, q = harfler(); if (var_) biten[no] = q; }
  return bolum < 1 || bolum > NUMARA ? undefined : { ilerleme: { bolum, bayrak, harfler: h, yapi }, biten, acilis, sifir };
}
