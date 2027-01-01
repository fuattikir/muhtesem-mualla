import { yer, type Bolum, type Kart } from './bolum';

const SOL = 0, SAG = 860, KAT = 76, YUKSEK = 122; // YUKSEK: zıplayarak yetişilmez, kart şapkayla çevrilir
const kat = (y: number) => yer(SOL, y, SAG - SOL, 'kat');
const kart = (tur: Kart['tur'], x: number, y: number, takim?: string, en = 128): Kart => ({ tur, x, y, en, takim });

// Katların yükseklikleri: her biri bir öncekinden kaç basamak yukarıda olduğuyla yazılır.
const Z = 440, A = (n: number) => Z - n * KAT, F1 = A(6), B = (n: number) => F1 - n * KAT, F2 = B(6), C = (n: number) => F2 - n * KAT, CY = C(1) - YUKSEK, F3 = CY - 5 * KAT;
const D = (n: number) => F3 - n * KAT, DY = D(2) - YUKSEK, F4 = DY - 3 * KAT, Y = (n: number) => F4 - n * KAT, F5 = Y(8), E = (n: number) => F5 - n * KAT, EY = E(7) - YUKSEK, G = (n: number) => EY - n * KAT, TEPE = G(5), ASTAR = Z + 60, DIP = 1230;

/** Düşerken izlenecek yol: bir o yana bir bu yana salınan işaretler. */
const salin = (y: number) => 430 + 250 * Math.sin((y - TEPE) / 330);
const HARF6 = -780;
const pullar: [number, number][] = []; for (let y = TEPE + 420; y < DIP - 260; y += 62) if (Math.abs(y - HARF6) > 70 && Math.abs(y - ASTAR) > 60) pullar.push([salin(y), y]);

export const BOLUM4: Bolum = {
  en: SAG,
  yerler: [yer(SOL - 200, Z, SAG + 400, 'zemin', 60), kat(F1), kat(F2), kat(F3), kat(F4), kat(F5), yer(300, TEPE, 260, 'kat'), yer(SOL - 400, DIP, SAG + 800, 'zemin', 400)],
  kule: {
    sol: SOL, sag: SAG,
    kartlar: [
      // Alışma: iki siyah, sonra altı güvenli kırmızılar
      kart('siyah', 230, A(1)), kart('siyah', 400, A(2)), kart('kirmizi', 570, A(3)), kart('kirmizi', 400, A(4)), kart('kirmizi', 230, A(5)),
      // İlk kapalı kart; ardından tek atışla açılan köprü
      kart('kapali', 500, B(1), 'b1'), kart('siyah', 670, B(2)), kart('kapali', 500, B(3), 'b2'), kart('kapali', 340, B(3), 'b2'), kart('kirmizi', 170, B(4)), kart('kirmizi', 340, B(5)),
      // Domino merdiven
      kart('siyah', 610, C(1)), kart('kapali', 410, CY, 'c'), kart('kapali', 245, CY - KAT, 'c'), kart('kapali', 80, CY - 2 * KAT, 'c'), kart('kirmizi', 250, CY - 3 * KAT), kart('kirmizi', 420, CY - 4 * KAT),
      // Kırmızıların üstünden, havadayken çevrilen köprü
      kart('kirmizi', 240, D(1)), kart('kirmizi', 70, D(2)), kart('kapali', 270, DY, 'd'), kart('kapali', 435, DY, 'd'), kart('kapali', 600, DY - KAT, 'd'), kart('kirmizi', 430, DY - 2 * KAT),
      // Yarış: tek atışla yedisi birden açılır, arkadan sırayla kapanır
      ...[230, 400, 570, 725, 555, 385, 215].map((x, i): Kart => ({ ...kart('kapali', x, Y(i + 1), 'y'), yaris: 3 + i * 1.05 })),
      // Kaçış: Karo Kızı kartları öne atar
      kart('siyah', 150, E(1)), kart('siyah', 320, E(2)), kart('dagit', 490, E(3)), kart('dagit', 660, E(4)), kart('siyah', 490, E(5)), kart('dagit', 320, E(6)), kart('siyah', 150, E(7)),
      kart('kapali', 340, EY, 'e'), kart('kapali', 505, G(1), 'e'), kart('kapali', 670, G(2), 'e'), kart('dagit', 500, G(3)), kart('dagit', 330, G(4)),
    ],
    kacisY: E(2), tepe: TEPE, astar: ASTAR, dip: DIP,
    pullar, engeller: Array.from({ length: 12 }, (_, i): [number, number] => { const y = TEPE + 560 + i * 235; return [Math.max(70, Math.min(790, 860 - salin(y) + (i % 2 ? 60 : -60))), y]; }).filter(([x, y]) => Math.abs(y - ASTAR) > 90 && y < DIP - 300 && pullar.every(([a, b]) => Math.hypot(a - x, b - y) > 80)),
    karo: [[760, Z], [120, F1], [796, F2], [770, F3], [110, F4], [610, F5]],
  },
  havuzlar: [],
  bayraklar: [{ x: 80, y: Z }, { x: 300, y: F1 }, { x: 420, y: F2 }, { x: 560, y: F3 }, { x: 480, y: F4 }, { x: 430, y: F5 }],
  harfler: [
    { harf: 'M', x: 352, y: A(2) - 58 }, { harf: 'U', x: 68, y: B(4) - 88 }, { harf: 'A', x: 806, y: C(1) - 100 },
    { harf: 'L', x: 60, y: DY - 62 }, { harf: 'L', x: 640, y: E(5) - 40 }, { harf: 'A', x: salin(HARF6), y: HARF6, dususte: true },
  ],
  kacis: 1e9, bitis: 1e9, dusme: 2200, gecisler: [],
};
