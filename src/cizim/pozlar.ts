import { ara, type Nokta } from './firca';
import { eleGore, type Bacak, type Kol, type Poz, type Yuz } from './mualla';

const TAU = Math.PI * 2, { sin, cos, abs, max, min } = Math;
const yuz = (o: Partial<Yuz>): Yuz => ({ ac: 1, sol: 1, kapak: 0.75, sasi: 0, mutlu: 0, b1: [-97, -96], b2: [-107, -101], yay: 8, ag: 0, dar: 0, ...o });
export const YUZ = {
  kurnaz: yuz({}), sevinc: yuz({ kapak: 0, mutlu: 1, b1: [-99, -100], b2: [-105, -102], yay: 9, ag: 1 }), korku: yuz({ kapak: 0, sasi: 1, b1: [-98, -109], b2: [-111, -98], yay: 5, ag: 1, dar: 1 }),
  gayret: yuz({ kapak: 0.55, b1: [-97, -85], b2: [-87, -98], yay: 0 }), kirp: yuz({ ac: 0 }), goz: yuz({ sol: 0, kapak: 0.6, b1: [-92, -92], b2: [-109, -104], yay: 10, ag: 0.75 }),
};
/** İki pozu karıştırır. Eller en kısa yönden döner. */
export function karistir<T>(a: T, b: T, t: number, ad = ''): T {
  if (typeof a === 'number' && typeof b === 'number') { if (ad === 'r') { let f = (b - a) % 360; if (f > 180) f -= 360; if (f < -180) f += 360; return (a + f * t) as T; } return (a + (b - a) * t) as T; }
  if (Array.isArray(a) && Array.isArray(b)) return a.map((v, i) => v + (b[i] - v) * t) as T;
  if (a && b && typeof a === 'object') { const o: Record<string, unknown> = {}; for (const k in b) o[k] = k in a ? karistir((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k], t, k) : (b as Record<string, unknown>)[k]; return o as T; }
  return t < 0.5 ? a : b;
}
const kol = (ex: number, ey: number, hx: number, hy: number, r: number, o = 1): Kol => ({ e: [ex, ey], h: [hx, hy], r, o });
const bck = (kx: number, ky: number, ax: number, ay: number, r = 0): Bacak => ({ k: [kx, ky], a: [ax, ay], r });
const T: Poz = { govde: 0, egil: 0, zip: 0, cok: 0, bas: 0, k: [-46, -38], k2: [-26, -40], bag: [-84, -34], kuyruk: 0, kb: 0, pon: 0, bak: [0, 0], aB: kol(-58, 44, -20, 86, 165, 0), aF: kol(52, 44, 26, 86, -160, 0), lB: bck(-20, 66, -22, 138), lF: bck(22, 66, 26, 138), yuz: YUZ.kurnaz, mendil: true };

export const DUR = (t: number): Poz => { const s = sin(t * 2.6), y = sin(t * 0.9); return { ...T, zip: -3 * s, bas: 2.2 * s + 1.5 * y, k: [-46 + 4 * s, -38 + 9 * sin(t * 2.6 - 0.8)], k2: [-26 + 4 * s, -40 + 9 * sin(t * 2.6 - 1.1)], kuyruk: 3 * s, aB: kol(-58 - 2 * s, 44, -20, 86 + 2 * s, 165, 0), aF: kol(52 + 2 * s, 44, 26, 86 + 2 * s, -160, 0) }; };
const YUKARI: Poz = { ...T, yuz: YUZ.sevinc, bas: -10, k: [-104, -34], k2: [-118, -34], bag: [-132, -30], kuyruk: -30, aB: kol(-54, 18, -80, 52, -150), aF: kol(62, -30, 72, -96, 14), lB: bck(-30, 74, -58, 126, 46), lF: bck(64, 20, 34, 84, 14) };
const TEPE: Poz = { ...T, yuz: YUZ.sevinc, bas: -2, k: [-70, 24], k2: [-56, 30], bag: [-86, 10], kuyruk: 10, aB: kol(-62, 6, -98, -14, -70), aF: kol(72, -2, 102, -34, 52), lB: bck(-48, 46, -40, 108, 40), lF: bck(56, 34, 22, 92, 12) };
const ASAGI: Poz = { ...T, yuz: YUZ.kurnaz, bas: 8, k: [-30, 34], k2: [-14, 40], bag: [-24, 26], kuyruk: 62, aB: kol(-62, -20, -104, -70, -30), aF: kol(70, -22, 104, -72, 34), lB: bck(-36, 60, -34, 124, 22), lF: bck(44, 54, 30, 118, 4) };
const TUTAR: Poz = { ...ASAGI, yuz: YUZ.korku, bas: 4, aF: kol(104, -58, 62, -146, -30, 0), aB: kol(-62, -14, -108, -52, -44), lB: bck(-46, 52, -52, 112, 34), lF: bck(54, 40, 44, 106, -10) };
const GERIL: Poz = { ...T, yuz: YUZ.gayret, bas: -8, govde: -7, k: [-40, -30], k2: [-22, -30], aF: kol(-20, -40, -66, -62, -60, 0), aB: kol(-20, 40, 46, 30, 70), lB: bck(-40, 70, -56, 134), lF: bck(40, 56, 46, 132, -8), kuyruk: -12 };
const SAVUR: Poz = { ...T, yuz: YUZ.gayret, bas: 10, govde: 10, k: [-88, -18], k2: [-70, -26], aF: kol(74, -48, 138, -40, 74), aB: kol(-58, 10, -96, 36, -120), lB: bck(-34, 84, -86, 116, 30), lF: bck(70, 44, 66, 130), kuyruk: 34 };
const havada = (p: Poz): Poz => ({ ...p, lB: bck(-34, 60, -72, 104, 52), lF: bck(62, 14, 38, 78, 16) });
const FIRLA: Poz = { ...YUKARI, k: [-160, 0], k2: [-170, 0], bag: [-168, 0], aB: kol(-30, -60, -34, -124, -6), aF: kol(40, -60, 44, -124, 6), lB: bck(-12, 80, -16, 152, 60), lF: bck(14, 80, 12, 152, 60) };
const ACILIS: Poz = { ...YUKARI, aB: kol(-64, -26, -110, -80, -34), aF: kol(76, -26, 116, -82, 34) };

const yumusa = (t: number) => { t = max(0, min(1, t)); return t * t * (3 - 2 * t); }, geri = (t: number) => { t = max(0, min(1, t)) - 1; return 1 + 2.7 * t ** 3 + 1.7 * t ** 2; };
/** Dikey hıza göre havadaki poz: yükselirken yumruk, tepede açılma, düşerken savrulma. */
export function HAVA(vy: number, t: number, sapkali: boolean): Poz { const a = sapkali ? TUTAR : ASAGI, s = sin(t * 17); const p = vy < 0 ? karistir(YUKARI, TEPE, yumusa((vy + 330) / 330)) : karistir(TEPE, a, yumusa(vy / 260)); const d = yumusa(vy / 300); return { ...p, lB: { ...p.lB, a: [p.lB.a[0] + 9 * s * d, p.lB.a[1]] }, lF: { ...p.lF, a: [p.lF.a[0] + 9 * s * d, p.lF.a[1]] }, aB: { ...p.aB, h: [p.aB.h[0], p.aB.h[1] + 10 * sin(t * 21) * d] } }; }
export function AT(t: number, yerde: boolean): Poz { const p = t < 0.045 ? GERIL : karistir(GERIL, SAVUR, geri((t - 0.045) / 0.1)); return yerde ? p : havada({ ...p, govde: p.govde * 0.9 }); }
export const CIK = (t: number): Poz => (t < 0.07 ? FIRLA : t < 0.2 ? karistir(FIRLA, ACILIS, geri((t - 0.07) / 0.13)) : karistir(ACILIS, TEPE, yumusa((t - 0.2) / 0.16)));
export const KORKU = (t: number): Poz => ({ ...T, yuz: YUZ.korku, bas: 6 + 2 * sin(t * 34), govde: -4, cok: 9, k: [-22 + 4 * sin(t * 38), 6], k2: [-6 - 4 * sin(t * 38), 12], bag: [-60, -40], aB: kol(-48, 34, 18, 22, 40), aF: kol(58, 34, 48, -16, -10), lB: bck(-36, 60, -26, 138), lF: bck(40, 58, 30, 138) });
const ayak = (f: number, b: number): Bacak => { const i = cos(f), k = max(0, -sin(f)); const a: Nokta = [104 * i * b, 134 - 12 * i * i * b - k * 52 * b]; return { k: [a[0] * 0.45 + (34 + k * 14) * b, a[1] * 0.48 - k * 22 * b], a, r: (k > 0 ? 31 * (1 - i) - 7 * (1 + i) : -16 * max(0, i) + 34 * max(0, -i - 0.6)) * b }; };
const kosKol = (f: number, b: number): Kol => { const s = cos(f) * b, o = (s + 1) / 2; return kol(ara(-64, 56, o), ara(20, 48, o), ara(-92, 96, o), ara(-6, -18, o) - 12 * abs(s), ara(-70, 44, o), 0); };
/** Koşu döngüsü. f: adım evresi, b: 0 yavaş, 1 tam hız. */
export const KOS = (f: number, b: number): Poz => { const y = abs(sin(f)); return { ...T, govde: 11 * b, zip: (6 - 20 * y) * b, bas: (-4 + 4 * sin(2 * f)) * b, pon: 5 * sin(2 * f) * b, k: [ara(-46, -84, b) + 9 * sin(2 * f + 0.6), -14 + 24 * sin(2 * f)], k2: [ara(-26, -68, b) + 9 * sin(2 * f + 0.2), -20 + 24 * sin(2 * f - 0.4)], bag: [ara(-84, -98, b) + 12 * sin(2 * f - 0.6), 20 * sin(2 * f - 1.4)], kuyruk: 46 * b + 13 * sin(2 * f - 0.4), aB: kosKol(f, b), aF: kosKol(f + Math.PI, b), lF: ayak(f, b), lB: ayak(f + Math.PI, b) }; };
/** Şelaleden kayış: yan durur, dizler kırık, kollar dengede; kulaklar rüzgârda. */
export const KAY = (t: number): Poz => { const s = sin(t * 13), u = sin(t * 5); return { ...T, yuz: YUZ.sevinc, govde: -9 + 2 * u, cok: 24 + 3 * s, bas: 7 + 2 * u, k: [-92 + 5 * s, -20 + 14 * u], k2: [-78 + 5 * s, -26 + 14 * u], bag: [-100 + 8 * s, 18 * u], kuyruk: 44 + 8 * s, kb: 10 * u, aB: kol(-66, -26, -112, -58 + 8 * u, -34), aF: kol(76, -8, 114, -34 - 8 * u, 46), lB: bck(-42, 56, -56, 132, 4), lF: bck(48, 48, 66, 126, -10) }; };
/** Yukarıdan sarkan mendili iki eliyle çeker. */
export const CEK = (t: number): Poz => { const s = sin(t * 14), u = max(0, s); return { ...T, yuz: YUZ.kurnaz, govde: -5 - 6 * u, bas: -8, bak: [2, -4], k: [-40 - 10 * u, -30], k2: [-22 - 10 * u, -34], aF: kol(66, -34, 44, -96 + 62 * u, -10, 0), aB: kol(-8, -46, 60, -70 + 62 * u, -10, 0), lB: bck(-30, 66, -34, 138), lF: bck(34, 60, 38, 138, -4) }; };
/** Mendile sarılıp tırmanır: eller sırayla uzanır, bacaklar kumaşı kavrar. */
export const TIRMAN = (t: number): Poz => { const s = sin(t * 11), c = cos(t * 11); return { ...T, yuz: YUZ.gayret, govde: 4 * s, bas: -10 + 4 * c, bak: [1, -4], k: [-52 + 8 * s, -24], k2: [-34 + 8 * s, -28], bag: [-110 + 8 * c, 10], kuyruk: 6 * s, aF: kol(44, -70, -8, -134 - 34 * s, 0, 0), aB: kol(-26, -74, 46, -134 + 34 * s, 0, 0), lB: bck(-6, 62 - 14 * s, 22, 112 - 22 * s, 34), lF: bck(44, 40 + 14 * s, 12, 96 + 22 * s, 34) }; };
/** Kulaklarını paraşüt gibi açıp süzülür. */
export const SUZUL = (t: number): Poz => { const s = sin(t * 6), c = sin(t * 3.1); return { ...T, yuz: YUZ.sevinc, bas: 4 * c, govde: 3 * c, k: [-78 + 5 * s, 26], k2: [52 - 5 * s, -26], bag: [-10 + 9 * s, 14 * c], kuyruk: 20 + 8 * s, kb: 12 * c, aB: kol(-52, -44, -84, -112 + 5 * s, -20), aF: kol(62, -44, 86, -112 - 5 * s, 20), lB: bck(-20, 64, -32 + 9 * s, 126, 24), lF: bck(24, 60, 26 - 9 * s, 122, 14) }; };
/** Paşa'nın sırtında: dizler bükük, bir eli fesin püskülünde, öteki şapkasında. kalk: -1 dalış, 1 yükseliş. */
export const BIN = (t: number, kalk: number): Poz => { const s = sin(t * 11), u = sin(t * 4); return { ...T, yuz: kalk > 0.2 ? YUZ.sevinc : YUZ.kurnaz, govde: 10 - 12 * kalk + 1.5 * s, cok: 52, bas: -6 - 8 * kalk + 2 * u, k: [-96 + 6 * s + 14 * kalk, -16 + 12 * u], k2: [-82 + 6 * s + 14 * kalk, -22 + 12 * u], bag: [-100 + 9 * s, 16 * u], kuyruk: 66 + 9 * s, kb: 12 * u, aB: kol(-40, -64, 10, -118 + 3 * s, 20, 0), aF: kol(58, 26, 92, 44 + 6 * s, 70, 0), lB: bck(-44, 26, -66, 70, 30), lF: bck(58, 18, 48, 84, 6) }; };
/** Halkada sallanır: iki eli tutamakta, bacaklar savruluşla açılır. v: -1 geride, 1 önde. */
export const SALLAN = (t: number, v: number): Poz => { const s = sin(t * 7), a = v * 62 * (Math.PI / 180), b = a - 0.34 - 0.1 * s, X = (q: number, l: number) => sin(q) * l, Y = (q: number, l: number) => cos(q) * l, on = max(0, v); return { ...T, yuz: v > 0.35 ? YUZ.sevinc : YUZ.gayret, govde: 0, bas: -6 - 8 * v, bak: [2, -2], k: [-62 - 34 * v, -16 + 10 * s], k2: [-46 - 34 * v, -22 + 10 * s], bag: [-96 - 24 * v, 14 * s], kuyruk: -30 * v + 6 * s, kb: 10 * s, pon: 3 * s, arka: true, aF: kol(34, -80, 14, -168, 4, 0), aB: kol(-32, -80, -14, -168, -4, 0), lF: bck(X(a, 70) + 20 * on + 14, Y(a, 66) - 12 * on, X(a, 134) + 10, Y(a, 132) - 6 * on, -a * 40), lB: bck(X(b, 68) - 8, Y(b, 66), X(b, 132) - 8, Y(b, 130), -b * 30 + 18) }; };
export const FREN = (t: number): Poz => { const s = sin(t * 44); return { ...T, yuz: YUZ.korku, govde: -15, zip: 10, bas: 12, k: [34 + 5 * s, 34], k2: [48 + 5 * s, 30], bag: [60, 20], kuyruk: -70, aB: kol(-58, -30, -86, -74 + 7 * s, -30), aF: kol(70, -10, 104, -44 - 7 * s, 50), lB: bck(30, 70, 54, 116, -8), lF: bck(62, 50, 98, 100, -10) }; };
export const SABIRSIZ = (t: number): Poz => { const v = max(0, sin(t * TAU * 1.9)) ** 0.6, d = DUR(t); return { ...d, bas: t % 3.2 > 1.7 ? 8 : -4, k: [d.k[0] - 5 * v, d.k[1]], bak: t % 3.2 > 1.7 ? [3, -1] : [-3, 0], yuz: { ...YUZ.kurnaz, kapak: 1.05 }, aB: kol(-34, 46, 46, 40, 96, 0), aF: kol(54, 48, -34, 34, -98, 0), lF: bck(30, 62, 40, 136, -24 * v) }; };
export const SELAM = (t: number): Poz => { const a = yumusa(t / 0.35) * (1 - yumusa((t - 1.25) / 0.35)), d = DUR(t); return { ...karistir(d, { ...d, govde: 7, bas: 10, k: [-70, -4], k2: [-52, -6], yuz: YUZ.goz, aF: kol(106, -60, 74, -152, -22, 0) }, a), yuz: a > 0.55 ? YUZ.goz : YUZ.kurnaz }; };
export const SELAM_SAPKA = (t: number) => yumusa(t / 0.35) * (1 - yumusa((t - 1.25) / 0.35));
export const SEVIN = (t: number): Poz => { const s = sin(t * 9); return { ...T, yuz: YUZ.sevinc, zip: -16 * abs(s), bas: 5 * sin(t * 4.5), k: [-58, 20 + 20 * s], k2: [-42, 26 + 20 * s], kuyruk: 8 * s, pon: 6 * s, aB: kol(-60, -10, -92, -72 + 12 * s, -30), aF: kol(70, -10, 98, -76 - 12 * s, 26), lB: bck(-24, 66, -26, 138 + 16 * abs(s) * 0.4), lF: bck(26, 66, 30, 138 + 16 * abs(s) * 0.4) }; };
export const ASILI = (t: number, mendil: boolean, cirpin = 0): Poz => { const h = 6 + 9 * cirpin, s = sin(t * h), c = 14 + 18 * cirpin; return { ...T, mendil, yuz: YUZ.korku, k: [-5, 3], k2: [7, 2], bag: [-120, -30], bas: 3 * s, aB: kol(-36, 50, -42 + c * s, 90, 185), aF: kol(40, 50, 46 + c * s, 90, 172), lB: bck(-18, 70, -22 + c * 1.3 * s, 140, 34 - 16 * s), lF: bck(20, 70, 20 - c * 1.3 * s, 142, 30 + 16 * s) }; };
/** Bölüm başı: şeridi kulaklarına bağlar. t: 0-1 */
export const BAGLA = (t: number): Poz => { const s = sin(t * 34), d = DUR(t); return { ...d, mendil: t > 0.72, bas: 4 * s, k: [-30 + 26 * -yumusa(t / 0.6), -20], k2: [-10 - 24 * yumusa(t / 0.6), -20], aB: kol(-70, -40, -6 + 5 * s, -108, 20, 0), aF: kol(66, -50, -30 - 5 * s, -114, -30, 0) }; };
export const DUS_ACIK = (t: number): Poz => ({ ...HAVA(400, t, false), mendil: false, yuz: YUZ.korku });
export const DUR_ACIK = (t: number): Poz => ({ ...DUR(t), mendil: false, k: [-14 + 4 * sin(t * 5), -10], k2: [4 + 4 * sin(t * 5), -8] });
export const KAP = (vy: number, t: number): Poz => ({ ...HAVA(vy, t, false), mendil: false, yuz: YUZ.sevinc });
/** Karanlıkta parmak ucunda: sırtı kambur, elleri önde, dizleri yüksek. f: adım evresi. */
export const SINSI = (f: number): Poz => { const s = sin(2 * f), y = abs(sin(f)), bk = (q: number): Bacak => { const i = cos(q), k = max(0, -sin(q)); return { k: [40 * i + 14 + 22 * k, 60 - 30 * k], a: [62 * i, 130 - 62 * k], r: 26 * k - 6 }; }; return { ...T, yuz: { ...YUZ.gayret, kapak: 0.15 }, govde: 13, cok: 12, zip: -4 * y, bas: -8 + 3 * s, k: [-18 + 7 * s, -6], k2: [-2 + 7 * s, -10], bag: [-70, -20 + 8 * s], kuyruk: 14, pon: 4 * s, aB: kol(-8, -8, 48 + 5 * s, -30, 18, 0), aF: kol(70, -14, 96 - 5 * s, -42, 30, 0), lB: bk(f), lF: bk(f + Math.PI) }; };
/** Yalnız kalan bacaklar: bekler, ayağıyla tempo tutar, arada bir tekme atar. */
export const BACAK_DUR = (t: number): Poz => { const v = max(0, sin(t * 10)), k = t % 3.4 > 2.6 ? sin(((t % 3.4) - 2.6) * 3.9) : 0; return { ...T, zip: -2 * abs(sin(t * 5)), govde: 3 * sin(t * 2.5), pon: 4 * sin(t * 5), lB: bck(-20, 66, -22, 138), lF: bck(26 + 34 * k, 64 - 20 * k, 36 + 60 * k, 137 - 10 * v - 34 * k, -20 * v - 30 * k) }; };
/** Korkan bacaklar: dizler birbirine vurur. */
export const BACAK_KORKU = (t: number): Poz => { const s = sin(t * 40); return { ...T, zip: abs(s), govde: 1.5 * s, cok: 8, pon: 6 * s, lB: bck(2 + 9 * s, 68, -30, 138), lF: bck(4 - 9 * s, 68, 34, 138) }; };
/** Suda: t son kulaçtan beri geçen süre, k sürekli zaman, h yatay hız (0-1). Kollar önde birleşir, iki yana açılıp iter, sonra salınır. */
export const YUZ_SU = (t: number, k: number, h: number, az: boolean): Poz => {
  const s = sin(k * 5), c = cos(k * 3.4), uzan: Poz = { ...T, yuz: YUZ.gayret, govde: 8 + 20 * h, bas: -12 - 6 * h, k: [-70, 26], k2: [-54, 28], bag: [-104, 10], kuyruk: 24, aB: kol(-6, -64, 58, -118, 18, 1), aF: kol(62, -52, 92, -112, 26, 1), lB: bck(-54, 40, -74, 84, 56), lF: bck(56, 26, 18, 84, 34) };
  const iter: Poz = { ...T, yuz: YUZ.gayret, govde: 12 + 24 * h, bas: -4, k: [-104, -14], k2: [-92, -20], bag: [-120, -16], kuyruk: -16, aB: kol(-68, 14, -100, 56, -140, 1), aF: kol(74, 12, 62, 70, 150, 1), lB: bck(-26, 80, -66, 146, 42), lF: bck(10, 84, -16, 152, 44) };
  const sal: Poz = { ...T, yuz: az ? { ...YUZ.korku, dar: 1, ag: 0.5 } : YUZ.kurnaz, govde: 5 + 18 * h, bas: 4 * c + (az ? 5 * sin(k * 30) : 0), k: [-26 + 8 * s, 30 + 6 * c], k2: [-8 + 8 * s, 34 + 6 * c], bag: [-60 + 10 * s, 20 * c], kuyruk: 30 + 10 * s, kb: 12 * c, aB: kol(-66, -4, -106, -12 + 12 * s, -78, 1), aF: kol(76, -4, 114, -20 - 12 * s, 78, 1), lB: bck(-26, 64, -46 + 14 * s, 124, 30), lF: bck(32, 58, 26 - 14 * s, 120, 18) };
  return t < 0.09 ? karistir(sal, uzan, yumusa(t / 0.09)) : t < 0.24 ? karistir(uzan, iter, geri((t - 0.09) / 0.15)) : karistir(iter, sal, yumusa((t - 0.24) / 0.34));
};
/** Manikanın içine çekilir: kulakları ve kolları ağza doğru uzar. */
export const EMIL = (t: number): Poz => { const s = sin(t * 46); return { ...T, yuz: YUZ.korku, govde: -16, bas: 10 + 2 * s, k: [46 + 5 * s, 20], k2: [58 + 5 * s, 16], bag: [70, 10], kuyruk: -60, aB: kol(20, -40, 66, -74 + 5 * s, 40, 1), aF: kol(66, -40, 124, -52 - 5 * s, 70, 1), lB: bck(-20, 66, 20, 128, -20), lF: bck(40, 50, 78, 104, -30) }; };
/** Kabarcığın içinde top gibi büzülür. */
export const TOP = (t: number): Poz => { const s = sin(t * 9); return { ...T, yuz: YUZ.sevinc, govde: 6, bas: 14, k: [-88 + 6 * s, 30], k2: [-70 + 6 * s, 34], bag: [-90, 30], kuyruk: 40, aB: kol(-40, 20, 34, 52, 100, 0), aF: kol(66, 24, 44, 66, 160, 0), lB: bck(48, 6, 22, 58, 10), lF: bck(72, -6, 58, 48, -6) }; };
/** Eğilip bir elini usulca uzatır. */
export const DOKUN = (t: number): Poz => { const s = sin(t * 2); return { ...DUR(t), yuz: { ...YUZ.korku, ag: 0, sasi: 0.15, mutlu: 0 }, govde: 5, bas: -6 + 1.5 * s, k: [-58 + 3 * s, -20], k2: [-40 + 3 * s, -24], aF: kol(58, -14, 112, -40 + 2 * s, 78, 1), aB: kol(-50, 46, -14, 84, 165, 0) }; };

// --- Reverans: önce sola küçük bir baş selamı, sonra şapkayla yerlere kadar ---
/** Reveransın anları (saniye): sola selam, sağa dönüş, şapkaya uzanış, kaldırış, eğiliş, doğruluş, şapkanın atılışı ve başa konuşu, bitiş. */
export const REV = { sol: 0.95, el: 1.2, kaldir: 1.62, egil: 2.3, dogrul: 3.35, at: 3.62, kon: 4.05, son: 4.7 };
const gec = (t: number, a: number, b: number) => yumusa((t - a) / (b - a)), sek = (t: number, w: number, s: number) => sin(t * w) * Math.exp(-t * s);
/** Eldeki şapka ne kadar dönük (derece): yerde ağzı göğe bakar. */
export const REV_DON = (t: number) => 158 * gec(t, REV.kaldir - 0.05, REV.egil - 0.08) * (1 - gec(t, REV.dogrul, REV.at));
/** Şapka elde mi, havada mı, başta mı? */
export const REV_SAPKA = (t: number): 'basta' | 'elde' | 'havada' => (t > REV.el + 0.14 && t < REV.at ? 'elde' : t >= REV.at && t < REV.kon ? 'havada' : 'basta');
export function REVERANS(t: number): Poz {
  const d: Poz = { ...DUR(t), mendil: false, buk: 0, k: [-14 + 4 * sin(t * 5), -10], k2: [4 + 4 * sin(t * 5), -8], yuz: YUZ.sevinc };
  if (t < REV.sol) { // sola: eli göğsünde, hafifçe eğilir
    const a = gec(t, 0, 0.3) * (1 - gec(t, 0.6, 0.92)), s = 24 * a; return { ...d, egil: 0.45 * s, buk: 0.75 * s, bas: 10 * a, k: [-14 + 34 * a, -10 + 40 * a], k2: [4 + 34 * a, -8 + 40 * a], kuyruk: -18 * a, aF: karistir(d.aF, kol(48, 18, -30, 34, -84, 0.2), a), aB: karistir(d.aB, kol(-62, -10, -104, 10, -80, 1), a), lB: karistir(d.lB, bck(-26, 66, -44, 137, 4), a) };
  }
  const uzan = gec(t, REV.sol, REV.el), kalk = gec(t, REV.el, REV.kaldir), in_ = gec(t, REV.kaldir - 0.06, REV.egil), don = gec(t, REV.dogrul, REV.at + 0.06), e = in_ * (1 - don), dip = max(0, t - REV.egil), nefes = in_ >= 1 && don <= 0 ? sin(dip * 3.2) : 0;
  // Eğilişin yarısı kalçadan, yarısı sırtın kavisinden gelir; dizler hafif kırılır, başı en son iner
  const tum = 78 * e + 3 * nefes * e - 5 * kalk * (1 - in_) - 8 * sin(Math.PI * don) * 0.4, egil = 0.4 * tum, buk = 0.72 * tum;
  // Ön el şapkayla geniş bir yay çizer: yukarıdan öne, önden yere
  const aci = (-104 + 176 * in_ - 176 * don) * (Math.PI / 180), R0 = 150 + 26 * sin(Math.PI * in_), mx = 64 + 10 * e, my = -104 + 40 * e, hx = mx + R0 * cos(aci) * (0.72 + 0.28 * e), hy = my + R0 * sin(aci) * (1 - 0.1 * e);
  const el = eleGore(hx, hy, egil, false, buk), dirsek: Nokta = [el[0] * 0.5 + 22 * (1 - e), el[1] * 0.5 + 14 * e], yay = kol(dirsek[0], dirsek[1], el[0], el[1], (aci * 180) / Math.PI + 90 - egil - buk, 0), sapkada = kol(106, -60, 74, -152, -22, 0);
  const son = gec(t, REV.at, REV.at + 0.3), acik = kol(72, -8, 108, -70, 28, 1), kanat = kol(-64, -34, -96, -92, -30, 1), gBul = eleGore(-112, -96 + 10 * nefes, egil, true, buk);
  const kulakSal = dip > 0 && don <= 0 ? 26 * sek(dip, 11, 2.6) : 0, geriSal = don > 0 ? -34 * sek(max(0, t - REV.dogrul - 0.18), 10, 3) : 0;
  return { ...d, egil, buk, bas: (-12 * kalk) * (1 - in_) + 8 * e + 14 * (gec(t, REV.egil - 0.2, REV.egil + 0.35) * (1 - don)) - 10 * sin(Math.PI * min(1, don)) * 0.6 + 3 * nefes, govde: -3 * kalk * (1 - in_),
    k: [-14 + 30 * e + geriSal, -10 + 74 * e + kulakSal + geriSal], k2: [4 + 26 * e + geriSal, -8 + 78 * e + kulakSal * 0.8 + geriSal], kuyruk: -14 * e - 34 * gec(t, REV.egil - 0.1, REV.egil + 0.5) * (1 - don) + 20 * (dip > 0 ? sek(dip, 13, 3) : 0), kb: 16 * e, cok: 22 * e, pon: 5 * e * sin(t * 9),
    yuz: t > REV.kon + 0.08 ? YUZ.goz : e > 0.4 ? { ...YUZ.sevinc, ag: 0.15 } : uzan < 1 || kalk < 1 ? YUZ.goz : YUZ.sevinc,
    aF: karistir(kalk <= 0 ? karistir(d.aF, sapkada, uzan) : karistir(sapkada, yay, kalk), acik, son), aB: karistir(karistir(karistir(d.aB, kanat, kalk), { e: [gBul[0] * 0.5 - 14, gBul[1] * 0.5], h: gBul, r: -64 - (egil + buk) * 0.5, o: 1 }, in_), kol(-66, 4, -40, 66, 150, 0), don),
    lB: karistir(d.lB, bck(-52, 70, -112, 132, 16), e), lF: karistir(d.lF, bck(44, 60, 34, 138, 0), e), zip: -26 * sin(Math.PI * max(0, min(1, (t - REV.at) / 0.34))) * (t < REV.at + 0.34 ? 1 : 0) + d.zip };
}
