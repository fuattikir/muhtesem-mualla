// Sahne parçaları. Ölçüler oyunun birimiyle; her ürün [genişlik, yükseklik, çizim].
const K = (s, f = 'kagitK') => `<g filter="url(#${f})">${s}</g>`;
const T = (x, y, k, s, sx = 1) => `<g transform="translate(${x},${y}) scale(${k * sx},${k})">${s}</g>`;
const R = (x, y, w, h, f, x2 = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${x2}/>`;
const KOYU = '#7C2A44';

// --- Yazı: 1930'lar afiş harfleri. Kalın sol gövde, ince bağlantı. Kutu 100 x 140. ---
const HARF = {
  M: [118, 'M0,0 H30 L62,84 L94,0 H118 V140 H88 V44 L62,112 L36,44 V140 H26 V140 H0Z'],
  U: [100, 'M0,0 H32 V92 C32,118 46,128 62,128 C80,128 88,114 88,92 V0 H100 V94 C100,126 82,142 54,142 C20,142 0,126 0,92Z'],
  H: [100, 'M0,0 H32 V62 H88 V0 H100 V140 H88 V74 H32 V140 H0Z'],
  T: [96, 'M0,0 H96 V14 H64 V140 H32 V14 H0Z'],
  E: [82, 'M0,0 H80 V12 H32 V62 H66 V74 H32 V128 H82 V140 H0Z'],
  S: [88, 'M80,10 V36 H70 C68,20 58,12 42,12 C28,12 22,18 22,27 C22,38 36,43 54,52 C76,63 88,74 88,98 C88,126 68,142 42,142 C24,142 12,138 2,130 V100 H12 C15,120 26,130 42,130 C56,130 62,122 62,112 C62,99 48,94 30,85 C10,75 0,62 0,42 C0,16 18,0 44,0 C60,0 71,4 80,10Z'],
  A: [112, 'M44,0 H66 L112,140 H76 L64,100 H30 L17,140 H4Z M34,88 H60 L46,42Z'],
  L: [80, 'M0,0 H32 V128 H80 V140 H0Z'],
};
HARF['Ş'] = [88, HARF.S[1] + ' M38,142 H50 L48,150 C62,150 66,158 62,166 C58,174 44,176 32,171 L35,163 C44,167 52,166 53,161 C54,156 46,155 36,157Z'];
function yaz(metin, x, y, boy, renk, cizgi = 0, cizgiRenk = C.navy, aralik = 14) {
  const k = boy / 140; let g = 0; const harfler = [...metin].map((h) => { if (h === ' ') { g += 50; return ''; } const [w, d] = HARF[h], s = `<path transform="translate(${g},0)" d="${d}" fill="${renk}" fill-rule="evenodd" stroke="${cizgiRenk}" stroke-width="${cizgi / k}" stroke-linejoin="round" paint-order="stroke"/>`; g += w + aralik; return s; });
  return `<g transform="translate(${x - ((g - aralik) * k) / 2},${y}) scale(${k})">${harfler.join('')}</g>`;
}

// --- Zemin: ipek astar, kapitone ---
function astar(en, boy, sol, sag) {
  let s = R(0, 6, en, boy - 6, C.roseD);
  for (let y = 0; y < boy + 32; y += 32) for (let x = -32; x < en + 32; x += 64) {
    const o = (y / 32) % 2 ? 32 : 0;
    s += `<path d="M${x + o},${y + 10} l32,32 l-32,32 l-32,-32Z" fill="none" stroke="${KOYU}" stroke-width="1.6"/><circle cx="${x + o}" cy="${y + 10}" r="2.2" fill="${C.safD}"/>`;
  }
  s = `<clipPath id="z"><rect x="0" y="0" width="${en}" height="${boy}"/></clipPath><g clip-path="url(#z)">${s}<rect x="0" y="6" width="${en}" height="${boy}" fill="url(#asagi)"/>${R(0, 0, en, 8, C.milk)}${R(0, 0, en, 1.8, C.navy)}${R(0, 7.4, en, 1.8, C.navy)}</g>`;
  if (sol) s += R(0, 0, 1.8, boy, C.navy); if (sag) s += R(en - 1.8, 0, 1.8, boy, C.navy);
  return s;
}
const sandikK = (en, boy, r = 0) => { const [a, b] = r ? [C.navyL, C.navy] : [C.roseD, KOYU]; return T(0, 4, 0.5, trunk(3, 5, en * 2 - 6, boy * 2 - 14, a, b)); };
const yigin = (en, boylar) => { let y = 0; return boylar.map((b, i) => { const s = `<g transform="translate(0,${y})">${sandikK(en, b, i % 2)}</g>`; y += b; return s; }).reverse().join(''); };
const tahta = (en) => P(`M1,1 h${en - 2} v11 h${-en + 2}Z`, C.milk, 1.8) + F(`M2.5,7.5 h${en - 5} v3.4 h${-en + 5}Z`, C.milkD, cr) + Array.from({ length: Math.floor(en / 26) }, (_, i) => F('M0,-3 L2.6,0 L0,3 L-2.6,0Z', i % 2 ? C.navyL : C.rose, `transform="translate(${13 + (i * (en - 26)) / Math.max(1, Math.floor(en / 26) - 1)},4.6)"`)).join('');
/** İskambil kulesinin bir katı. Oyun katları alt alta dizer. */
function kartKat(en, cift) {
  const n = Math.max(1, Math.round(en / 120)); let s = '';
  for (let i = 0; i < n; i++) { const cx = (en * (i + 0.5)) / n; s += [-1, 1].map((d) => T(cx + d * 21, 45, 0.36, card(0, 0, 118, 236, d * -9, (i + cift + (d > 0 ? 1 : 0)) % 2 ? 'k' : 'h'))).join(''); }
  return `<rect x="${en * 0.5 - n * 46}" y="87" width="${n * 92}" height="5" fill="#0A3837"/><g filter="url(#uzak)">${s}</g>`;
}
const siginakK = () => K([22, 128].map((x, i) => G(x, 50, 0.42, i ? -7 : 7, P('M-52,-92 h104 v184 h-104Z', C.navyL) + P('M-41,-81 h82 v162 h-82Z', C.navy, 3) + [-52, 0, 52].map((k) => F(`M0,${k - 22} L18,${k} L0,${k + 22} L-18,${k}Z`, C.saf)).join(''))).join('') + tahta(150));
/** Sahne salıncağı: burgulu ipler, düğümler, kumaş etek. */
const makaraK = () => [12, 98].map((x) => L(`M${x},4 V-400`, C.navy, 4.4) + L(`M${x},4 V-400`, C.saf, 2.8) + `<path d="M${x},4 V-400" stroke="${C.safD}" stroke-width="2.8" stroke-dasharray="3 5"/>`).join('') + K(Array.from({ length: 5 }, (_, i) => P(`M${5 + i * 20},9 h20 c-1,11 -7,13 -10,13 c-3,0 -9,-2 -10,-13Z`, i % 2 ? C.rose : C.roseD, 1.6)).join('') + tahta(110) + [12, 98].map((x) => `<circle cx="${x}" cy="6" r="4" fill="${C.saf}" stroke="${C.navy}" stroke-width="1.6"/>`).join(''));
function mendil(en) {
  const n = Math.round(en / 42), a = en / n; let s = '';
  for (let i = 0; i < n; i++) s += P(`M${i * a},5 Q${(i + 0.5) * a},-3 ${(i + 1) * a},5 L${(i + 1) * a - 3},16 Q${(i + 0.5) * a},26 ${i * a + 3},16Z`, [C.saf, C.rose, C.milk][i % 3], 1.8);
  for (let i = 0; i <= n; i++) s += `<circle cx="${i * a}" cy="9" r="4.4" fill="${[C.rose, C.milk, C.saf][i % 3]}" stroke="${C.navy}" stroke-width="1.7"/>`;
  return K(s);
}
const lamba = (acik) => (acik ? `<path d="M6,2 L-6,-34 H46 L34,2Z" fill="#F6D98A" opacity=".42" transform="translate(0,22)"/>` : '') + K(P('M8,40 C5,18 35,18 32,40Z', acik ? C.saf : C.g2, 1.8) + L('M20,22 V40 M13,24 L11,40 M27,24 L29,40', acik ? C.safD : C.g1, 1.6) + P('M4,40 H36 V46 H4Z', C.navyL, 1.8));

// --- Eldiven ---
// Boğumlu parmaklar, ayrı duran başparmak, yıpranmış işaret parmağı. a: 0 açık, 1 kapalı.
function parmak(p, q, r, en, uc = 1) {
  const c = egri(p, q, r), w = (t) => (en + 1.6 * Math.sin(t * Math.PI * 1.6) - 1.5 * t) * (t > 0.86 ? Math.sqrt(Math.max(0, 1 - ((t - 0.86) / 0.14) ** 2)) : 1);
  const kat = (t) => { const [x, y] = c(t), [x2, y2] = c(t + 0.02), l = Math.hypot(x2 - x, y2 - y) || 1, nx = -(y2 - y) / l, ny = (x2 - x) / l, k = w(t); return L(`M${x + nx * k * 0.72},${y + ny * k * 0.72} Q${x + (x2 - x) * 3.4},${y + (y2 - y) * 3.4} ${x - nx * k * 0.2},${y - ny * k * 0.2}`, C.navy, 3); };
  const golge = tup((t) => { const [x, y] = c(0.06 + 0.86 * t), [x2, y2] = c(0.08 + 0.86 * t), l = Math.hypot(x2 - x, y2 - y) || 1, k = w(0.06 + 0.86 * t) * 0.52; return [x + ((y2 - y) / l) * k, y - ((x2 - x) / l) * k]; }, (t) => w(0.06 + 0.86 * t) * 0.44);
  return P(tup(c, w, 30), C.milk, 5) + F(golge, C.milkD, cr) + (uc ? kat(0.6) : '');
}
function elK(a) {
  const kol = P('M508,-1200 H694 L680,78 H524Z', C.navyL) + F('M636,-1200 H692 L678,76 H626Z', C.navy, cr) + [548, 584].map((x) => L(`M${x},-1200 L${x + 3},66`, '#3A4778', 3)).join('');
  const manset = P('M506,64 H698 L690,122 H514Z', C.milk) + F('M640,68 H694 L688,118 H634Z', C.milkD, cr) + L('M512,78 H693', C.navy, 3) + `<circle cx="546" cy="98" r="11" fill="${C.saf}" stroke="${C.navy}" stroke-width="4"/><circle cx="546" cy="98" r="4" fill="${C.safD}"/>`;
  const avuc = P('M524,120 H680 C708,150 722,196 708,234 C704,254 672,262 650,248 C640,264 604,266 596,250 C584,264 550,262 544,246 C524,250 510,238 510,222 C498,190 504,150 524,120Z', C.milk) + F('M646,126 C676,168 674,214 650,250 C676,256 700,246 704,230 C714,196 704,152 678,124Z', C.milkD, cr);
  const damar = [[556, 548], [600, 598], [644, 648]].map(([x, y]) => L(`M${x},146 Q${(x + y) / 2 - 5},172 ${y},202`, C.navy, 5)).join('');
  const kapali = [[[690, 176], [764, 240], [690, 344], 27], [[538, 216], [454, 296], [540, 380], 25], [[576, 226], [522, 316], [584, 392], 26], [[620, 226], [606, 316], [634, 390], 26], [[664, 216], [690, 306], [680, 372], 23]];
  const acik = [[[690, 172], [786, 206], [806, 306], 27], [[538, 212], [446, 262], [430, 362], 25], [[576, 226], [518, 314], [514, 404], 26], [[620, 228], [614, 326], [610, 414], 26], [[664, 216], [704, 306], [708, 390], 23]];
  const p = acik.map((q, i) => q.map((v, j) => (Array.isArray(v) ? v.map((w, l) => w + (kapali[i][j][l] - w) * Math.max(0, Math.min(1, a + (a > 0 && a < 1 ? (i - 2) * 0.14 : 0)))) : v)));
  const [ux, uy] = egri(p[1][0], p[1][1], p[1][2])(0.9), dikis = [-9, 0, 9].map((k) => L(`M${ux - 7 + k * 0.5},${uy + k - 5} l12,7 M${ux + 5 + k * 0.5},${uy + k - 5} l-11,8`, C.roseD, 2.6)).join('');
  return kol + parmak(...p[0], 0) + manset + parmak(...p[4]) + parmak(...p[3]) + parmak(...p[2]) + parmak(...p[1]) + avuc + dikis + damar; // avuç parmak köklerini örter
}
/** Paşa: tombul güvercin, küçük fesiyle. Sola bakar. kanat: 0 kapalı, 1 yukarı, 2 aşağı; egik: başını yana eğer. */
const pasaCiz = (kanat, egik) => {
  const kafa = `<g transform="rotate(${egik} 24 24)">` + P('M12,24 C10,12 20,7 28,9 C37,11 40,22 35,32 L16,34 C13,31 12,28 12,24Z', C.milk, 1.8) + P('M13,22 L4,26 L13,29Z', C.saf, 1.5) + `<circle cx="19" cy="20" r="2.300" fill="${C.navy}"/><circle cx="18.300" cy="19.300" r=".8" fill="#fff"/>` + F('M22,27 a4,2.600 0 1 0 8,0 a4,2.600 0 1 0 -8,0Z', C.rose, cr) + P('M20,9 L22,-3 C27,-5.500 32,-4.500 35,-2 L35,11 C30,7 25,7 20,9Z', C.roseD, 1.7) + L('M29,-4.500 C36,-8 41,-3 40,4', C.navy, 1.4) + P('M38.500,3 h3 l1.200,6 h-5.400Z', C.saf, 1.1) + '</g>';
  const kanatlar = [P('M40,30 C54,24 68,32 70,44 C58,52 44,50 38,42Z', C.milkD, 1.8) + L('M50,40 L62,42 M48,45 L58,47', C.navy, 1.3), P('M42,34 C40,18 50,2 68,-4 C70,8 66,14 70,18 C66,22 68,26 64,30 C58,36 50,38 42,34Z', C.milkD, 1.8) + L('M52,26 L62,10 M57,29 L66,20', C.navy, 1.3), P('M40,36 C52,36 66,44 70,60 C60,62 56,58 50,60 C44,56 38,46 40,36Z', C.milkD, 1.8) + L('M50,46 L62,56 M46,50 L54,58', C.navy, 1.3)][kanat];
  return K(`<g transform="translate(4,11)">` + P('M56,36 L80,26 L77,35 L83,40 L76,44 L58,46Z', C.milkD, 1.8) + (kanat ? '' : L('M36,56 v7 M46,56 v7 M32,63 h7 M42,63 h7', C.saf, 2.2)) + P('M16,32 C10,46 20,60 40,60 C60,60 70,48 64,36 C58,26 44,22 34,24Z', C.milk, 1.8) + F('M16,40 C24,54 50,58 64,44 C62,56 50,60 40,60 C24,60 14,52 16,40Z', C.milkD, cr) + kanatlar + kafa + '</g>');
};
const bulut = (r) => { const d = [[-30, 6, 18], [30, 8, 19], [-13, -10, 21], [15, -11, 22], [0, 9, 24]]; return d.map((p) => `<circle cx="${40 + p[0] * r}" cy="${34 + p[1] * r}" r="${p[2] * r}" fill="${C.milk}" stroke="${C.navy}" stroke-width="3"/>`).join('') + d.map((p) => `<circle cx="${40 + p[0] * r}" cy="${34 + p[1] * r}" r="${p[2] * r - 1}" fill="${C.milk}"/>`).join('') + F(`M${40 - 30 * r},${40 + 4 * r} q${30 * r},${20 * r} ${62 * r},0 q${-10 * r},${22 * r} ${-30 * r},${18 * r} q${-24 * r},0 ${-32 * r},${-18 * r}Z`, C.milkD, cr); };
const kap = (d, r) => K(`<g transform="translate(12,12)">${P(d, r, 1.6)}</g>`);

// --- Arka plan ---
const EN_ARKA = 900;
function arkaplan() { let s = R(0, 0, EN_ARKA, 330, C.bg); for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 1.1 - 0.15, q = (t) => [450 + cos(t) * 1100, -60 + sin(t) * 900]; s += F(`M450,-60 L${q(a)} L${q(a + 0.07)}Z`, '#0D504D'); } return s + `<rect width="${EN_ARKA}" height="330" fill="url(#karart)"/>`; }
function istanbul() {
  const r = '#13605A', w = 1200, min = (x, h = 74) => `M${x - 2.4},150 V${150 - h} H${x - 4} V${147 - h} H${x - 2} V${134 - h} L${x},${120 - h} L${x + 2},${134 - h} V${147 - h} H${x + 4} V${150 - h} H${x + 2.4} V150Z`;
  const kubbe = (x, g) => `M${x - g},150 V${150 - g * 0.5} H${x - g * 0.82} C${x - g * 0.82},${150 - g * 1.2} ${x - g * 0.3},${150 - g * 1.46} ${x},${150 - g * 1.52} L${x + 1},${150 - g * 1.7} L${x + 2},${150 - g * 1.52} C${x + g * 0.32},${150 - g * 1.46} ${x + g * 0.84},${150 - g * 1.2} ${x + g * 0.84},${150 - g * 0.5} H${x + g} V150Z`;
  let ev = 'M0,150', t = 7, isik = ''; for (let x = 0; x < w; ) { t = (t * 73 + 41) % 97; const e = 16 + (t % 22), h = 14 + (t % 26); ev += ` V${150 - h} H${Math.min(w, x + e)}`; for (let q = 0; q < 3; q++) if ((t * (q + 3)) % 5 < 2) isik += `<rect x="${x + 4 + ((t * (q + 1) * 7) % Math.max(1, e - 9))}" y="${150 - h + 5 + ((t * (q + 2) * 3) % Math.max(1, h - 11))}" width="2.6" height="3.8" fill="#E9B44A" opacity="${0.45 + 0.13 * q}"/>`; x += e; } ev += ' V150Z';
  const kule = (x) => `M${x - 13},150 V68 H${x - 16} V60 H${x - 12} L${x},26 L${x + 12},60 H${x + 16} V68 H${x + 13} V150Z`;
  let s = `<g fill="${r}"><path d="${ev}"/><path d="${kubbe(260, 58)}"/><path d="${min(186)}"/><path d="${min(334)}"/><path d="${kubbe(720, 42)}"/><path d="${min(664, 60)}"/><path d="${min(776, 60)}"/><path d="${kule(980)}"/><path d="${kubbe(1110, 28)}"/><path d="${min(1072, 46)}"/></g>${isik}${[973, 980, 987].map((x) => `<rect x="${x - 1.4}" y="74" width="2.8" height="5" fill="#E9B44A" opacity=".7"/>`).join('')}<g fill="none" stroke="#2F8278" stroke-width="1.7" stroke-linecap="round">${[[120, 60], [142, 48], [460, 74], [560, 40], [585, 54]].map(([x, y]) => `<path d="M${x - 7},${y - 2} q4,-5 7,1 q3,-6 7,-1"/>`).join('')}</g>`;
  const dalga = (y, c, o) => { let d = `M${-o},${y}`; for (let x = -o; x < w + 40; x += 30) d += ' q15,-11 30,0'; return F(`${d} V230 H${-o}Z`, c); };
  return s + dalga(152, '#166A62', 0) + dalga(168, '#125C56', 15) + dalga(186, C.bg, 0);
}
function tepeler() { const w = 1050; let s = ''; for (const [y, c, o, h] of [[70, '#114F4C', 0, 60], [104, '#0F4745', 87.5, 46]]) { let d = `M${-o},200 V${y}`; for (let x = -o; x < w + 180; x += 175) d += ` c40,${-h} 135,${-h} 175,0`; s += F(`${d} V200Z`, c); for (let x = -o; x < w + 180; x += 175) s += `<path d="M${x + 87},${y - h * 0.72} V200 M${x + 48},${y - h * 0.55} C${x + 30},${y + 30} ${x + 20},170 ${x + 14},200 M${x + 126},${y - h * 0.55} C${x + 146},${y + 30} ${x + 156},170 ${x + 162},200" fill="none" stroke="#0B3F3E" stroke-width="2"/>`; } return s; }
const vapur = () => T(76, 78, 0.62, F('M-108,-16 H112 L90,22 H-86Z M-70,-40 H72 V-16 H-70Z M-40,-60 H42 V-40 H-40Z', '#4E9489') + F('M-10,-100 H16 V-60 H-10Z', '#4E9489') + F('M-10,-92 H16 V-78 H-10Z', C.roseD) + [-56, -34, -12, 10, 32, 54].map((x) => `<circle cx="${x}" cy="-28" r="5" fill="${C.saf}"/>`).join(''));
const perdeK = () => {
  let s = R(0, -4, 462, 338, C.roseD) + '<defs><linearGradient id="pk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2A0F24" stop-opacity=".62"/><stop offset=".28" stop-color="#2A0F24" stop-opacity="0"/><stop offset=".8" stop-color="#2A0F24" stop-opacity="0"/><stop offset="1" stop-color="#2A0F24" stop-opacity=".4"/></linearGradient></defs>';
  for (let i = 0; i < 9; i++) { const x = i * 52, k = (i % 3) * 3;
    s += F(`M${x + 8},-4 C${x + 3},110 ${x + 14},220 ${x + 6 + k},334 H${x + 30 + k} C${x + 34},220 ${x + 24},110 ${x + 30},-4Z`, C.rose) + F(`M${x + 13},-4 C${x + 8},110 ${x + 19},220 ${x + 11 + k},334 H${x + 17 + k} C${x + 24},220 ${x + 14},110 ${x + 19},-4Z`, '#EE92A4') + F(`M${x + 24},-4 C${x + 20},110 ${x + 30},220 ${x + 25 + k},334 H${x + 35 + k} C${x + 38},220 ${x + 29},110 ${x + 34},-4Z`, C.roseD, cr) + F(`M${x + 38},-4 C${x + 35},110 ${x + 44},220 ${x + 40},334 H${x + 53} C${x + 54},220 ${x + 48},110 ${x + 51},-4Z`, KOYU) + F(`M${x + 43},-4 C${x + 41},110 ${x + 49},220 ${x + 46},334 H${x + 52} V-4Z`, '#551B36', cr); }
  s += '<rect x="0" y="-4" width="462" height="338" fill="url(#pk)"/>';
  for (let x = -6; x < 470; x += 26) s += F(`M${x},298 H${x + 26} V310 C${x + 24},324 ${x + 2},324 ${x},310Z`, C.saf) + F(`M${x + 14},299 H${x + 25} V310 C${x + 24},320 ${x + 18},321 ${x + 13},320Z`, C.safD, cr) + L(`M${x},310 C${x + 2},324 ${x + 24},324 ${x + 26},310`, C.navy, 1.7) + `<path d="M${x + 13},321 v8" stroke="${C.navy}" stroke-width="4.6" stroke-linecap="round"/><path d="M${x + 13},321 v8" stroke="${C.saf}" stroke-width="2.6" stroke-linecap="round"/>`;
  return s + R(0, 293, 462, 7, C.safD) + L('M0,293 H462 M0,300 H462', C.navy, 1.8) + L('M460.5,-4 V334', C.navy, 3);
};
const kapak = () => K(T(134, 308, 0.72, M2({ ...KARELER.dur[2], yuz: 'kurnaz', k: [-40, -42], k2: [-18, -42], aB: { e: [-60, 44], h: [-16, 88], r: 165 }, aF: { e: [88, 50], h: [126, -14], r: 4, open: 1 }, once: G(160, -152, 0.62, 8, hat(false)) })));
const masaK = () => K(P('M14,22 C10,70 2,100 0,128 H170 C168,100 160,70 156,22Z', C.navyL, 2) + F('M100,24 H155 C160,70 166,100 168,126 H120Z', C.navy, cr) + P('M4,8 H166 V20 L150,32 L134,20 L118,32 L102,20 L85,32 L68,20 L52,32 L36,20 L20,32 L4,20Z', C.saf, 2) + P('M2,4 H168 V13 H2Z', C.milk, 2) + F('M85,56 l9,26 l27,1 l-22,17 l8,26 l-22,-15 l-22,15 l8,-26 l-22,-17 l27,-1Z', C.saf));

function afis() {
  let s = R(0, 0, 300, 420, C.navy) + `<clipPath id="a"><rect x="9" y="9" width="282" height="402"/></clipPath><g clip-path="url(#a)">` + R(0, 0, 300, 420, C.bg);
  for (let i = 0; i < 20; i++) { const a = (i / 20) * TAU, q = (t) => [150 + cos(t) * 420, 250 + sin(t) * 420]; s += F(`M150,250 L${q(a)} L${q(a + 0.157)}Z`, C.g1); }
  s += `<circle cx="150" cy="232" r="98" fill="${C.saf}" stroke="${C.navy}" stroke-width="3"/>`;
  s += T(72, 196, 0.4, card(0, 0, 118, 176, -24, 'k')) + T(232, 190, 0.4, card(0, 0, 118, 176, 22, 'h'));
  s += K(T(146, 262, 0.44, M2({ ...KARELER.cik[1], yarim: 1 }))) + K(T(150, 296, 1.02, hat(true))) + K(T(76, 270, 0.42, dove(0, 0, 1, 1))) + K(T(226, 270, 0.42, dove(0, 0, 1, -1)));
  s += R(0, 9, 300, 78, C.roseD) + R(0, 85, 300, 3, C.navy);
  return s + '</g>' + yaz('MUHTEŞEM', 150, 21, 22, C.milk) + yaz('MUALLA', 150, 50, 30, C.saf) + `<rect x="5" y="5" width="290" height="410" fill="none" stroke="${C.saf}" stroke-width="2"/>`;
}
const baslik = () => yaz('MUHTEŞEM', 210, 10, 40, C.milk, 7) + yaz('MUALLA', 210, 66, 84, C.saf, 9, C.navy, 16);

const EK_TANIM = `<filter id="kagitK" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="dilate" radius="1.5" result="g"/><feFlood flood-color="${C.milk}"/><feComposite in2="g" operator="in" result="k"/><feOffset in="g" dx="1.6" dy="2.6" result="o"/><feFlood flood-color="#06201F" flood-opacity=".45"/><feComposite in2="o" operator="in" result="s"/><feMerge><feMergeNode in="s"/><feMergeNode in="k"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="uzak"><feColorMatrix values=".42 0 0 0 .02  0 .5 0 0 .15  0 0 .5 0 .15  0 0 0 1 0"/></filter>
<linearGradient id="asagi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${KOYU}" stop-opacity="0"/><stop offset=".16" stop-color="#4A1B36" stop-opacity=".12"/><stop offset=".62" stop-color="#2A1030" stop-opacity=".82"/><stop offset="1" stop-color="#1D0D28" stop-opacity=".94"/></linearGradient>
<linearGradient id="karart" x1="0" y1="0" x2="0" y2="1"><stop offset=".45" stop-color="#062C2C" stop-opacity="0"/><stop offset="1" stop-color="#062C2C" stop-opacity=".65"/></linearGradient>
<linearGradient id="isikG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6D98A" stop-opacity=".62"/><stop offset="1" stop-color="#F6D98A" stop-opacity=".2"/></linearGradient>`;

const M4 = (s) => `<g transform="translate(4,4)">${s}</g>`; // kâğıt kenarına yer
const DEKOR = {
  zemin: [128, 170, astar(128, 170)], zeminSol: [6, 170, astar(6, 170, 1, 0)], zeminSag: [6, 170, astar(6, 170, 0, 1)],
  sandik_120: [128, 56, M4(K(sandikK(120, 48, 1)))], sandik_130: [138, 104, M4(K(yigin(130, [44, 52])))], sandik_60: [68, 56, M4(K(sandikK(60, 48)))],
  sandik_300: [308, 268, M4(K(yigin(300, [62, 78, 60, 60])))], sandik_170: [178, 218, M4(K(yigin(170, [64, 72, 74])))],
  ...Object.fromEntries([150, 370, 110, 180].flatMap((e) => [[`kart_${e}`, [e + 8, 24, M4(K(tahta(e)))]], [`kat_${e}_0`, [e, 92, kartKat(e, 0)]], [`kat_${e}_1`, [e, 92, kartKat(e, 1)]]])),
  siginak: [182, 112, T(16, 4, 1, siginakK())], makara: [118, 226, `<g transform="translate(4,194)">${makaraK()}</g>`],
  mendil_80: [96, 36, `<g transform="translate(8,4)">${mendil(80)}</g>`], mendil_210: [226, 36, `<g transform="translate(8,4)">${mendil(210)}</g>`],
  lamba0: [44, 56, `<g transform="translate(2,4)">${lamba(false)}</g>`], lamba1: [64, 62, `<g transform="translate(12,10)">${lamba(true)}</g>`],
  ...Object.fromEntries([0, 0.33, 0.67, 1].map((a, i) => [`el${i}`, [250, 440, `<g transform="translate(-181,210)">${K(T(0, 0, 0.51, elK(a)))}</g>`]])),
  golge: [130, 16, `<ellipse cx="65" cy="8" rx="64" ry="7" fill="${C.navy}" opacity=".5"/><ellipse cx="65" cy="8" rx="64" ry="7" fill="url(#tehlikeK)"/>`],
  isik: [240, 330, F('M52,0 H188 L240,330 H0Z', 'url(#isikG)')], agiz: [220, 34, F('M0,0 C14,42 206,42 220,0Z', C.saf) + L('M2,0 C16,41 204,41 218,0', C.navy, 3)],
  sapka: [58, 46, K(T(29, 38, 0.27, hat(false)))], sapkaTers: [58, 46, K(T(29, 9, 0.27, hat(true)))],
  ...Object.fromEntries(['M', 'U', 'A', 'L'].map((h) => [`harf_${h}`, [40, 44, K(yaz(h, 20, 7, 28, C.saf, 3))]])),
  ...Object.fromEntries(['M', 'U', 'A', 'L'].map((h) => [`bos_${h}`, [40, 44, `<g opacity=".55">${yaz(h, 20, 7, 28, C.navy, 3, C.milk)}</g>`]])),
  pasa0: [94, 80, pasaCiz(0, 0)], pasa1: [94, 80, pasaCiz(0, -13)], pasa2: [94, 80, pasaCiz(1, 4)], pasa3: [94, 80, pasaCiz(2, 4)],
  duman1: [110, 96, T(15, 14, 1, bulut(0.7))], duman2: [110, 96, T(15, 14, 1, bulut(1))],
  karo: [24, 24, kap('M0,-9 L7,0 L0,9 L-7,0Z', C.rose)], kupa: [24, 24, kap('M0,8 C-14,-2 -7,-11 0,-4 C7,-11 14,-2 0,8Z', C.roseD)], yildiz: [24, 24, kap('M0,-9 L2.6,-3 L9,-2.6 L4,1.6 L5.8,8 L0,4.4 L-5.8,8 L-4,1.6 L-9,-2.6 L-2.6,-3Z', C.saf)],
  tabela: [206, 74, K(`<g transform="translate(6,6)">${P('M0,0 H194 V60 H0Z', C.milk, 2.4)}<path d="M6,6 H188 V54 H6Z" fill="none" stroke="${C.saf}" stroke-width="2.6"/>${[[0, 0], [194, 0], [0, 60], [194, 60]].map(([x, y]) => F('M0,-7 L5.500,0 L0,7 L-5.500,0Z', C.roseD, `transform="translate(${x === 0 ? 14 : 180},${y === 0 ? 14 : 46}) scale(.7)"`)).join('')}${[25, 169].map((x) => `<circle cx="${x}" cy="3" r="3.4" fill="${C.saf}" stroke="${C.navy}" stroke-width="1.4"/>`).join('')}</g>`)],
  vapur: [152, 96, vapur()], masa: [178, 136, M4(masaK())],
};
function simge() { let s = R(0, 0, 180, 180, C.bg); for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU, q = (t) => [90 + cos(t) * 160, 96 + sin(t) * 160]; s += F(`M90,96 L${q(a)} L${q(a + 0.196)}Z`, C.g1); } return s + K(T(92, 160, 0.52, bas({ yuz: 'kurnaz', k: [-22, -30], k2: [2, -30], bag: [-84, -20] }, 0, 0))); }
const TANIM = defs2.replace('</defs>', EK_TANIM + `<pattern id="tehlikeK" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><rect width="4" height="8" fill="${C.rose}"/></pattern></defs>`);
const BUYUK = { arkaplan: [EN_ARKA, 330, arkaplan(), 2], istanbul: [1200, 230, istanbul(), 2, 1], tepeler: [1050, 200, tepeler(), 2, 1], kapak: [308, 446, kapak(), 3], perde: [462, 330, perdeK(), 2], afis: [300, 420, afis(), 2.4], baslik: [420, 170, baslik(), 2.4] };
