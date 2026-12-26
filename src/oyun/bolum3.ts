import { yer as y, type Bolum, type Engel } from './bolum';

const baca = (x: number, ust: number): Engel => ({ x, y: ust, en: 62, tur: 'baca' }), kafes = (x: number, alt: number): Engel => ({ x, y: alt, en: 64, tur: 'kafes' });
/** Engellerin arasından geçen güvenli yol. */
function guvenliYol(engeller: Engel[], x0: number, x1: number): (x: number) => number {
  const kapi = [...new Set(engeller.map((e) => e.x))].map((x) => { const b = engeller.find((e) => e.x === x && e.tur === 'baca'), k = engeller.find((e) => e.x === x && e.tur === 'kafes'); return { x: x + 31, y: b && k ? (b.y + k.y) / 2 + 14 : b ? b.y - 76 : k!.y + 112 }; });
  const n = [{ x: x0, y: 200 }, ...kapi, { x: x1, y: 190 }];
  return (x) => { const i = n.findIndex((q) => q.x > x), a = n[i - 1], b = n[i], u = (x - a.x) / (b.x - a.x), e = u * u * (3 - 2 * u); return a.y + (b.y - a.y) * e - 22; };
}
/** Yola susam serper; harfin çevresini boş bırakır ki harf tanelerin arasında kaybolmasın. */
function susamla(yol: (x: number) => number, x0: number, x1: number, harfX: number): [number, number][] {
  const c: [number, number][] = [];
  for (let x = x0 + 120; x < x1 - 60; x += 48) if (Math.hypot(x - harfX, yol(x) - yol(harfX)) > 66) c.push([x, yol(x)]);
  return c;
}
const UCUS1 = [baca(6990, 250), kafes(7300, 140), baca(7600, 215), kafes(7900, 118), baca(7900, 330), baca(8210, 205)];
const UCUS2 = [baca(9700, 245), kafes(9985, 150), baca(10245, 210), kafes(10510, 180), kafes(10770, 100), baca(10770, 308), baca(11030, 195), kafes(11285, 160), baca(11500, 240)];
const YOL1 = guvenliYol(UCUS1, 6590, 8650), YOL2 = guvenliYol(UCUS2, 9300, 11650), HARF1 = 7690, HARF2 = 10320;

export const BOLUM3: Bolum = {
  en: 12300,
  yerler: [
    // Alçak çatı ve karşı bina
    y(-200, 460, 1100, 'zemin', 400), y(900, 240, 520, 'zemin', 620),
    // Boşluğun öte yanı, kule
    y(1980, 300, 660, 'zemin', 560), y(2640, 60, 120, 'zemin', 800),
    // Paşa'nın çatısı
    y(2760, 330, 640, 'zemin', 530), y(3480, 150, 170, 'direk'),
    // Simitli çatı ve yüksek duvar
    y(3700, 430, 800, 'zemin', 430), y(4500, 170, 200, 'zemin', 700),
    // Işıklar ve mola
    y(4700, 440, 1800, 'zemin', 420),
    // Paşa'nın sırtında iki uçuş: ilki sakin, ikincisinde Eldiven arkada
    y(8600, 330, 600, 'zemin', 530), y(11600, 330, 700, 'zemin', 530),
  ],
  kuslar: [
    { yol: [[650, 410], [720, 330], [820, 210], [960, 170], [1060, 200]] },
    { yol: [[1380, 200], [1500, 140], [1700, 165], [1900, 190], [2060, 262]] },
    { yol: [[2500, 262], [2540, 120], [2620, 20], [2720, -5], [2840, 60], [2930, 200], [2960, 288]] },
    { yol: [[4860, 400], [5000, 330], [5250, 310], [5480, 330], [5660, 398]] },
  ],
  pasa: [
    { bolge: [3060, 3390], ev: { x: 3300, y: 262 }, gotur: { x: 3565, y: 122 } },
    { bolge: [3860, 4460], ev: { x: 4250, y: 316 }, gotur: { x: 4250, y: 316 } },
    { bolge: [6130, 6480], ev: { x: 6430, y: 398 }, gotur: { x: 6590, y: 286 }, ucus: 0 },
    { bolge: [8880, 9180], ev: { x: 9130, y: 288 }, gotur: { x: 9300, y: 210 }, ucus: 1 },
    { bolge: [99998, 99999], ev: { x: 11700, y: 250 }, gotur: { x: 11700, y: 250 } },
  ],
  simitler: [{ x: 4040, y: 340, hedef: { x: 4600, y: 142 } }],
  ucuslar: [
    { x1: 8650, tavan: 58, taban: 352, engeller: UCUS1, susam: susamla(YOL1, 6590, 8650, HARF1) },
    { x1: 11650, tavan: 58, taban: 352, kovala: true, engeller: UCUS2, susam: susamla(YOL2, 9300, 11650, HARF2) },
  ],
  havuzlar: [{ x: 4980, en: 200, golge: 0.2 }, { x: 5300, en: 200, golge: 0.2 }],
  bayraklar: [{ x: 80, y: 460 }, { x: 960, y: 240 }, { x: 2040, y: 300 }, { x: 2820, y: 330 }, { x: 3760, y: 430 }, { x: 4760, y: 440 }, { x: 5760, y: 440 }, { x: 8730, y: 330 }],
  harfler: [
    { harf: 'M', x: 420, y: 362 }, { harf: 'U', x: 1700, y: 189 }, { harf: 'A', x: 2700, y: 22 },
    { harf: 'L', x: 5400, y: 352 }, { harf: 'L', x: HARF1, y: YOL1(HARF1), postaci: true }, { harf: 'A', x: HARF2, y: YOL2(HARF2), postaci: true },
  ],
  kacis: 1e6, // Eldiven ikinci uçuşta gelir
  kovala: { hiz: 87, enUzak: 330, yetis: 470, ucar: true, geri: 340 }, // tünekte nişan alacak kadar vakit bırakır
  bitis: 11880,
  gecisler: [
    { ad: 'karşı bina', kenar: 900, hedef: 900, y: 460, hedefY: 240, arac: 'sapka' },
    { ad: 'kule', kenar: 2640, hedef: 2640, y: 300, hedefY: 60, arac: 'sapka' },
    { ad: 'yüksek duvar', kenar: 4500, hedef: 4500, y: 430, hedefY: 170, arac: 'sapka' },
    { ad: 'yüksek tünekten iniş', kenar: 3650, hedef: 3700, y: 150, hedefY: 430, arac: 'zipla' },
  ],
};
