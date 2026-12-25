import { ara, egri, RENK as C, serit, type Firca, type Nokta } from './firca';

type Parmak = [Nokta, Nokta, Nokta, number];
// Sıra: başparmak, işaret, orta, yüzük, serçe
const KAPALI: Parmak[] = [[[690, 176], [764, 240], [690, 344], 27], [[538, 216], [454, 296], [540, 380], 25], [[576, 226], [522, 316], [584, 392], 26], [[620, 226], [606, 316], [634, 390], 26], [[664, 216], [690, 306], [680, 372], 23]];
const ACIK: Parmak[] = [[[690, 172], [786, 206], [806, 306], 27], [[538, 212], [446, 262], [430, 362], 25], [[576, 226], [518, 314], [514, 404], 26], [[620, 228], [614, 326], [610, 414], 26], [[664, 216], [704, 306], [708, 390], 23]];
const nk = (a: Nokta, b: Nokta, t: number): Nokta => [ara(a[0], b[0], t), ara(a[1], b[1], t)];

/** Eldiven: her parmak ayrı kapanır (0 açık, 1 yumruk). Parmak ucu çizimde y≈410 düzeyindedir. */
export function eldivenCiz(f: Firca, kapa: number[]) {
  const uc: Nokta[] = [];
  const parmak = (i: number, bogum: boolean) => {
    const [a, b, c, en] = ACIK[i], [a2, b2, c2] = KAPALI[i], t0 = kapa[i], e = egri(nk(a, a2, t0), nk(b, b2, t0), nk(c, c2, t0));
    const w = (t: number) => (en + 1.6 * Math.sin(t * Math.PI * 1.6) - 1.5 * t) * (t > 0.86 ? Math.sqrt(Math.max(0, 1 - ((t - 0.86) / 0.14) ** 2)) : 1);
    f.cokgen(serit(e, w, 24), C.milk, C.navy, 5);
    f.tara(serit((t) => { const s = 0.06 + 0.86 * t, [x, y] = e(s), [x2, y2] = e(s + 0.02), l = Math.hypot(x2 - x, y2 - y) || 1, k = w(s) * 0.52; return [x + ((y2 - y) / l) * k, y - ((x2 - x) / l) * k]; }, (t) => w(0.06 + 0.86 * t) * 0.44, 12), C.milkD);
    if (bogum) { const [x, y] = e(0.6), [x2, y2] = e(0.62), l = Math.hypot(x2 - x, y2 - y) || 1, k = w(0.6), nx = -(y2 - y) / l, ny = (x2 - x) / l; f.yol(`M${(x + nx * k * 0.72).toFixed(1)},${(y + ny * k * 0.72).toFixed(1)} Q${(x + (x2 - x) * 3.4).toFixed(1)},${(y + (y2 - y) * 3.4).toFixed(1)} ${(x - nx * k * 0.2).toFixed(1)},${(y - ny * k * 0.2).toFixed(1)}`, null, C.navy, 3); }
    uc[i] = e(0.9);
  };
  parmak(0, false);
  f.yol('M506,64 H698 L690,122 H514Z', C.milk, C.navy, 5); f.tara('M640,68 H694 L688,118 H634Z', C.milkD); f.yol('M512,78 H693', null, C.navy, 3);
  f.elips(546, 98, 11, 11, C.saf, C.navy, 4); f.elips(546, 98, 4, 4, C.safD);
  for (const i of [4, 3, 2, 1]) parmak(i, true);
  f.yol('M524,120 H680 C708,150 722,196 708,234 C704,254 672,262 650,248 C640,264 604,266 596,250 C584,264 550,262 544,246 C524,250 510,238 510,222 C498,190 504,150 524,120Z', C.milk, C.navy, 5);
  f.tara('M646,126 C676,168 674,214 650,250 C676,256 700,246 704,230 C714,196 704,152 678,124Z', C.milkD);
  const [ux, uy] = uc[1]; for (const k of [-9, 0, 9]) { f.cokgen([[ux - 7 + k * 0.5, uy + k - 5], [ux + 5 + k * 0.5, uy + k + 2]], null, C.roseD, 2.6); f.cokgen([[ux + 5 + k * 0.5, uy + k - 5], [ux - 6 + k * 0.5, uy + k + 3]], null, C.roseD, 2.6); }
  for (const [x, y] of [[556, 548], [600, 598], [644, 648]]) f.yol(`M${x},146 Q${(x + y) / 2 - 5},172 ${y},202`, null, C.navy, 5);
}
