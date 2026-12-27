import { ara, egri, kivrim, RENK as C, serit, type Firca, type Nokta } from './firca';

export interface Kol { e: Nokta; h: Nokta; r: number; o: number }
export interface Bacak { k: Nokta; a: Nokta; r: number }
/** ac: göz açıklığı, sol: yakın gözün ayrıca açıklığı, kapak: göz kapağının ağırlığı, sasi: şaşkınlık, mutlu: gülen göz, b1/b2: kaş uçları, ag: ağız açıklığı, dar: ağız darlığı */
export interface Yuz { ac: number; sol: number; kapak: number; sasi: number; mutlu: number; b1: Nokta; b2: Nokta; yay: number; ag: number; dar: number }
export interface Poz { govde: number; zip: number; cok: number; bas: number; k: Nokta; k2: Nokta; bag: Nokta; kuyruk: number; kb: number; pon: number; bak: Nokta; aB: Kol; aF: Kol; lB: Bacak; lF: Bacak; yuz: Yuz; mendil: boolean; yarim?: boolean; /** İkiye bölünmüşken yalnız üst yarı ya da yalnız bacaklar çizilir. */ parca?: 'ust' | 'alt'; /** Ön kol başın arkasından geçer: yukarı asılırken yüzü kapatmaz. */ arka?: boolean; once?: (f: Firca) => void }

export const BAS_BOY = 1.12;
const P = (f: Firca, d: string, r: string, k = 5) => f.yol(d, r, C.navy, k);
const L = (f: Firca, d: string, r: string, k: number) => f.yol(d, null, r, k);

function kulak(f: Firca, x: number, y: number, a: number, b: number, boy: number) {
  const c = kivrim(x, y, a, b, boy), w = (t: number) => (10 + 14 * Math.sin(Math.PI * Math.pow(t, 0.75))) * Math.sqrt(Math.max(0, 1 - t ** 6));
  f.cokgen(serit(c, w, 18), C.milk, C.navy, 5);
  f.cokgen(serit((t) => c(0.12 + 0.56 * t), (t) => w(0.12 + 0.56 * t) * 0.48 * Math.sqrt(Math.max(0, 1 - t ** 8)), 10), C.rose);
  f.cokgen(serit((t) => c(0.75 + 0.25 * t), (t) => w(0.75 + 0.25 * t), 9), C.navyL, C.navy, 4);
}
function el(f: Firca, x: number, y: number, r: number, o: number) {
  const p: Nokta[] = [[ara(-9, -15, o), ara(-20, -30, o)], [ara(1, 0, o), ara(-23, -36, o)], [ara(11, 15, o), ara(-20, -31, o)]];
  f.grup(x, y, 1, r, () => {
    P(f, 'M-15,30 L15,30 L13,14 L-13,14Z', C.milk);
    for (const [a, b] of p) f.cokgen([[a * 0.45, -8], [a, b]], null, C.navy, 20);
    L(f, 'M8,0 L25,-8', C.navy, 19); f.elips(0, 0, 17, 17, C.milk, C.navy, 5);
    for (const [a, b] of p) f.cokgen([[a * 0.45, -6], [a, b]], null, C.milk, 11);
    L(f, 'M6,0 L25,-8', C.milk, 10);
  });
}
function ayakkabi(f: Firca) {
  P(f, 'M-20,-14 L17,-14 L19,6 C40,8 58,14 58,30 L-22,30Z', C.navyL); P(f, 'M-20,-18 L17,-18 L20,9 L34,14 L-4,18 L-21,14Z', C.milk, 4);
  f.elips(8, -6, 3, 3, C.navy); f.elips(10, 5, 3, 3, C.navy);
}
const YANAK: Nokta[] = Array.from({ length: 22 }, (_, i) => [2 + 15 * Math.cos((i / 22) * 6.2832), -46 + 10 * Math.sin((i / 22) * 6.2832)]);
function yuzCiz(f: Firca, y: Yuz, bak: Nokta) {
  f.elips(2, -46, 15, 10, C.rose); f.tara(YANAK, C.milk);
  // Gülen göz ile açık göz arasında atlamaz: önce kısılır, sonra yay olur.
  const mt = y.mutlu, kis = mt < 0.5 ? 1 - mt * 2 : 0;
  if (mt >= 0.5) { const k = (mt * 2 - 1) * 32; L(f, `M4,-66 Q18,${-58 - k} 32,-68`, C.navy, 7); L(f, `M42,-69 Q52,${-59 - k} 62,-70`, C.navy, 6); L(f, `M4,-68 L-9,${-62 - k * 0.45} M4,-64 L-9,${-55 - k * 0.3}`, C.navy, 4.5); }
  else for (const [cx, cy, rx, ry, x0, x1, uz, ac] of [[18, -68, 10, 17, 3, 33, 1, y.ac * y.sol * kis], [51, -69, 8, 16, 41, 62, 0, y.ac * kis]] as const) {
    const s = y.sasi, px = cx + bak[0] * (uz ? 1 : 0.85) * (1 + s), py = cy + bak[1] * (1 + s);
    if (ac < 0.16) L(f, `M${x0},${cy + 1} Q${(x0 + x1) / 2},${cy + 11} ${x1},${cy + 1}`, C.navy, 6.4);
    else {
      if (s > 0.03) f.elips(cx, cy - 1, ara(rx, uz ? 15 : 12, s), ara(ry, uz ? 22 : 21, s) * Math.min(1, ac), '#fff', C.navy, 4.5 * Math.min(1, s * 2));
      f.elips(px, py, ara(rx, 5, s), ara(ry, 5, s) * ac, C.navy);
      if (ac > 0.4) f.elips(px + ara(4, 1.6, s), py - ara(3, 1.6, s), ara(uz ? 3.8 : 3.2, 1.6, s), ara(uz ? 3.8 : 3.2, 1.6, s), '#fff');
      const ust = cy - (ry + 3 + 5 * s) * ac + y.kapak * 11 * ac;
      if (y.kapak > 0.05) f.yol(`M${x0 - 1},${ust} C${x0},${ust - 22} ${x1},${ust - 22} ${x1 + 1},${ust}Z`, C.milk);
      L(f, `M${x0},${ust + 1} Q${(x0 + x1) / 2},${ust - 7} ${x1},${ust}`, C.navy, uz ? 7 : 6);
    }
    if (uz) { const u = ac < 0.16 ? cy + 1 : cy - (ry + 3) * ac + y.kapak * 11 * ac, k = ara(7, -10, Math.min(1, ac)); L(f, `M4,${u} L-11,${u + k} M4,${u + 4} L-10,${u + 1 + k * 0.1}`, C.navy, 4.5); }
  }
  L(f, `M3,${y.b1[0]} Q17,${(y.b1[0] + y.b1[1]) / 2 - y.yay} 30,${y.b1[1]}`, C.navy, 5.4); L(f, `M41,${y.b2[0]} Q53,${(y.b2[0] + y.b2[1]) / 2 - y.yay} 64,${y.b2[1]}`, C.navy, 5.4);
  if (y.ag < 0.1) { L(f, 'M34,-24 Q56,-10 74,-32', C.navy, 5); L(f, 'M70,-36 Q77,-34 78,-28', C.navy, 4); }
  else {
    const m = (a: number, b: number) => ara(a, b, y.dar), g = y.ag, y0 = m(-37, -29);
    f.yol(`M${m(30, 46)},${y0} Q${m(54, 56)},${ara(y0, m(-26, -36), 1)} ${m(76, 67)},${m(-40, -30)} Q${m(74, 70)},${y0 + m(30, 15) * g} ${m(51, 58)},${y0 + m(30, 17) * g} Q${m(34, 46)},${y0 + m(28, 16) * g} ${m(30, 46)},${y0}Z`, C.roseD, C.navy, 4.5);
    if (y.dar < 0.5 && g > 0.5) f.yol(`M40,${y0 + 20 * g} Q52,${y0 + 10 * g} 66,${y0 + 18 * g} Q60,${y0 + 27 * g} 50,${y0 + 27 * g} Q44,${y0 + 26 * g} 40,${y0 + 20 * g}Z`, C.rose);
  }
}
export function basCiz(f: Firca, p: Poz, x = 6, y = -134) {
  f.grup(x, y, BAS_BOY, p.bas, () => {
    kulak(f, -26, -114, p.k2[0], p.k2[1], 158);
    P(f, 'M-34,-50 L-66,-32 L-46,-26 L-56,-4 L-32,-12 L-20,6 L4,-8Z', C.milk);
    P(f, 'M-46,-36 C-64,-72 -44,-122 2,-126 C42,-128 64,-102 64,-74 C80,-68 88,-54 82,-38 C74,-14 46,0 14,-2 C-14,-2 -38,-14 -46,-36Z', C.milk);
    f.tara('M-46,-52 C-40,-20 -8,-8 18,-8 C44,-8 64,-16 74,-30 C52,-20 14,-18 -10,-32 C-30,-44 -38,-60 -38,-84Z', C.milkD);
    yuzCiz(f, p.yuz, p.bak);
    P(f, 'M73,-60 Q82,-68 90,-60 Q90,-50 82,-48 Q74,-50 73,-60Z', C.rose, 4);
    if (p.mendil) {
      P(f, 'M-51,-78 C-44,-116 -10,-138 22,-134 C46,-131 60,-116 64,-98 L55,-93 C44,-110 26,-117 4,-115 C-20,-112 -36,-94 -42,-68Z', C.rose);
      for (const [a, b] of [[-36, -94], [-12, -117], [18, -125], [44, -115]]) f.elips(a, b, 4.2, 4.2, C.saf);
      for (const [da, db, boy] of [[-16, 10, 104], [6, 0, 84]]) { const c = kivrim(-22, -117, p.bag[0] + da, p.bag[1] + db, boy); f.cokgen(serit(c, (t) => (3.2 + 5.6 * t) * (t > 0.9 ? 1 - (t - 0.9) * 4 : 1), 14), C.rose, C.navy, 4); const [u, v] = c(0.8); f.cokgen([[u - 3, v - 3], [u + 3, v + 3]], null, C.saf, 3.4); }
    } else P(f, 'M-30,-112 C-26,-136 6,-142 18,-128 C24,-116 10,-108 4,-116', C.milk, 4.5);
    kulak(f, -20, -120, p.k[0], p.k[1], 165);
    if (p.mendil) { P(f, 'M-22,-120 C-50,-116 -66,-100 -60,-86 C-44,-86 -26,-100 -18,-112Z M-22,-122 C-34,-146 -28,-164 -14,-166 C-4,-152 -6,-132 -12,-118Z', C.rose, 4.5); f.elips(-19, -119, 10, 10, C.rose, C.navy, 4.5); }
  });
}
/** Kesik yerin yıldızlı astarı: içi boş bir sahne kostümü gibi durur. */
function astar(f: Firca, y: number, rx: number, ry: number) { f.elips(0, y, rx, ry, C.navyL, C.navy, 5); f.elips(0, y, rx * 0.8, ry * 0.62, C.saf, C.safD, 2.4); for (const [a, b] of [[-14, 0], [0, 2], [14, -1]]) f.elips(a, y + b, 3, 1.8, C.milk); }
/** Mualla'nın tamamı. Orta nokta kalçadır; ayak tabanı y=179'dadır. */
export function muallaCiz(f: Firca, p: Poz) {
  const om: Nokta[] = [[-28, -108], [30, -108]], kal: Nokta[] = [[-15, 2], [15, 2]], c = p.cok;
  const kol = (i: number, a: Kol) => { const s = om[i], h: Nokta = [s[0] + a.h[0], s[1] + a.h[1]]; f.cokgen(serit(egri(s, [s[0] + a.e[0], s[1] + a.e[1]], h), (t) => 13 + 4 * t, 14), i ? C.saf : C.safD, C.navy, 5); el(f, h[0], h[1], a.r, a.o); };
  const bacak = (i: number, b: Bacak) => { const s = kal[i], y: Nokta = [s[0] + b.a[0], s[1] + b.a[1] - c], d: Nokta = [s[0] + b.k[0] + (i ? 1 : -1) * c * 0.55, s[1] + b.k[1] - c * 0.45]; f.cokgen(serit(egri(s, d, y), (t) => 27 - 11 * t, 14), i ? C.rose : C.roseD, C.navy, 5); f.grup(y[0], y[1] + 6, 1.12, b.r, () => ayakkabi(f)); };
  const ustu = p.parca !== 'alt', alti = p.parca !== 'ust';
  if (ustu) { kol(0, p.aB); if (p.arka) kol(1, p.aF); }
  if (!p.yarim) {
    if (ustu) for (const [a, boy, w, r] of [[-141, 158, 19, C.safD], [-152, 160, 20, C.saf]] as const) f.cokgen(serit(kivrim(-25, -14, a + p.kuyruk, p.kb, boy), (t) => w * (1 - t ** 2.1) + 0.6, 16), r, C.navy, 5);
    if (alti) f.grup(-64 + p.pon * 0.4, 12 - p.pon, 1.2, p.pon * 2, () => { P(f, 'M-15,4 C-24,-2 -19,-15 -10,-13 C-7,-23 8,-22 9,-13 C19,-14 22,-1 14,4 C17,14 4,20 -2,14 C-10,20 -21,13 -15,4Z', C.milk, 4.5); f.tara('M-13,6 C-6,12 6,11 13,4 C16,13 4,19 -2,13 C-9,18 -17,14 -13,6Z', C.milkD); });
    if (alti) { bacak(0, p.lB); bacak(1, p.lF); }
  }
  if (!ustu) { P(f, 'M-38,-30 L38,-30 C44,-10 45,6 42,18 C22,30 -22,30 -42,18 C-45,6 -44,-10 -38,-30Z', C.rose); f.tara('M14,-26 L37,-28 C43,-10 44,6 41,17 C30,24 14,26 4,26 C18,12 20,-8 14,-26Z', C.roseD); P(f, 'M-40,-32 L40,-32 L41,-18 L-41,-18Z', C.navyL, 4); f.elips(8, -25, 6, 5, C.saf, C.navy, 3); astar(f, -32, 39, 12); p.once?.(f); return; }
  if (!alti) astar(f, 4, 40, 13);
  if (alti) P(f, 'M-35,-34 L35,-34 C42,-14 44,4 42,18 C22,30 -22,30 -42,18 C-44,4 -42,-14 -35,-34Z', C.rose);
  P(f, 'M-40,-118 C-28,-132 32,-132 42,-118 C41,-92 31,-68 27,-54 C32,-36 48,-18 54,0 C36,6 18,-4 10,-26 L0,-26 C-10,-2 -34,6 -56,-2 C-48,-20 -33,-38 -29,-56 C-35,-72 -40,-94 -40,-118Z', C.saf);
  f.tara('M-36,-114 C-36,-92 -31,-74 -25,-56 C-29,-40 -43,-20 -50,-4 C-38,-1 -26,-6 -18,-14 C-12,-36 -14,-70 -22,-123Z', C.safD);
  P(f, 'M-2,-128 L32,-128 L13,-52Z', C.milk, 4); P(f, 'M-10,-128 L14,-50 L2,-42 L-22,-110Z', C.rose, 4); P(f, 'M38,-126 L15,-50 L25,-58 L42,-106Z', C.rose, 4); f.elips(7, -36, 4.5, 4.5, C.navy);
  basCiz(f, p);
  P(f, 'M14,-127 L-9,-141 L-8,-112Z M14,-127 L38,-141 L37,-112Z', C.navyL, 4); f.elips(14, -127, 6, 6, C.navyL, C.navy, 3);
  p.once?.(f);
  if (!p.arka) kol(1, p.aF);
}
/** Karede ayak ortası (85, 146); çizim 0,162 ölçeğindedir. */
export const KARE = { en: 170, boy: 170, x: 85, y: 146, k: 0.162, ayak: 179 };
export function kareCiz(f: Firca, p: Poz) { f.grup(KARE.x, KARE.y, KARE.k, 0, () => f.grup(0, p.zip + p.cok, 1, p.govde, () => f.grup(0, -KARE.ayak, 1, 0, () => muallaCiz(f, p)))); }
/** Şapkanın baştaki yeri, ayak noktasına göre oyun birimiyle. */
export function sapkaYeri(p: Poz) {
  const d = Math.PI / 180, b = p.bas * d, g = p.govde * d, hx = 4 * BAS_BOY, hy = -124 * BAS_BOY;
  const x1 = 6 + hx * Math.cos(b) - hy * Math.sin(b), y1 = -134 + hx * Math.sin(b) + hy * Math.cos(b) - KARE.ayak;
  return { x: (x1 * Math.cos(g) - y1 * Math.sin(g)) * KARE.k, y: (x1 * Math.sin(g) + y1 * Math.cos(g) + p.zip + p.cok) * KARE.k, r: p.bas + p.govde * 0.6 - 9 };
}
