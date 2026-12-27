// 11. bölümün parçaları: dikişlerinden sökülen şapkanın astarı. Fırfırlı dansçı kılıçlar, sarkan yamalar, Eldiven'in iğnesi, terzi köşesi, kılıç sandığı.
const K11 = { sarap: '#5E2142', sarapK: '#3B1231', sarapA: '#86355D', gul: '#E2506E', gulK: '#9C2C4B', petrol: '#2FA39A', petrolK: '#1B6A6C', hic: '#090A1A', altin: '#EDB648', altinK: '#B5781F', altinA: '#FFE6A6', celik: '#CBD8E4', celikK: '#8EA3B9', celikA: '#F6FAFE', ten: '#FBF4E6', tenK: '#D9C9BC', sac: '#1B1630', krem: '#F8EBCD', kremK: '#D3B784', ip: '#D23A50', ipA: '#F59AA6' };
const ETEK11 = [[K11.gul, K11.gulK, '#FFB3C0'], [C.saf, C.safD, '#FFE6A6'], [K11.petrol, K11.petrolK, '#A6E6DC'], ['#FDF6E6', '#E2506E', '#FFFFFF']]; // sonuncusu üstüne basılanlardır: beyaz etek, güler yüz

// --- Kılıç dansçısı: çelik tek bacak, fırfırlı etek. h: 0 burnu havada bekler, 1 gözünü açar, eteğini kaldırır, 2 vurur ---
/** Dalgalı etek ucu: soldan sağa n fisto. */
const fisto11 = (x0, y0, x1, y1, n, r) => { let d = ''; const dx = (x1 - x0) / n, dy = (y1 - y0) / n; for (let i = 0; i < n; i++) d += ` q${dx / 2},${dy / 2 + r} ${dx},${dy}`; return d; };
function etek11(r, h) {
  const [a, k, p] = ETEK11[r]; let s = ''; const kat = (w, y, b, f, n, q) => P(`M-9,${y - b} C-14,${y - b * 0.5} ${-w * 0.9},${y - b * 0.34 - q} ${-w},${y - q}${fisto11(-w, y - q, 0, y + 2, n, 7)}${fisto11(0, y + 2, w, y - q, n, 7)} C${w * 0.9},${y - b * 0.34 - q} 14,${y - b * 0.5} 9,${y - b}Z`, f, 2.4);
  const [w, q] = [[27, 1], [37, 9], [48, 17]][h]; s += kat(w, 0, 32, k, 4, q) + kat(w * 0.84, -7, 25, a, 4, q * 0.9) + kat(w * 0.6, -15, 16, p, 3, q * 0.7);
  return s + L(`M${-w * 0.5},${-5 - q * 0.6} q4,-7 9,-9 M${w * 0.5},${-5 - q * 0.6} q-4,-7 -9,-9`, k, 2.2);
}
function kafa11(r, h, x = 0, y = -73, don = 0) {
  const [a, k] = ETEK11[r]; let s = yv8(-9, -12, 8, K11.sac, 2.2) + P('M-14,2 C-17,-14 -6,-20 2,-19 C12,-18 17,-9 14,3 C10,-3 5,-7 -2,-8 C-7,-7 -11,-4 -14,2Z', K11.sac, 2.2);
  s = P('M-13,-3 C-14,9 -7,16 1,16 C9,16 14,8 13,-3 C12,-13 -12,-13 -13,-3Z', K11.ten, 2.4) + F('M-12,2 C-10,11 -4,15 2,15 C-4,10 -6,4 -7,-6Z', K11.tenK, cr) + s;
  s += [[-14, -20, a], [-6, -23, a], [-11, -13, k]].map(([u, v, f]) => yv8(u, v, 4.4, f, 1.8)).join('') + L('M-17,-15 l-5,3', '#6FA35A', 3);
  if (r === 3) s += `<circle cx="-2" cy="0" r="${h === 2 ? 2 : 2.8}" fill="${C.navy}"/><circle cx="8" cy="0" r="${h === 2 ? 2 : 2.8}" fill="${C.navy}"/><circle cx="-1.200" cy="-1" r="0.900" fill="#fff"/><circle cx="8.800" cy="-1" r="0.900" fill="#fff"/>` + L('M-6,-6 q4,-4 8,-1 M5,-7 q4,-3 7,1', C.navy, 1.8);
  else if (h === 0) s += L('M-5,0 q3.500,3 7,0 M5,0 q3,3 6,0', C.navy, 2.2) + L('M-6,1 l-2.500,1.500 M11.500,1 l2,1.500', C.navy, 1.6) + L('M-6,-6 q4,-4 8,-2 M5,-8 q4,-1 6,2', C.navy, 1.8);
  else if (h === 1) s += L('M-5,0 q3.500,3 7,0', C.navy, 2.2) + `<ellipse cx="8" cy="-0.500" rx="4.200" ry="4.800" fill="#fff" stroke="${C.navy}" stroke-width="1.800"/><circle cx="8.800" cy="0.500" r="2.200" fill="${C.navy}"/>` + L('M4,-9 q5,-4 9,0 M-6,-5 q4,-3 8,-1', C.navy, 1.8) + L('M11,-4 l3,-2', C.navy, 1.5);
  else s += L('M-6,-3 l6,2.500 l-6,2.500 M12,-3 l-6,2.500 l6,2.500', C.navy, 2.2);
  s += r === 3 ? P('M-3,6 q5,3 11,-1 q-1,8 -6,8 q-4,0 -5,-7Z', K11.gulK, 1.6) : h === 2 ? P('M-1,7 q4,-2 7,0 q0,6 -3.500,6 q-3.500,0 -3.500,-6Z', K11.gulK, 1.6) : F('M-1,8 q2,-2.400 3.500,-1 q1.500,-1.400 3.500,1 q-3.500,4 -7,0Z', K11.gul); s += `<circle cx="9.500" cy="6" r="1" fill="${C.navy}"/><ellipse cx="-6" cy="6" rx="3.400" ry="2.200" fill="#F2A0A8" opacity=".9"/>`;
  return `<g transform="translate(${x},${y}) rotate(${don})">${s}</g>`;
}
const el11 = (x, y) => yv8(x, y, 4.6, K11.ten, 2), kol11 = (d, f) => L(d, C.navy, 9.4) + L(d, f, 5.2);
const kast11 = (x, y, r) => `<g transform="translate(${x},${y}) rotate(${r})">${P('M-5,0 a5,5 0 0 1 10,0Z', '#6B3A1E', 1.6) + P('M-5,1 a5,5 0 0 0 10,0Z', '#8A4E29', 1.6)}</g>`;
function dansci11(r, h) {
  const [a, k] = ETEK11[r]; let s = ''; const kol = [['M-9,-51 Q-28,-46 -13,-31', 'M9,-51 Q28,-46 13,-31'], ['M-9,-51 Q-28,-46 -13,-31', 'M9,-52 Q26,-62 16,-88'], ['M-9,-52 Q-28,-62 -17,-90', 'M9,-52 Q28,-62 17,-90']][h];
  s += kol11(kol[0], a) + kol11(kol[1], a) + (h === 2 ? el11(-17, -92) + kast11(-17, -99, -14) : '') + (h ? el11(17, -91) + kast11(17, -98, 14) : '');
  s += P('M-10,-55 C-4,-59 4,-59 10,-55 C11,-46 6,-40 7,-28 H-7 C-6,-40 -11,-46 -10,-55Z', a, 2.4) + F('M-9,-53 C-8,-45 -5,-40 -6,-29 L-1,-29 C-1,-40 -4,-46 -3,-56Z', k, cr) + L('M-3,-50 l6,5 M3,-50 l-6,5 M-3,-42 l6,5 M3,-42 l-6,5', K11.altinA, 1.5) + P('M-4,-62 h8 v6 q-4,4 -8,0Z', K11.ten, 1.8);
  s += etek11(r, h) + P('M-10,-1 H10 L8,7 H-8Z', K11.altin, 2.2) + L('M-6,2 h12', K11.altinA, 1.6) + kafa11(r, h, 0, -73, h === 2 ? 0 : h ? 4 : -8);
  return K(s);
}
/** Kılıcın çeliği: ucu altta. */
const bicak11 = (boy) => K(P(`M-9,0 H9 V${boy - 26} L0,${boy} L-9,${boy - 26}Z`, K11.celik, 2.4) + F(`M1,2 H7.800 V${boy - 27} L1,${boy - 4}Z`, K11.celikK) + F(`M-6.500,4 h3 V${boy - 30} l-3,-4Z`, K11.celikA) + L(`M0,6 V${boy - 34}`, C.navy, 1.2, 'opacity=".5"') + F(`M-8,${boy * 0.4} H8 V${boy - 28} L0,${boy - 6} L-8,${boy - 28}Z`, '#5D7690', `${cr} opacity=".5"`));
/** Üstüne basılan kılıcın krem yolluğu ve ucundaki mantar: incitmez, basamaktır. */
const serit11 = (B, x0 = 6) => P(`M${x0},-3 H${B - 26} V4 H${x0}Z`, K11.krem, 2.2) + R(x0 + 1, 1.2, B - 28 - x0, 2, K11.kremK) + Array.from({ length: Math.floor((B - 34 - x0) / 13) }, (_, i) => L(`M${x0 + 6 + i * 13},-3 l5,7 M${x0 + 11 + i * 13},-3 l-5,7`, K11.ip, 1.7)).join('') + [x0 + 8, B - 38].map((x) => P(`M${x},4 h9 l-1.500,15 l-3,-3.500 l-3,3.500Z`, K11.ip, 1.8)).join('') + P(`M${B - 16},-2.500 q14,-1.500 16,4 v11 q-2,5.500 -16,4Z`, '#C98B4E', 2.2) + F(`M${B - 8},0 q6,0 6.500,3 v9 q-1,3.500 -6.500,3Z`, '#8A5527', cr);
/** Yatay atılan: bıçağın üstüne basılır, gövde solda kuğu gibi uzanır. (0,0): bıçağın sol üst köşesi. */
function kosan11(r, h) {
  const [a, k] = ETEK11[r], B = 152; let s = kol11(h === 2 ? 'M-34,4 Q-56,20 -74,10' : 'M-34,4 Q-52,26 -66,30', a) + (h === 2 ? el11(-77, 9) : el11(-68, 31)) + kol11(h ? 'M-32,-2 Q-26,-28 -6,-40' : 'M-32,-2 Q-40,-26 -22,-38', a) + (h ? el11(-4, -42) + kast11(1, -48, 40) : el11(-20, -40));
  s += P(`M-6,0 H${B - 24} L${B},7 L${B - 24},13 H-6Z`, K11.celik, 2.4) + F(`M-4,8 H${B - 25} L${B - 4},7.500 L${B - 25},12 H-4Z`, K11.celikK) + F(`M-4,1 H${B - 26} l6,3 H-4Z`, '#FFFFFF') + F(`M${B * 0.3},9 H${B - 26} L${B - 8},7.500 L${B - 26},12 H${B * 0.3}Z`, '#5D7690', `${cr} opacity=".5"`);
  s += serit11(B);
  s += P('M-38,-5 C-40,2 -40,9 -38,15 C-28,17 -20,12 -8,13 V-1 C-20,0 -28,-7 -38,-5Z', a, 2.4) + F('M-38,8 C-38,11 -38,13 -37,14 C-28,16 -20,11 -9,12 V8 C-20,8 -28,12 -38,8Z', k, cr) + L('M-32,0 l5,6 M-26,0 l-5,6 M-22,1 l5,6 M-16,1 l-5,6', K11.altinA, 1.4);
  s += `<g transform="translate(-3,6.500) rotate(-90) scale(${[0.92, 1, 1.05][h]})">${etek11(r, h)}</g>` + P('M-3,-2 h8 v17 h-8Z', K11.altin, 2.2);
  return K(s + P('M-46,-3 l8,-2 l3,8 l-8,3Z', K11.ten, 1.8) + kafa11(r, h, -48, -14, h ? 10 : 2));
}

// --- Yama: düğme gözlü kumaş parçası. Sarkarken uyuklar, dikilince gerilir ---
const YAMA11 = [['#F2D9A0', '#C98B3C', 'kare'], ['#8FD0C4', '#2C7F80', 'benek'], ['#F0A3AE', '#B23A55', 'cizgi']];
function yamaDesen11(i, w, h) { const [, k, t] = YAMA11[i]; let s = ''; if (t === 'kare') { for (let x = 10; x < w; x += 22) s += R(x, 0, 9, h, k, 'opacity=".34"'); for (let y = 10; y < h; y += 20) s += R(0, y, w, 8, k, 'opacity=".34"'); } else if (t === 'benek') { for (let y = 8, q = 0; y < h; y += 14, q++) for (let x = q % 2 ? 6 : 15; x < w; x += 19) s += `<circle cx="${x}" cy="${y}" r="3.600" fill="${k}" opacity=".5"/>`; } else for (let x = 5; x < w; x += 16) s += R(x, 0, 6, h, k, 'opacity=".42"'); return s; }
const dugme11 = (x, y, r, f, kapali) => yv8(x, y, r, f, 2.2) + `<circle cx="${x}" cy="${y}" r="${r * 0.7}" fill="none" stroke="${C.navy}" stroke-width="1" opacity=".5"/>` + (kapali ? L(`M${x - r * 0.45},${y} h${r * 0.9}`, C.navy, 2) : [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => `<circle cx="${x + a * r * 0.28}" cy="${y + b * r * 0.28}" r="${r * 0.15}" fill="${C.navy}"/>`).join(''));
function yamaDikili11(i) {
  const W = 126, H = 62, [a, k] = YAMA11[i]; let s = `<clipPath id="yd${i}"><path d="M2,6 H${W - 2} L${W - 8},${H - 6} Q${W / 2},${H + 6} 8,${H - 4}Z"/></clipPath>` + P(`M2,6 H${W - 2} L${W - 8},${H - 6} q-9,7 -18,1 q-9,8 -19,2 q-9,7 -18,1 q-10,7 -19,1 q-9,6 -18,0 q-9,5 -18,-3Z`, a, 2.6) + `<g clip-path="url(#yd${i})">${yamaDesen11(i, W, H)}</g>`;
  s += dugme11(42, 30, 8.5, K11.petrol) + dugme11(82, 30, 8.5, K11.gul) + L('M44,45 q18,12 36,0', C.navy, 2.6) + [50, 58, 66, 74].map((x) => L(`M${x},${46 + 3 * Math.sin(((x - 44) / 36) * Math.PI)} v6`, C.navy, 1.8)).join('') + '<ellipse cx="28" cy="40" rx="6" ry="3.600" fill="#E2506E" opacity=".45"/><ellipse cx="97" cy="40" rx="6" ry="3.600" fill="#E2506E" opacity=".45"/>';
  s += P(`M0,0 H${W} V9 H0Z`, K11.krem, 2.6) + R(2, 5.5, W - 4, 2.6, K11.kremK) + Array.from({ length: 9 }, (_, q) => L(`M${8 + q * 13.6},-1 l6,11 M${14 + q * 13.6},-1 l-6,11`, K11.ip, 2.2)).join(''); return K(s) + F('', k);
}
function yamaSarkik11(i) {
  const [a, k] = YAMA11[i], D = 'M46,4 C52,14 66,24 78,30 C88,36 94,44 92,54 C88,72 92,92 86,112 L76,102 L70,130 C62,122 56,118 48,118 C40,116 34,120 26,128 L20,104 L10,112 C6,92 10,72 4,54 C2,44 10,36 20,30 C32,24 42,14 46,4Z';
  let s = `<clipPath id="ys${i}"><path d="${D}"/></clipPath>` + P(D, a, 2.6) + `<g clip-path="url(#ys${i})"><g transform="rotate(8,46,60)">${yamaDesen11(i, 110, 140)}</g>${F('M46,4 C40,34 26,70 24,130 L14,112 C12,80 24,40 46,4Z M50,8 C62,40 74,72 72,132 L84,112 C86,80 74,40 50,8Z', C.navy, 'opacity=".2"')}</g>` + L('M44,16 C38,40 30,54 30,60 M50,16 C56,40 64,52 64,60 M22,104 C22,92 24,86 25,80 M76,102 C76,92 74,86 73,80', C.navy, 1.8, 'opacity=".55"');
  s += dugme11(33, 72, 8.5, K11.petrol, 1) + dugme11(61, 74, 8.5, K11.gul, 1) + L('M39,94 q8,-7 17,1', C.navy, 2.6) + P('M40,-2 h13 l3,10 h-19Z', k, 2.2) + L('M20,104 q-7,10 -2,20 M70,130 q5,6 1,12', K11.ip, 2); return K(s);
}

// --- Eldiven'in iğnesi: deliğinde kocaman bir göz ---
const igneGoz11 = (kapali) => K(P('M4,15 C10,2 34,0 58,10 L70,12 V18 L58,20 C34,30 10,28 4,15Z', K11.celik, 2.4) + F('M8,17 C16,26 36,26 58,18 L70,17 V18 L58,20 C34,30 12,28 8,17Z', K11.celikK) + P('M12,15 C18,7 34,6 46,14 C34,23 18,23 12,15Z', kapali ? K11.celikA : '#FFFFFF', 2) + (kapali ? L('M13,15 Q28,22 45,14', C.navy, 2.4) + L('M18,19 l-3,4 M27,21 v4 M36,19 l3,4', C.navy, 1.8) : `<circle cx="30" cy="14.500" r="5.600" fill="${K11.petrol}" stroke="${C.navy}" stroke-width="1.600"/><circle cx="31" cy="14.500" r="2.600" fill="${C.navy}"/><circle cx="32.500" cy="12.500" r="1.300" fill="#fff"/>`) + L('M12,9 q14,-9 34,-1', C.navy, 2.2));
const igneDik11 = () => K(P('M-4,0 C-7,8 -7,22 -4,30 L-3,150 L0,170 L3,150 L4,30 C7,22 7,8 4,0 Q0,-4 -4,0Z', K11.celik, 2.2) + F('M1,4 C5,12 5,22 3,30 L2,150 L0,166Z', K11.celikK) + P('M-1.500,6 q-2.500,8 0,17 h3 q2.500,-9 0,-17Z', C.navy, 0.6) + L('M-1.500,34 V146', '#fff', 1.4));

// --- Zemin, kumaş ---
/** Kapitone kadife: baklava dikişler, düğmeler. */
function kapitone11(a, k, p) { let s = R(0, 0, 128, 128, a); for (const [x, y] of [[0, 0], [64, 64], [128, 0], [0, 128], [128, 128]]) s += F(`M${x},${y - 60} C${x + 14},${y - 30} ${x + 30},${y - 14} ${x + 60},${y} C${x + 30},${y + 14} ${x + 14},${y + 30} ${x},${y + 60} C${x - 14},${y + 30} ${x - 30},${y + 14} ${x - 60},${y} C${x - 30},${y - 14} ${x - 14},${y - 30} ${x},${y - 60}Z`, k, 'opacity=".32"') + F(`M${x - 40},${y - 6} C${x - 22},${y - 16} ${x - 10},${y - 26} ${x - 4},${y - 44} C${x - 2},${y - 24} ${x - 16},${y - 8} ${x - 40},${y - 6}Z`, p, 'opacity=".5"'); s += L('M0,0 L128,128 M128,0 L0,128', k, 3) + L('M1,-2 L129,126 M127,-2 L-1,126', p, 1, 'opacity=".6"'); for (const [x, y] of [[0, 0], [64, 64], [128, 0], [0, 128], [128, 128]]) s += `<circle cx="${x}" cy="${y}" r="6" fill="${K11.altin}" stroke="${C.navy}" stroke-width="2"/><circle cx="${x - 1.500}" cy="${y - 1.500}" r="2" fill="${K11.altinA}"/>`; return s + `<rect width="128" height="128" fill="${C.navy}" ${cr} opacity=".16"/>`; }
/** Basılan üst kenar: krem biye, altında püsküllü kordon. */
const biye11 = () => { let s = R(0, 0, 128, 15, K11.krem) + R(0, 10.5, 128, 4.5, K11.kremK) + R(0, 0, 128, 2.6, C.navy) + R(0, 14, 128, 2.6, C.navy); for (let x = 4; x < 128; x += 16) s += L(`M${x},5 h8`, K11.ip, 2.2); for (let x = 0; x < 128; x += 8) s += P(`M${x + 1},16.500 h6 l-1.500,9 q-1.500,2 -3,0Z`, K11.altin, 1.3); return s; };

// --- Yırtıklar: arkası hiçlik ---
const yirtik11 = (n) => { const y = [['M10,60 C26,40 40,46 52,22 C66,32 86,12 104,26 C118,20 128,40 146,44 C138,58 148,72 128,78 C116,96 96,84 82,98 C66,88 50,96 40,82 C26,84 22,70 10,60Z', [[40, 34, 30, 58], [70, 14, 66, 42], [106, 18, 98, 46], [130, 34, 116, 56], [118, 90, 108, 66], [76, 102, 78, 74], [38, 88, 46, 66]]], ['M16,34 C40,20 70,30 96,22 C130,14 150,30 186,24 C176,38 190,44 168,50 C140,62 110,48 84,58 C60,64 36,52 16,34Z', [[44, 16, 48, 40], [80, 14, 84, 40], [120, 10, 122, 38], [154, 14, 150, 42], [60, 66, 62, 44], [104, 66, 104, 42], [142, 64, 140, 44]]]][n]; let s = P(y[0], '#FF', 0).replace('#FF', K11.sarapA) + `<path d="${y[0]}" fill="${K11.hic}" stroke="${K11.sarapA}" stroke-width="7" stroke-linejoin="round"/><path d="${y[0]}" fill="none" stroke="${C.navy}" stroke-width="2"/>`; for (const [a, b, c, d] of y[1]) s += L(`M${a},${b} Q${(a + c) / 2 + 5},${(b + d) / 2} ${c},${d}`, K11.altin, 1.8, 'opacity=".9"'); return s; };

// --- Terzi köşesi ---
function ignelik11(uyur) {
  let s = P('M8,66 C0,40 18,16 54,14 C92,12 114,36 108,64 C104,84 82,92 56,92 C30,92 12,86 8,66Z', K11.gul, 2.8) + F('M12,66 C18,82 36,90 56,90 C82,90 102,82 106,62 C96,76 76,80 56,80 C36,80 20,76 12,66Z', K11.gulK, cr) + [28, 56, 84].map((x, i) => L(`M${56 + (i - 1) * 4},16 C${x},30 ${x + (i - 1) * 8},60 ${x + (i - 1) * 4},${88 - Math.abs(i - 1) * 6}`, K11.gulK, 2.4)).join('');
  s += P('M56,18 C44,8 34,14 28,8 C36,24 46,24 56,18Z M56,18 C68,8 78,14 84,8 C76,24 66,24 56,18Z M56,18 C52,8 56,2 54,-4 C62,4 62,12 56,18Z', '#5C9A62', 2); for (const [x, y, r, f] of [[20, 26, -24, C.saf], [38, 12, -10, K11.petrol], [76, 10, 12, C.milk], [96, 28, 28, '#8FB7E8']]) s += `<g transform="translate(${x},${y}) rotate(${r})">${L('M0,8 V-20', C.navy, 3.6) + L('M0,8 V-20', K11.celik, 1.8) + yv8(0, -23, 5, f, 2)}</g>`;
  s += uyur ? uyku10(42, 50, 8) + uyku10(74, 50, 8) + yv8(58, 66, 4, K11.gulK, 1.8) : G10(42, 48, 10, 2, 1) + G10(74, 48, 10, 2, 1) + P('M48,66 q10,-6 20,0 q-2,11 -10,11 q-8,0 -10,-11Z', K11.gulK, 2.2); return K(s + al10(28, 62, 7) + al10(88, 62, 7));
}
const makara11 = (f, fk, y) => { let s = P('M10,12 H70 V74 H10Z', f, 2.6) + F('M46,13 H69 V73 H46Z', fk, cr); for (let i = 0; i < 9; i++) s += L(`M11,${17 + i * 6.6} Q40,${21 + i * 6.6} 69,${15 + i * 6.6}`, fk, 2); s += P('M0,0 H80 V11 Q40,15 0,11Z', K11.krem, 2.6) + R(2, 7, 76, 3, K11.kremK) + P('M0,74 Q40,70 80,74 V84 H0Z', '#C98B4E', 2.6) + F('M44,73 H79 V83 H44Z', '#8A5527', cr); return K(s + (y ? uyku10(30, 38, 7) + uyku10(52, 38, 7) + L('M36,52 q5,4 10,0', C.navy, 2.4) + al10(22, 48, 5) + al10(60, 48, 5) : G10(30, 38, 7, 1, 1) + G10(52, 38, 7, 1, 1) + L('M34,52 q7,6 14,0', C.navy, 2.4)) + L(`M69,66 q14,10 6,22 q-6,8 4,14`, f, 2.6)); };
const yuksuk11 = () => { let s = P('M6,62 C8,30 14,8 32,6 C50,8 56,30 58,62Z', K11.celik, 2.6) + F('M38,8 C50,14 54,36 56,60 H40Z', K11.celikK, cr); for (let y = 18; y < 48; y += 8) for (let x = 14 + ((y / 8) % 2) * 4; x < 52; x += 8) s += `<circle cx="${x}" cy="${y}" r="1.700" fill="#5D7690"/>`; return K(s + P('M2,56 H62 V66 H2Z', K11.altin, 2.4)); };
const mezura11 = () => K(P('M4,30 a26,22 0 1 1 52,0 a26,22 0 1 1 -52,0Z', C.saf, 2.6) + yv8(30, 30, 10, C.safD, 2.2) + P('M30,52 H132 V42 H50', C.saf, 2.4) + Array.from({ length: 9 }, (_, i) => L(`M${58 + i * 8},43 v${i % 2 ? 4 : 7}`, C.navy, 1.6)).join('') + R(126, 41, 6, 12, K11.celikK));
const makas11 = () => { const b = (k) => `<g transform="scale(${k},1)">${P('M-2,0 L10,-86 Q15,-92 14,-80 L6,6Z', K11.celik, 2.4) + F('M4,2 L13,-82 L7,6Z', K11.celikK) + `<path d="M4,4 C16,14 26,30 18,44 C10,54 -4,46 -4,32 C-4,20 0,10 4,4Z" fill="none" stroke="${C.navy}" stroke-width="9"/><path d="M4,4 C16,14 26,30 18,44 C10,54 -4,46 -4,32 C-4,20 0,10 4,4Z" fill="none" stroke="${K11.gul}" stroke-width="5"/>`}</g>`; return b(1) + b(-1) + yv8(0, -2, 5, K11.altin, 2); };

// --- Kılıç sandığı: yıldızlı, gözlü, ağzı kapak ---
function sandikArka11() {
  const W = 400, H = 308; let s = R(0, 0, W, H, '#2B1840') + `<rect width="${W}" height="${H}" fill="${K11.hic}" ${cr} opacity=".4"/>`; for (let x = 0; x < W; x += 50) s += R(x, 0, 2.4, H, '#160B26') + R(x + 3, 0, 2, H, '#452A5E'); for (const [x, y, r] of [[48, 70, 14], [128, 40, 9], [206, 96, 18], [306, 50, 12], [360, 120, 9], [84, 170, 10], [276, 190, 13], [164, 214, 8], [40, 256, 8], [350, 250, 10]]) s += yz8(x, y, r, '#5B3A78', 0);
  s += `<radialGradient id="si11" cx=".5" cy="1" r=".8"><stop offset="0" stop-color="#F4B52F" stop-opacity=".22"/><stop offset="1" stop-color="#F4B52F" stop-opacity="0"/></radialGradient>${R(0, 0, W, H, 'url(#si11)')}`; return s + R(0, H - 16, W, 16, '#160B26', 'opacity=".6"');
}
/** Kapak: ön yüzünde uykulu gözler; dişleri altından görünür. (0,0) sol üst. bak: 0 kapalı, 1 açık, 2 şaşı. */
function kapak11(bak) {
  const W = 430, D = 316; let s = P(`M0,0 H${W} V18 H0Z`, K11.krem, 2.8) + R(2, 11, W - 4, 5.5, K11.kremK); s += P(`M-4,18 H${D - 20} V36 H-4Z M${D + 24},18 H${W + 4} V36 H${D + 24}Z`, K11.gul, 2.8); for (let x = 12; x < W; x += 34) if (Math.abs(x + 4 - D) > 34) s += yz8(x, 27, 6, C.saf, 1.4); for (let x = 6; x < W - 6; x += 20) if (Math.abs(x + 7 - D) > 30) s += P(`M${x},36 h14 l-7,11Z`, K11.krem, 2);
  s += P(`M${D - 24},-3 H${D + 28} V9 H${D - 24}Z`, K11.altin, 2.4) + P(`M${D - 16},9 H${D + 20} V37 H${D - 16}Z`, K11.hic, 2);
  const g = (x, y, r) => (bak === 0 ? yv8(x, y, r, K11.gul, 2.8) + uyku10(x, y + 2, r * 0.6) : G10(x, y, r, bak === 2 ? (x < 150 ? 4 : -4) : 3, bak === 2 ? 0 : 3) + (bak === 1 ? P(`M${x - r - 1},${y - 1} A${r + 1},${r + 1} 0 0 1 ${x + r + 1},${y - 1} Q${x},${y - r * 0.5} ${x - r - 1},${y - 1}Z`, K11.gul, 2.2) : '')); return K(s + g(120, 16, 21) + g(180, 16, 21) + L('M96,-12 q20,-14 44,-4 M160,-16 q22,-10 44,4', C.navy, 4.4));
}
const sandikYan11 = () => K(P('M0,0 H24 V330 H0Z', K11.gul, 2.8) + F('M13,2 H23 V328 H13Z', K11.gulK, cr) + [30, 90, 150, 210, 270].map((y) => yz8(12, y, 8, C.saf, 1.6)).join('') + P('M-4,-4 H28 V10 H-4Z M-4,316 H28 V334 H-4Z', K11.altin, 2.6));
const kapi11 = () => K(P('M0,0 H20 V172 H0Z', K11.gul, 2.8) + F('M10,2 H19 V170 H10Z', K11.gulK, cr) + [24, 86, 148].map((y) => P(`M-3,${y - 6} H23 V${y + 6} H-3Z`, K11.altin, 2.2)).join('') + yv8(10, 55, 6, K11.altinA, 2));

// --- Sökülen kenar: lif lif çözülen kumaş ---
function sokuk11() {
  let s = '', H = 620; const kenar = []; for (let y = 0, i = 0; y <= H; y += 22, i++) kenar.push([150 + 26 * Math.sin(i * 1.7) + (i % 2 ? 22 : -10), y]); const d = `M0,0 L${kenar.map((p) => p.join(',')).join(' L')} L0,${H}Z`; s += F(d, K11.hic) + `<path d="M${kenar.map((p) => p.join(',')).join(' L')}" fill="none" stroke="${C.navy}" stroke-width="12" stroke-linejoin="round"/><path d="M${kenar.map((p) => p.join(',')).join(' L')}" fill="none" stroke="${K11.sarapA}" stroke-width="7" stroke-linejoin="round"/>`;
  kenar.forEach(([x, y], i) => { const u = 18 + ((i * 37) % 26); s += L(`M${x - 4},${y} q${u * 0.4},${-14 + ((i * 13) % 28)} ${u * 0.7},${-2 + ((i * 7) % 14)} q${u * 0.3},8 ${u * 0.4},-4`, i % 3 ? K11.altin : K11.ip, 2.4); if (i % 2) s += L(`M${x - 40},${y + 6} l30,10 M${x - 36},${y + 18} l22,-16`, i % 4 === 1 ? K11.ip : K11.altinK, 3); });
  return s;
}
/** Boşluğun kenarından sarkan iplikler. */
const sacak11 = (n) => { let s = ''; for (let i = 0; i < 7; i++) { const x = 6 + i * 9, u = 26 + ((i * 29 + n * 17) % 40); s += L(`M${x},0 q${i % 2 ? 6 : -5},${u * 0.5} ${i % 3 ? -2 : 5},${u}`, i % 3 === n % 3 ? K11.ip : K11.altinK, 2.2); } return s; };

// --- Bitişte dönüp bakanlar ---
const bg11 = (k) => (x, y, r, a = 0, b = 0) => (k ? uyku10(x, y, r * 0.85) : G10(x, y, r, a, b));
const bakan11 = [
  (G10) => { let s = ''; for (const [x, y, k] of [[24, 60, 1], [56, 44, 1.1], [90, 62, 0.96], [120, 46, 1]]) s += `<g transform="translate(${x},${y}) scale(${k})">${P('M-18,16 C-22,-6 -10,-16 0,-24 C12,-16 22,-6 18,16Z', '#E9E4F2', 2.4) + yv8(0, -20, 11, '#F7F3FA', 2.4) + P('M9,-21 l9,3 l-9,3Z', C.saf, 1.8) + G10(3, -22, 4.4, 1, 0)}</g>`; return P('M0,76 H146 V84 H0Z', '#8A5527', 2.4) + s; },
  (G10) => [[0, 'k', -14], [38, 'h', 2], [76, 'k', 14]].map(([x, t, r]) => `<g transform="translate(${30 + x},58) rotate(${r})">${P('M-19,-38 H19 Q24,-38 24,-33 V33 Q24,38 19,38 H-19 Q-24,38 -24,33 V-33 Q-24,-38 -19,-38Z', C.milk, 2.6) + F(t === 'k' ? 'M0,2 L11,16 L0,30 L-11,16Z' : 'M0,30 C-20,14 -10,2 0,12 C10,2 20,14 0,30Z', K11.gul) + G10(-8, -12, 6, 2, 0) + G10(9, -12, 6, 2, 0)}</g>`).join(''),
  (G10) => `<circle cx="42" cy="66" r="30" fill="none" stroke="${C.navy}" stroke-width="14"/><circle cx="42" cy="66" r="30" fill="none" stroke="${K11.altin}" stroke-width="8.500"/>` + P('M14,30 C12,8 28,0 42,0 C56,0 72,8 70,30 C70,46 56,52 42,52 C28,52 14,46 14,30Z', '#F3E3B4', 2.6) + G10(32, 24, 7.5, 2, 0) + G10(54, 24, 7.5, 2, 0) + L('M34,42 q8,4 16,0', C.navy, 2.6),
  (G10, kap) => P('M6,16 Q6,4 20,4 H130 Q144,4 144,16 V96 H6Z', K11.gul, 3) + P('M6,56 H144 V96 H6Z', K11.krem, 2.6) + [18, 60, 102].map((x) => P(`M${x},14 h32 v34 h-32Z`, '#1C2850', 2.6)).join('') + [34, 116].map((x) => yv8(x, 74, 14, kap ? '#C9A35E' : '#FFF3C4', 2.8) + (kap ? L(`M${x - 9},75 q9,6 18,0`, C.navy, 2.6) : `<circle cx="${x + 2}" cy="75" r="6" fill="${C.navy}"/><circle cx="${x + 4}" cy="72" r="2.200" fill="#fff"/>`)).join('') + L('M62,82 q13,7 26,0', C.navy, 3) + P('M56,-8 h38 v13 h-38Z', '#1C2850', 2.4),
  (G10) => P('M30,120 V70 C30,58 18,60 12,48 C2,28 18,10 40,10 C66,10 78,26 78,48 V120Z', K11.krem, 3) + F('M58,16 C72,24 76,36 76,50 V118 H60Z', K11.kremK, cr) + E10(20, 40, 15, 20, K11.gulK, 2.8) + G10(46, 34, 8.5, 2, 0) + G10(64, 38, 7, 2, 0) + takke10(52, 14, 0.9, 8),
];

// --- Uzak katmanlar ---
/** Şapkanın içi: yukarı doğru daralan kadife pileler, en tepede uzak bir ışık. */
const gokAstar11 = () => { let s = `<defs><radialGradient id="ga11" cx=".5" cy="-.1" r="1.1"><stop offset="0" stop-color="#FFE0A0" stop-opacity=".75"/><stop offset=".2" stop-color="#E8896A" stop-opacity=".32"/><stop offset="1" stop-color="#2A0E2A" stop-opacity="0"/></radialGradient><linearGradient id="gb11" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7A2C50"/><stop offset=".55" stop-color="#4A1A3C"/><stop offset="1" stop-color="#1E0B24"/></linearGradient></defs>${R(0, 0, 1000, 420, 'url(#gb11)')}`; for (let i = -14; i <= 14; i++) { const x = 500 + i * 26, u = 500 + i * 92; s += F(`M${x},0 h13 L${u + 46},420 H${u}Z`, '#2E0F2C', 'opacity=".32"') + F(`M${x + 14},0 h3 L${u + 58},420 H${u + 48}Z`, '#B25A78', 'opacity=".16"'); } return s + R(0, 0, 1000, 420, 'url(#ga11)') + `<rect width="1000" height="420" fill="#12061A" ${cr} opacity=".1"/>`; };
/** Orta katman: sökülmüş astar parçaları, aralarından sızan karanlık; döşenir. */
const astarA11 = () => { let s = ''; const y = (x, w, h, e) => `M${x},0 C${x + 6},${h * 0.4} ${x - 8},${h * 0.7} ${x + 10},${h} l${w * 0.2},-16 l${w * 0.16},22 l${w * 0.2},-26 l${w * 0.2},18 L${x + w + e},${h * 0.86} C${x + w - 4},${h * 0.5} ${x + w + 8},${h * 0.3} ${x + w},0Z`; for (const [x, w, h, f] of [[20, 120, 190, '#43183A'], [230, 90, 130, '#3A1433'], [420, 150, 220, '#43183A'], [680, 100, 150, '#3A1433'], [850, 80, 200, '#43183A']]) { s += F(y(x, w, h, 6), f) + L(`M${x + 14},${h - 4} l5,34 M${x + w * 0.5},${h} l-4,28 M${x + w - 6},${h * 0.86} l7,40`, '#8E5A4C', 1.8, 'opacity=".8"'); for (let q = 26; q < h - 20; q += 26) s += L(`M${x + w * 0.5 - 7},${q} l14,9 M${x + w * 0.5 + 7},${q} l-14,9`, '#A9713F', 2.2, 'opacity=".55"'); } return s; };
/** Alt katman: kumaş kıvrımları, batmış iğneler. */
const astarB11 = () => { let s = F('M0,96 C80,60 170,120 280,84 C390,50 470,118 600,90 C720,64 830,120 960,96 V200 H0Z', '#2B0F2A'); s += F('M0,130 C90,104 200,150 320,122 C430,98 540,150 660,126 C780,104 880,146 960,130 V200 H0Z', '#210A21'); for (const [x, y, r, k] of [[120, 84, 14, 1], [330, 86, -18, 0.8], [540, 90, 8, 1.1], [760, 96, -10, 0.9]]) s += `<g transform="translate(${x},${y}) rotate(${r}) scale(${k})">${F('M-2.500,20 V-56 a5,8 0 1 1 5,0 V20Z', '#6E4A66')}${F('M-1.200,-62 q-1.600,6 0,10 h2.400 q1.600,-4 0,-10Z', '#2B0F2A')}</g>`; return s; };
const isikDip11 = () => `<defs><radialGradient id="id11" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFF6D6"/><stop offset=".16" stop-color="#FFE29A" stop-opacity=".9"/><stop offset=".5" stop-color="#F4B52F" stop-opacity=".26"/><stop offset="1" stop-color="#F4B52F" stop-opacity="0"/></radialGradient></defs>${R(0, 0, 200, 200, 'url(#id11)')}`;
function afis11C() {
  let s = '<clipPath id="u11"><rect x="9" y="9" width="282" height="402"/></clipPath>' + R(0, 0, 300, 420, '#FBF3DC') + '<g clip-path="url(#u11)">' + R(0, 0, 300, 420, '#5E2142'); for (let i = 0; i < 20; i++) s += `<path d="M150,210 L${(150 + 420 * Math.cos(i * 0.314)).toFixed(0)},${(210 + 420 * Math.sin(i * 0.314)).toFixed(0)} L${(150 + 420 * Math.cos(i * 0.314 + 0.157)).toFixed(0)},${(210 + 420 * Math.sin(i * 0.314 + 0.157)).toFixed(0)}Z" fill="#7E3157"/>`;
  const kl = (x, y, r, renk, h, k = 0.92) => `<g transform="translate(${x},${y}) rotate(${r}) scale(${k})"><g transform="translate(0,4)">${bicak11(150)}</g>${dansci11(renk, h)}</g>`; s += kl(40, 150, -62, 0, 2) + kl(262, 156, 64, 2, 2) + kl(48, 318, -100, 1, 1, 0.8) + kl(256, 322, 100, 0, 1, 0.8);
  s += `<g transform="translate(60,268)">${P('M0,0 H180 V112 H0Z', '#2B1840', 3.4) + F('M92,2 H178 V110 H92Z', '#160B26', cr) + [[30, 34, 11], [90, 24, 14], [148, 40, 10], [58, 78, 9], [122, 80, 12]].map(([x, y, r]) => yz8(x, y, r, C.saf, 2)).join('') + P('M-8,-14 H188 V6 H-8Z', K11.gul, 3) + P('M-6,102 H186 V120 H-6Z', K11.altin, 3)}</g>`;
  s += kl(84, 168, 14, 1, 2, 0.74) + kl(222, 168, -14, 2, 1, 0.74) + `<g transform="translate(150,214) scale(.52)">${svgCiz((f) => CANLI.muallaCiz(f, { ...CANLI.CIK(0.5), yuz: CANLI.YUZ.sevinc }))}</g><g transform="translate(236,132) rotate(24) scale(.42)">${hat(false)}</g>`;
  return s + '</g>' + `<rect x="9" y="9" width="282" height="402" fill="none" stroke="${C.navy}" stroke-width="4"/>`;
}

const N11 = (w, h, s, x = 4, y = 4) => [w + 8, h + 8, M99(s, x, y)];
const KILIC11 = {
  ...Object.fromEntries([0, 1, 2, 3].flatMap((r) => [0, 1, 2].flatMap((h) => [[`dik${r}${h}`, [120, 128, M99(dansci11(r, h), 60, 112)]], [`kos${r}${h}`, [250, 124, M99(kosan11(r, h), 90, 58)]]]))), bicak11: [28, 346, M99(bicak11(330), 14, 6)],
  ...Object.fromEntries([0, 1, 2].flatMap((i) => [[`yama${i}`, N11(126, 72, yamaDikili11(i), 4, 5)], [`yamaS${i}`, [104, 156, M99(yamaSarkik11(i), 5, 6)]]])),
  igneG0: N11(74, 30, igneGoz11(0), 2, 3), igneG1: N11(74, 30, igneGoz11(1), 2, 3), igneD: [24, 184, M99(igneDik11(), 12, 8)], yirtA: [156, 112, yirtik11(0)], yirtB: [200, 76, yirtik11(1)], ignelik0: [124, 126, M99(duvarda9(ignelik11(0)), 5, 30)], ignelik1: [124, 126, M99(duvarda9(ignelik11(1)), 5, 30)],
  makara0: N11(90, 104, makara11(K11.petrol, K11.petrolK, 0)), makara1: N11(90, 104, makara11(C.saf, C.safD, 1)), makara2: N11(90, 104, makara11(K11.gul, K11.gulK, 0)), yuksuk: N11(64, 72, yuksuk11()), mezura: N11(136, 60, duvarda9(mezura11())), makas: [70, 158, M99(makas11(), 35, 100)],
  kapakS0: [462, 100, M99(kapak11(0), 14, 40)], kapakS1: [462, 100, M99(kapak11(1), 14, 40)], kapakS2: [462, 100, M99(kapak11(2), 14, 40)], yanS: [40, 350, M99(sandikYan11(), 8, 8)], kapiS: [34, 182, M99(kapi11(), 7, 5)], sacakA: [72, 74, sacak11(0)], sacakB: [72, 74, sacak11(1)],
  ...Object.fromEntries([[146, 88, 4, 4], [140, 116, 4, 4], [86, 106, 4, 4], [152, 112, 4, 12], [100, 128, 12, 8]].flatMap(([w, h, x, y], i) => ['', 'k'].map((k) => [`bakan${i}${k}`, N11(w, h, K(bakan11[i](bg11(!!k), !!k)), x, y)]))), serit11: [170, 40, M99(K(serit11(158, 2)), 4, 10)],
};
const KILIC11_BUYUK = { gokAstar: [1000, 420, gokAstar11(), 1.6], astarA: [960, 270, astarA11(), 2], astarB: [960, 200, astarB11(), 2], kap11: [128, 128, kapitone11(K11.sarap, K11.sarapK, K11.sarapA), 3], kapU11: [128, 128, kapitone11('#33122E', '#1C0A1E', '#4E1F42'), 2], biye11: [128, 27, biye11(), 3], sandik11: [400, 308, sandikArka11(), 2], sokuk11: [240, 620, sokuk11(), 2], isikDip: [200, 200, isikDip11(), 1.5], afis11: [300, 420, afis11C(), 2.4] };
