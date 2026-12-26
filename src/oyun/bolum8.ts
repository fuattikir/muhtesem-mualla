import { yer, type Bolum, type Yer } from './bolum';

/** Gökte yüzen kayıp eşya; üstüne basılır. */
const esya = (x: number, y: number, en: number, ad: string): Yer => ({ ...yer(x, y, en, 'yumusak', 14), esya: ad });
const bulut = (x: number, y: number, en: number) => esya(x, y, en, 'bulut');
/** Yay gibi inip kalkan ışık yolu. */
const yay = (x0: number, y0: number, x1: number, y1: number, kabar: number, n: number): [number, number][] => Array.from({ length: n }, (_, i) => { const u = i / (n - 1); return [Math.round(x0 + (x1 - x0) * u), Math.round(y0 + (y1 - y0) * u - 4 * kabar * u * (1 - u))]; });
const dik = (x: number, y0: number, y1: number, n: number): [number, number][] => Array.from({ length: n }, (_, i) => [x, Math.round(y0 + ((y1 - y0) * i) / (n - 1))]);

const V = { x0: 7420, x1: 8260, tavan: 262, taban: 440, resim: 7850 };
export const BOLUM8: Bolum = {
  en: 12700,
  yerler: [
    // Tramvayın çatısı: burada her şey hafiftir. Altta geniş bir bulut, düşeni tutar.
    esya(40, 440, 380, 'tramCati'), bulut(420, 660, 980), bulut(800, 420, 170), esya(1330, 380, 120, 'semsiye'),
    // Lodos
    esya(1680, 400, 150, 'piyano'), bulut(2190, 180, 210), esya(2660, 300, 96, 'semsiye'), esya(3170, 250, 140, 'sandal'), bulut(3560, 420, 250),
    // Havada duran şapka: altı bulut, yukarıya ancak şapkaya basarak çıkılır
    bulut(3860, 660, 620), bulut(4290, 130, 190), bulut(5420, 60, 220),
    // Poyraz
    bulut(5400, 660, 1230), esya(6420, 200, 150, 'piyano'), bulut(6850, 250, 190),
    // Vagonun içi
    { ...yer(V.x0 - 70, V.taban, V.x1 - V.x0 + 170, 'zemin', 24), esya: 'vagonTaban' }, { ...yer(V.x0 + 62, -400, V.x1 - V.x0 - 92, 'duvar', V.tavan + 400), esya: 'vagonTavan' },
    // Gün batımı
    bulut(8860, 150, 190), bulut(9080, 660, 900), esya(9760, 130, 140, 'sandal'), bulut(10150, 120, 170), esya(11120, 380, 96, 'semsiye'),
    // Prova: iki vagonluk çatı
    esya(11480, 440, 760, 'provaCati'),
  ],
  gok: {
    tavan: -330,
    lodoslar: [{ x: 1220, en: 100, y0: 330, y1: 660 }, { x: 1960, en: 130, y0: 90, y1: 700 }, { x: 2880, en: 130, y0: 130, y1: 700 }, { x: 4140, en: 96, y0: 250, y1: 660 }, { x: 5690, en: 110, y0: 40, y1: 660 }, { x: 8560, en: 140, y0: 60, y1: 760 }, { x: 9100, en: 110, y0: 120, y1: 660 }, { x: 10640, en: 150, y0: 170, y1: 760 }],
    poyrazlar: [{ x0: 5830, x1: 6850, y0: -300, y1: 700, ufle: 1.6, dinlen: 3.2 }, { x0: 9240, x1: 9720, y0: -300, y1: 700, ufle: 1.6, dinlen: 3.2 }],
    zerreler: [...yay(470, 290, 780, 265, 70, 5), ...yay(1030, 235, 1300, 240, 48, 5), ...dik(2025, 420, 130, 6), ...dik(2945, 330, 170, 4), ...yay(5090, -300, 5400, -180, 0, 5), ...yay(6070, -250, 6440, -80, 0, 6), ...dik(8630, 380, 110, 6), ...yay(9130, -30, 9330, 10, 40, 4), ...yay(10360, 0, 10600, 400, -30, 7), ...dik(10715, 420, 230, 4), ...yay(10820, 130, 11110, 215, 20, 5)],
    prova: { basla: 11640, yuksek: 360, turlar: [
      [[11720, 330], [11860, 250], [12000, 330], [11860, 400]],
      [[12010, 350], [11730, 215], [11930, 110]],
      [[11860, 0]],
    ] },
    vagon: V,
  },
  havuzlar: [],
  bayraklar: [{ x: 90, y: 440 }, { x: 1730, y: 400 }, { x: 2260, y: 180 }, { x: 3630, y: 420 }, { x: 4360, y: 130 }, { x: 5500, y: 60 }, { x: 6480, y: 200 }, { x: 7440, y: 440 }, { x: 8300, y: 440 }, { x: 8930, y: 150 }, { x: 10220, y: 120 }, { x: 11530, y: 440 }],
  harfler: [
    { harf: 'M', x: 1110, y: 250 }, { harf: 'U', x: 2025, y: 60 }, { harf: 'A', x: 4840, y: -165 },
    { harf: 'L', x: 6268, y: -142 }, { harf: 'L', x: 9372, y: -180 }, { harf: 'A', x: 10600, y: 470 },
  ],
  kacis: 1e9, bitis: 1e9, dusme: 860, gorus: 440, gecisler: [],
};
