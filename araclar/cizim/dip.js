// 12. bölümün parçaları: şapkanın dibi. Karanlıkta tebeşir eskizi gibi duran, ışık değince renklenip uyanan kayıp eşyalar; teneke nöbetçi, askı, pervaneler, gölge oyunu, sihirbaz ve Eldiven'in avcu.
const K12 = { kadife: '#C23A55', kadifeK: '#7E2140', kadifeA: '#EE8296', pirinc: '#EDB648', pirincK: '#A9701E', pirincA: '#FFE9AE', ahsap: '#B9743F', ahsapK: '#744325', ahsapA: '#E2A469', petrol: '#2FA39A', petrolK: '#1B6A6C', petrolA: '#9FE3D8', mor: '#6E5BB8', morK: '#43357F', morA: '#B4A6EA', krem: '#F8EBCD', kremK: '#D3B784', ten: '#F2CFA0', tenA: '#F9E1B8', tenK: '#D39F6C', frak: '#1A2242', frakA: '#38467C', kir: '#CB3A4C', gece: '#0D1130', sac: '#F4F1E8', sacK: '#C9C6CF', teneke: '#5F8FC4', tenekeK: '#35588C', tenekeA: '#B5D6F2' };
/** Tebeşir eskizi: koyu çizgiler parlar, dolgular saydamlaşır. */
const TANIM12 = '<filter id="hayalet12" x="-5%" y="-5%" width="110%" height="110%"><feColorMatrix values="-.14 -.27 -.05 0 .80  -.15 -.30 -.05 0 .90  -.10 -.20 -.04 0 1  -.17 -.34 -.06 .90 0"/></filter>';
const H12 = (s) => `<g filter="url(#hayalet12)">${s}</g>`;
/** Uyanık ve hayalet hali birlikte. (x, y): basılan üst kenarın sol ucu. */
const cift12 = (ad, w, h, x, y, ciz) => ({ [`${ad}1`]: [w, h, M99(K(ciz(true)), x, y)], [`${ad}0`]: [w, h, M99(H12(ciz(false)), x, y)] });
const goz12 = (x, y, r, acik, bx = 1, by = 0) => (acik ? G10(x, y, r, bx, by) : uyku10(x, y, r * 0.86)), kas12 = (d, w = 2.6) => L(d, C.navy, w);
/** Üst yüzeyin parlak kenarı: basılacak yer. */
const ust12 = (w, y = 0, k = 7) => P(`M-2,${y} H${w + 2} V${y + k} H-2Z`, K12.krem, 2.2) + R(0, y + k * 0.6, w, k * 0.34, K12.kremK);

// --- Kayıp eşyalar ---
/** Tiyatro koltuğu: karanlıkta kapalıdır, ışık değince açılır. 58 en. */
function koltuk12(a) {
  let s = P('M6,2 C4,-34 14,-52 29,-52 C44,-52 54,-34 52,2Z', K12.kadife, 2.6) + F('M33,-50 C46,-44 51,-26 49,0 H34 C42,-18 42,-36 33,-50Z', K12.kadifeK, cr) + L('M14,-6 C12,-28 18,-42 29,-43 C40,-42 46,-28 44,-6', K12.kadifeA, 1.8, 'opacity=".8"') + P('M22,-52 a7,6 0 0 1 14,0Z', K12.pirinc, 2);
  s += goz12(22, -26, 5.4, a) + goz12(37, -26, 5.4, a) + (a ? P('M23,-15 q6.500,-3 13,0 q-1,7 -6.500,7 q-5.500,0 -6.500,-7Z', '#5A1730', 1.6) + al10(16, -17, 4.5) + al10(43, -17, 4.5) : L('M26,-15 q3.500,3 7,0', C.navy, 2));
  s += a ? P('M2,0 H56 Q59,0 59,4 V11 Q59,15 55,15 H3 Q-1,15 -1,11 V4 Q-1,0 2,0Z', K12.kadifeA, 2.4) + F('M2,8 H56 V12 Q56,13.500 54,13.500 H4 Q2,13.500 2,12Z', K12.kadife) : P('M7,-2 Q29,-9 51,-2 V24 Q29,31 7,24Z', K12.kadife, 2.4);
  s += P('M-3,-13 H5 V34 H-3Z M53,-13 H61 V34 H53Z', K12.pirinc, 2.2) + F('M1.500,-12 H4 V33 H1.500Z M57.500,-12 H60 V33 H57.500Z', K12.pirincK) + P('M-4,-17 H7 V-11 H-4Z M51,-17 H62 V-11 H51Z', K12.ahsap, 2) + P('M-6,34 H8 V39 H-6Z M50,34 H64 V39 H50Z', K12.pirincK, 1.8);
  return s;
}
/** Bando davulu. 104 en. */
function davul12(a) {
  const W = 104, H = 66; let s = P(`M0,2 H${W} L${W - 3},${H} Q${W / 2},${H + 13} 3,${H}Z`, K12.petrol, 2.8) + F(`M${W * 0.6},4 H${W - 2} L${W - 5},${H - 1} Q${W * 0.8},${H + 6} ${W * 0.62},${H + 7}Z`, K12.petrolK, cr);
  s += Array.from({ length: 6 }, (_, i) => L(`M${4 + i * 17},9 L${12.5 + i * 17},${H - 2 + 6 * Math.sin((i + 0.5) * 0.52)} L${21 + i * 16.6},9`, K12.krem, 2.6)).join('');
  s += P(`M1,${H - 8} Q${W / 2},${H + 6} ${W - 1},${H - 8} V${H} Q${W / 2},${H + 14} 1,${H}Z`, K12.pirinc, 2.4) + E10(W / 2, 32, 28, 19, K12.krem, 2.4);
  s += goz12(43, 28, 7, a) + goz12(62, 28, 7, a) + (a ? P('M43,38 q9.500,-3 19,0 q-1,9 -9.500,9 q-8.500,0 -9.500,-9Z', '#5A1730', 1.8) + F('M48,44 q4.500,-3 9,0 q-1.500,2.600 -4.500,2.600 q-3,0 -4.500,-2.600Z', K12.kadifeA) + al10(33, 38, 5) + al10(72, 38, 5) : L('M48,40 q4.500,3.600 9,0', C.navy, 2.2)) + kas12(a ? 'M36,18 q6,-5 13,-1 M56,17 q7,-4 13,1' : 'M37,21 q6,-2 12,1 M56,22 q6,-3 12,-1');
  return s + P(`M-3,0 H${W + 3} V9 H-3Z`, K12.krem, 2.6) + R(-1, 5.5, W + 2, 2.8, K12.kremK);
}
/** Yolcu valizi. 110 en. */
function valiz12(a) {
  const W = 110, H = 66; let s = P(`M42,${H * 0.42} h26 v9 h-26Z`, K12.ahsapK, 0) + P(`M4,0 H${W - 4} Q${W},0 ${W},5 V${H - 5} Q${W},${H} ${W - 5},${H} H5 Q0,${H} 0,${H - 5} V5 Q0,0 4,0Z`, K12.ahsap, 2.8) + F(`M${W * 0.58},3 H${W - 4} V${H - 4} H${W * 0.3} C${W * 0.6},${H * 0.8} ${W * 0.7},${H * 0.4} ${W * 0.58},3Z`, K12.ahsapK, cr);
  s += L(`M4,20 H${W - 4}`, K12.ahsapK, 2.4) + [20, 78].map((x) => P(`M${x},8 h12 v${H - 9} h-12Z`, K12.kadifeK, 2.2) + P(`M${x - 2.5},16 h17 v11 h-17Z`, K12.pirinc, 2)).join('') + [[0, 0, 1, 1], [W, 0, -1, 1], [0, H, 1, -1], [W, H, -1, -1]].map(([x, y, i, j]) => P(`M${x},${y} h${15 * i} q0,${13 * j} ${-15 * i},${13 * j}Z`, K12.pirinc, 2)).join('');
  s += `<g transform="translate(17,47) rotate(-9)">${P('M-10,-8 h20 v15 h-20Z', K12.petrolA, 1.6) + L('M-6,3 q6,-9 12,0', K12.petrolK, 1.8)}</g><g transform="translate(94,49) rotate(12)">${yv8(0, 0, 8.5, K12.kadifeA, 1.6) + yz8(0, 0, 5, C.saf, 1)}</g>`;
  s += goz12(45, 35, 6.6, a) + goz12(65, 35, 6.6, a) + P('M48,48 q7,-4 14,0 l2,5 h-18Z', K12.pirincK, 1.8) + kas12(a ? 'M38,25 q6,-4 12,0 M60,25 q6,-4 12,0' : 'M38,28 h12 M60,28 h12', 3);
  return s + ust12(W);
}
/** Aslan ayaklı küvet, üstünde tahta. 126 en. */
function kuvet12(a) {
  const W = 126, H = 58; let s = P('M20,54 q-8,6 -10,16 q8,5 15,-1 l5,-13Z M106,54 q8,6 10,16 q-8,5 -15,-1 l-5,-13Z', K12.pirinc, 2.2) + P(`M0,8 H${W} C${W},40 ${W - 14},${H + 4} ${W - 32},${H + 4} H32 C14,${H + 4} 0,40 0,8Z`, '#F3F6FA', 2.8) + F(`M${W * 0.62},10 H${W - 2} C${W - 3},40 ${W - 16},${H + 2} ${W - 32},${H + 2} H40 C${W * 0.6},${H - 4} ${W * 0.68},36 ${W * 0.62},10Z`, '#B9C9DC', cr);
  s += [[12, -7, 8], [24, -12, 10], [38, -6, 7], [W - 14, -7, 8], [W - 27, -11, 9]].map(([x, y, r]) => yv8(x, y, r, '#DDF1F7', 1.8) + `<circle cx="${x - r * 0.3}" cy="${y - r * 0.3}" r="${r * 0.25}" fill="#fff"/>`).join('');
  s += goz12(50, 27, 7, a) + goz12(74, 27, 7, a) + P('M57,30 h11 q3,0 3,4 v5 h-5 v-4 h-9Z', K12.pirinc, 1.8) + (a ? P('M52,45 q10,-3 20,0 q-2,8 -10,8 q-8,0 -10,-8Z', '#5A1730', 1.8) + al10(38, 38, 6) + al10(88, 38, 6) : L('M56,47 q6,4 12,0', C.navy, 2.2));
  return s + P(`M-3,0 H${W + 3} V9 H-3Z`, K12.ahsapA, 2.6) + R(-1, 5.4, W + 2, 3, K12.ahsap) + L(`M20,4 h22 M62,3.500 h30`, K12.ahsap, 1.4);
}
/** Avize: zinciriyle karanlıktan sarkar, ışık değince mumları yanar. 130 en. */
function avize12(a) {
  const W = 130; let s = L('M65,-196 q5,24 -1,48 q-5,24 1,48 q5,24 0,50', C.navy, 9) + L('M65,-196 q5,24 -1,48 q-5,24 1,48 q5,24 0,50', K12.pirinc, 5) + P('M54,-50 h22 l5,12 h-32Z', K12.pirinc, 2.2) + L('M65,-38 V2', C.navy, 10) + L('M65,-38 V2', K12.pirincK, 5.600);
  s += [8, 34, 96, 122].map((x) => P(`M${x - 5},-20 h10 v20 h-10Z`, K12.krem, 2) + (a ? P(`M${x},-41 q8,10 3,17 q-3,4 -6,0 q-5,-7 3,-17Z`, C.saf, 1.8) + F(`M${x},-33 q4,5 1.500,8.500 q-1.500,2 -3,0 q-2.500,-3.500 1.500,-8.500Z`, '#FFF6D0') : L(`M${x},-21 q-3,-6 1,-11`, C.navy, 1.8))).join('');
  s += P(`M4,8 H${W - 4} C${W - 8},34 ${W - 34},48 65,48 C34,48 8,34 4,8Z`, K12.pirinc, 2.6) + F(`M76,10 H${W - 6} C${W - 12},32 ${W - 34},45 70,46 C82,36 84,22 76,10Z`, K12.pirincK, cr) + goz12(52, 23, 7, a) + goz12(76, 23, 7, a) + (a ? L('M55,36 q9,7 18,0', C.navy, 2.4) + al10(40, 31, 5) + al10(88, 31, 5) : L('M60,36 q5,3 10,0', C.navy, 2.2));
  s += [[14, 26, 9], [32, 41, 12], [50, 49, 10], [65, 51, 16], [80, 49, 10], [98, 41, 12], [116, 26, 9]].map(([x, y, b]) => P(`M${x},${y} l4,${b * 0.55} l-4,${b} l-4,${-b}Z`, '#CDEFF6', 1.6)).join('');
  return s + P(`M-3,0 H${W + 3} V9 H-3Z`, K12.krem, 2.6) + R(-1, 5.5, W + 2, 2.8, K12.kremK);
}
/** Kitap yığını; arasından gözlüklü bir kitap kurdu bakar. 124 en. */
function kitap12(a) {
  const W = 124; let s = ''; const k = (x, y, w, h, f, fk, r = 0) => `<g transform="rotate(${r},${x + w / 2},${y + h / 2})">${P(`M${x},${y} H${x + w} V${y + h} H${x}Z`, f, 2.4) + P(`M${x + w - 9},${y + 3} h9 v${h - 6} h-9Z`, K12.krem, 1.6) + R(x + 8, y, 5, h, fk) + R(x + 18, y + h * 0.4, w * 0.42, 2.6, K12.pirincA)}</g>`;
  s += k(8, 50, 108, 18, K12.mor, K12.morK, 0) + k(0, 33, 116, 17, K12.petrol, K12.petrolK, -1.5) + k(10, 16, 112, 17, K12.kadife, K12.kadifeK, 1) + k(0, 0, W, 16, K12.pirinc, K12.pirincK, 0);
  const kurt = a ? `<g transform="translate(84,40)">${L('M-10,10 C-2,14 4,4 2,-6 C0,-16 10,-20 16,-14', C.navy, 15) + L('M-10,10 C-2,14 4,4 2,-6 C0,-16 10,-20 16,-14', '#A9D36B', 10.5) + G10(12, -20, 5.6, 1, 0) + G10(22, -17, 5.6, 1, 0) + L('M17,-19 l1,0', C.navy, 2) + L('M13,-10 q5,3 8,-1', C.navy, 1.8)}</g>` : `<g transform="translate(92,27)">${L('M-10,10 C-2,14 6,8 8,2', C.navy, 14) + L('M-10,10 C-2,14 6,8 8,2', '#A9D36B', 9.5)}</g>`;
  return s + P(`M-2,0 H${W + 2} V7 H-2Z`, K12.krem, 2.4) + R(0, 4.4, W, 2.2, K12.kremK) + kurt;
}
/** Sedir. 130 en. */
function kanepe12(a) {
  const W = 130; let s = P(`M8,4 C6,-30 26,-44 44,-34 C56,-46 76,-46 88,-34 C106,-44 124,-30 ${W - 8},4Z`, K12.mor, 2.8) + F(`M88,-34 C106,-42 121,-28 ${W - 11},2 H84 C96,-10 98,-22 88,-34Z`, K12.morK, cr) + L('M44,-33 C42,-20 42,-10 44,0 M88,-33 C90,-20 90,-10 88,0', K12.morK, 2.4);
  s += goz12(54, -17, 6.6, a) + goz12(77, -17, 6.6, a) + (a ? L('M57,-6 q8.500,6 17,0', C.navy, 2.4) + al10(44, -9, 5) + al10(88, -9, 5) : L('M61,-6 q4.500,3 9,0', C.navy, 2)) + kas12(a ? 'M47,-27 q6,-4 12,0 M72,-27 q6,-4 12,0' : 'M48,-24 h11 M72,-24 h11');
  s += P(`M0,9 H${W} V34 H0Z`, K12.mor, 2.6) + F(`M70,10 H${W - 2} V32 H70Z`, K12.morK, cr) + Array.from({ length: 9 }, (_, i) => P(`M${3 + i * 14},34 h12 l-6,11Z`, K12.pirinc, 1.6)).join('') + P('M8,44 h12 l-3,14 h-6Z M110,44 h12 l-3,14 h-6Z', K12.ahsap, 2);
  s += P(`M-7,-16 q12,-9 20,2 q3,8 -3,14 V30 H-7 Q-14,6 -7,-16Z M${W + 7},-16 q-12,-9 -20,2 q-3,8 3,14 V30 H${W + 7} Q${W + 14},6 ${W + 7},-16Z`, K12.morA, 2.6);
  return s + P(`M8,0 H${W - 8} Q${W - 2},0 ${W - 2},5 V10 H2 V5 Q2,0 8,0Z`, K12.krem, 2.4) + R(4, 6, W - 8, 3, K12.kremK);
}

// --- Teneke nöbetçi: (0,0) ayaklarının ortası. h: 0 uyur, 1 tek gözünü açar, 2 yolu keser ---
function nobet12(h) {
  const dik = h === 2, y = dik ? 0 : 5; let s = '';
  s += P('M-34,-8 H34 V0 H-34Z', K12.petrolK, 2.6) + R(-32, -7, 64, 2.6, K12.petrolA); // teneke altlık
  s += P('M34,-62 h9 v-6 a7,7 0 1 1 5,0 v12 h-14Z', K12.pirinc, 2.2); // kurma kolu
  s += [-12, 12].map((x) => P(`M${x - 8},-42 h16 v30 h-16Z`, '#F3F0E4', 2.4) + P(`M${x - 9},-20 h18 l3,12 h-22Z`, C.navy, 2)).join('');
  s += `<g transform="translate(0,${y}) rotate(${h === 0 ? 5 : 0},0,-40)">` + P('M-25,-92 C-12,-100 12,-100 25,-92 L22,-38 H-22Z', K12.kir, 2.8) + F('M6,-97 C14,-97 20,-95 24,-92 L21,-39 H4 C12,-56 13,-80 6,-97Z', '#8E2136', cr) + P('M-24,-52 H24 V-43 H-24Z', K12.krem, 2.2) + P('M-6,-54 h12 v13 h-12Z', K12.pirinc, 2) + [-84, -72, -61].map((q) => yv8(0, q, 3, K12.pirinc, 1.6)).join('') + L('M-20,-88 L-4,-60 M20,-88 L4,-60', K12.pirinc, 3);
  s += P('M-34,-92 q9,-10 18,0 l-3,8 h-13Z M34,-92 q-9,-10 -18,0 l3,8 h13Z', K12.pirinc, 2.2);
  // Baş
  s += `<g transform="translate(0,-96) rotate(${h === 0 ? 14 : 0}) translate(0,${h === 0 ? 6 : 0})">` + P('M-17,2 C-19,-24 -12,-30 0,-30 C12,-30 19,-24 17,2 C10,10 -10,10 -17,2Z', K12.tenA, 2.6) + F('M6,-29 C14,-28 18,-20 16,1 C10,7 4,8 0,8 C10,-2 12,-18 6,-29Z', K12.tenK, cr);
  s += P('M-18,-20 C-20,-46 -14,-56 0,-56 C14,-56 20,-46 18,-20 C6,-25 -6,-25 -18,-20Z', C.navyL, 2.6) + F('M4,-55 C14,-54 19,-44 17,-22 L6,-24 C10,-36 9,-48 4,-55Z', C.navy, cr) + P('M-18,-26 C-6,-31 6,-31 18,-26 V-19 C6,-24 -6,-24 -18,-19Z', K12.pirinc, 2) + yz8(0, -38, 7, K12.pirinc, 1.8) + P('M-4,-56 q-3,-14 4,-20 q7,6 4,20Z', K12.kir, 2);
  s += h === 0 ? uyku10(-8, -14, 5) + uyku10(8, -14, 5) : h === 1 ? G10(-8, -10, 5.6, 1, 0) + uyku10(8, -9, 5) : G10(-8, -10, 6.4, 0, 0) + G10(8, -10, 6.4, 0, 0) + L('M-16,-20 L-3,-15 M16,-20 L3,-15', C.navy, 3.6);
  s += al10(-13, -1, 4) + al10(13, -1, 4) + (h === 2 ? P('M-5,5 h10 v5 q-5,4 -10,0Z', '#5A1730', 1.6) : '') + P('M0,-3 C-6,-8 -16,-4 -22,-12 C-22,0 -14,6 -6,4 C-3,4 -1,2 0,0 C1,2 3,4 6,4 C14,6 22,0 22,-12 C16,-4 6,-8 0,-3Z', '#3B2A34', 2.2) + yv8(0, -4, 3.6, '#E9A07A', 1.6) + '</g>';
  // Kollar ve mızrak
  const kol = (d) => L(d, C.navy, 13) + L(d, K12.kir, 8.4), el = (x, y2) => yv8(x, y2, 6.6, '#FFFDF4', 2.2), mizrak = (x, y2, a, b) => `<g transform="translate(${x},${y2}) rotate(${a})">${L(`M0,${b} V${-b}`, C.navy, 7) + L(`M0,${b} V${-b}`, K12.ahsapA, 3.8) + P(`M-7,${-b} L0,${-b - 22} L7,${-b} L0,${-b + 6}Z`, '#DDE8F1', 2.2) + P(`M2,${-b + 8} l20,5 l-5,5 l5,6 l-20,4Z`, C.saf, 1.8)}</g>`;
  s += dik ? mizrak(0, -66, 90, 46) + kol('M-24,-86 Q-40,-76 -30,-66') + kol('M24,-86 Q42,-78 30,-66') + el(-28, -66) + el(28, -66) : mizrak(33, -58, 7, 50) + kol('M-24,-86 Q-36,-68 -26,-56') + kol('M24,-86 Q40,-74 33,-60') + el(-25, -55) + el(33, -58);
  return K(s + '</g>');
}

// --- Askı: ellerini açıp şapka bekleyen vestiyer. (0,0) ayağının ortası; şapka 88 yukarıda durur ---
function aski12(dolu) {
  let s = P('M-24,0 q4,-10 18,-12 h12 q14,2 18,12Z', K12.ahsapK, 2.4) + P('M-5,-10 L-4,-74 H4 L5,-10Z', K12.ahsap, 2.4) + F('M1,-12 V-73 H4 L5,-12Z', K12.ahsapK);
  s += L('M-3,-58 Q-26,-54 -24,-74', C.navy, 10) + L('M-3,-58 Q-26,-54 -24,-74', K12.ahsapA, 5.6) + L('M3,-58 Q26,-54 24,-74', C.navy, 10) + L('M3,-58 Q26,-54 24,-74', K12.ahsapA, 5.6) + yv8(-24, -77, 5, K12.pirinc, 2) + yv8(24, -77, 5, K12.pirinc, 2);
  s += P('M-15,-74 C-17,-60 -9,-46 0,-46 C9,-46 17,-60 15,-74 C10,-84 -10,-84 -15,-74Z', K12.ahsapA, 2.6) + F('M4,-81 C12,-80 15,-76 14,-72 C15,-58 8,-48 1,-47 C8,-58 9,-72 4,-81Z', K12.ahsap, cr) + (dolu ? L('M-10,-65 q4,-5 8,0 M3,-65 q4,-5 8,0', C.navy, 2.4) + L('M-6,-56 q6,6 13,0', C.navy, 2.2) : G10(-6, -66, 5, 0, -1.6) + G10(7, -66, 5, 0, -1.6) + L('M-3,-55 q4,-3 7,0', C.navy, 2.2)) + al10(-11, -59, 3.6) + al10(12, -59, 3.6);
  return K(s + P('M-9,-82 h18 v-5 h-18Z', K12.pirinc, 2));
}
/** Yukarıdan sarkan püsküllü kordon, ucunda pirinç kanca. (0,0): şapkanın oturduğu yer. */
const kanca12 = () => K(L('M-2,-150 q8,18 1,36 q-7,18 1,36 q6,14 0,30', C.navy, 11) + L('M-2,-150 q8,18 1,36 q-7,18 1,36 q6,14 0,30', K12.kadife, 7) + L('M-4,-146 q8,16 2,32 M-3,-108 q-5,16 2,32', K12.kadifeA, 1.8) + P('M-13,-50 h26 l-4,12 h-18Z', K12.pirinc, 2.4) + Array.from({ length: 5 }, (_, i) => L(`M${-8 + i * 4},-38 v9`, K12.pirinc, 2.4)).join('') + L('M0,-38 V-14 q0,14 12,14 q10,0 10,-10', C.navy, 11) + L('M0,-38 V-14 q0,14 12,14 q10,0 10,-10', K12.pirinc, 6.4) + G10(-5, -45, 3, 0, 1) + G10(5, -45, 3, 0, 1));

// --- Sallanan lamba: emaye başlık, uyumayan ampul. (0,0) asıldığı yer ---
const lamba12 = () => K(P('M-7,-4 h14 v12 h-14Z', K12.pirinc, 2.2) + P('M-10,6 h20 C14,22 34,30 42,48 H-42 C-34,30 -14,22 -10,6Z', K12.petrol, 2.8) + F('M4,8 h6 C14,22 34,30 41,47 H14 C18,30 10,18 4,8Z', K12.petrolK, cr) + P('M-46,46 H46 V54 H-46Z', K12.krem, 2.4) + yv8(0, 58, 15, '#FFF3BE', 2.4) + G10(-5, 58, 4, 0, 1) + G10(6, 58, 4, 0, 1) + L('M-3,66 q3.500,3 7,0', C.navy, 1.8));

// --- Pervane: tombul, yelekli, ışığa âşık ---
const PERVANE12 = [['#F6C871', '#D08A2C', K12.kadife], ['#F0A9BC', '#C25A78', K12.petrol], ['#BFD9F2', '#7793C8', K12.pirinc]];
function pervane12(i, k) {
  const [a, b, y] = PERVANE12[i]; const kn = k ? 'M0,-2 C-10,-34 -40,-34 -38,-10 C-37,2 -16,8 0,2Z M0,-2 C10,-34 40,-34 38,-10 C37,2 16,8 0,2Z' : 'M0,-2 C-14,-10 -36,2 -32,18 C-29,28 -10,18 0,4Z M0,-2 C14,-10 36,2 32,18 C29,28 10,18 0,4Z'; const ben = k ? [[-26, -16], [26, -16]] : [[-22, 12], [22, 12]];
  let s = P(kn, a, 2.4) + ben.map(([x, y2]) => yv8(x, y2, 6, b, 1.6) + yv8(x, y2, 2.4, '#FFFDF4', 0)).join('') + P('M-10,-4 C-12,14 -6,24 0,24 C6,24 12,14 10,-4Z', '#F7EBD2', 2.4) + P('M-10,4 C-11,14 -6,23 0,24 C6,23 11,14 10,4 L3,8 L0,14 L-3,8Z', y, 1.8) + P('M-12,-6 q3,6 12,5 q9,1 12,-5 q-3,-6 -12,-5 q-9,-1 -12,5Z', '#FFFDF4', 1.8);
  return K(s + P('M-12,-12 C-13,-24 -7,-28 0,-28 C7,-28 13,-24 12,-12 C8,-5 -8,-5 -12,-12Z', '#F7EBD2', 2.4) + L('M-5,-27 C-8,-36 -14,-38 -18,-35 M5,-27 C8,-36 14,-38 18,-35', C.navy, 2.2) + yv8(-19, -35, 2.6, y, 1.4) + yv8(19, -35, 2.6, y, 1.4) + G10(-5.5, -17, 5.4, 0.6, 0.8) + G10(6, -17, 5.4, 0.6, 0.8) + L('M-2.500,-9.500 q3,2.600 6,0', C.navy, 1.8));
}

// --- Sahne tahtası, kemer ---
const tahta12 = () => { let s = R(0, 0, 128, 128, '#7C5A86'); for (let i = 0; i < 4; i++) { const x = i * 32; s += R(x, 0, 32, 128, ['#7C5A86', '#745280', '#83618D', '#6E4D79'][i]) + R(x, 0, 2.4, 128, '#3A2549') + R(x + 3, 0, 1.6, 128, '#A483B0', 'opacity=".5"') + L(`M${x + 11},${18 + i * 17} q3,${26} -1,56 M${x + 21},${70 - i * 9} q-3,20 1,44`, '#5A3D68', 1.8) + yv8(x + 16, 9, 1.8, '#3A2549', 0); } return s + `<rect width="128" height="128" fill="${K12.gece}" ${cr} opacity=".2"/>`; };
const kenar12 = () => { let s = R(0, 0, 128, 14, K12.krem) + R(0, 9.6, 128, 4.4, K12.kremK) + R(0, 0, 128, 2.6, C.navy) + R(0, 13.4, 128, 2.6, C.navy) + R(0, 16, 128, 12, K12.kadifeK) + R(0, 26, 128, 2.4, C.navy); for (let x = 0; x < 128; x += 16) s += P(`M${x},17 h16 q-8,14 -16,0Z`, K12.kadife, 1.6); return s; };
/** Bölümün en altındaki saten: şapkacının altın etiketi buraya basılmıştır. */
const saten12 = () => { let s = R(0, 0, 100, 160, '#8A2F55'); for (let i = 0; i < 3; i++) s += F(`M${i * 34},0 q12,80 0,160 h14 q10,-80 0,-160Z`, i % 2 ? '#A44469' : '#742347', 'opacity=".8"'); return s + `<rect width="100" height="160" fill="${K12.gece}" ${cr} opacity=".18"/>`; };
const ampul12 = (yanik) => K(P('M-4,2 h8 v6 h-8Z', K12.pirincK, 1.6) + yv8(0, -3, 6.4, yanik ? '#FFF3BE' : '#6F7AA8', 2) + (yanik ? yv8(-2, -5, 2, '#FFFFFF', 0) : L('M-2,-4 q2,3 4,0', C.navy, 1.4)));
/** Nöbetçinin kemeri: iki sütun, üstünde yıldızlı alınlık. (0,0): eşiğin ortası. */
function kemer12() {
  let s = ''; for (const k of [-1, 1]) s += `<g transform="scale(${k},1)">${P('M52,0 V-168 H88 V0Z', K12.petrol, 3) + F('M72,-1 V-166 H86 V-1Z', K12.petrolK, cr) + L('M61,-150 V-18 M70,-150 V-18', K12.petrolA, 2.4, 'opacity=".7"') + P('M46,-12 H94 V0 H46Z', K12.pirinc, 2.6) + P('M46,-170 H94 V-154 H46Z', K12.pirinc, 2.6)}</g>`;
  s += P('M-96,-170 H96 V-186 C70,-196 52,-232 0,-236 C-52,-232 -70,-196 -96,-186Z', K12.kadife, 3) + F('M20,-234 C58,-226 74,-196 94,-186 V-172 H20 C40,-190 38,-216 20,-234Z', K12.kadifeK, cr) + P('M-52,-168 C-46,-150 -24,-142 0,-150 C24,-142 46,-150 52,-168Z', K12.kadife, 2.6) + [-40, -20, 0, 20, 40].map((x) => P(`M${x - 5},${-151 + Math.abs(x) * -0.1} h10 l-5,12Z`, K12.pirinc, 1.6)).join('') + yz8(0, -203, 21, K12.pirinc, 2.6) + [[-46, -194, 7], [46, -194, 7], [-72, -181, 5], [72, -181, 5]].map(([x, y, r]) => yz8(x, y, r, K12.pirincA, 1.6)).join('');
  return K(s);
}

// --- Sihirbaz: çocukluk fotoğrafındaki kepçe kulak, çil ve dişindeki boşluk; bıyığı ağarmış. (0,0): ayaklarının ortası ---
const KOLS12 = (o, d, e) => { const y = `M${o} Q${d} ${e}`; return L(y, C.navy, 14.5) + L(y, K12.frak, 9.6) + L(y, K12.frakA, 2, 'opacity=".7"'); };
/** El: çıplak ya da eldivenli. r: parmakların baktığı yön (0 yukarı). bicim: acik, yumuk. */
function el12(x, y, r, eldiven, bicim = 'acik') {
  const f = eldiven ? '#FFFDF4' : K12.ten, u = bicim === 'acik' ? [[-7, -13], [-2, -17], [4, -16], [9, -11]] : [[-6, -8], [-1, -10], [5, -9]];
  return `<g transform="translate(${x},${y}) rotate(${r})">` + P('M-7.500,14 H7.500 L6.500,5 H-6.500Z', eldiven ? '#FFFDF4' : '#EFEBDD', 2) + (eldiven ? yv8(-2, 10, 1.9, K12.pirinc, 1) : '') + u.map(([a, b]) => L(`M${a * 0.4},0 L${a},${b}`, C.navy, 8) + L(`M${a * 0.4},0 L${a},${b}`, f, 4.6)).join('') + (bicim === 'acik' ? L('M4,3 L13,-3', C.navy, 7.6) + L('M4,3 L13,-3', f, 4.3) : '') + yv8(0, 1, 7.4, f, 2) + yv8(0, 0, 5.6, f, 0) + '</g>';
}
const YUZ12 = {
  goz: { uzgun: uyku10(-9, -6, 5) + uyku10(9, -6, 5), yan: G10(-9, -7, 5.8, -2, 1.6) + G10(9, -7, 5.8, -2, 1.6), bak: G10(-9, -7, 6.4, 2, -1) + G10(9, -7, 6.4, 2, -1), saskin: G10(-9, -8, 8, 0, 0) + G10(9, -8, 8, 0, 0), sik: L('M-14,-9 l8,3 l-8,3 M14,-9 l-8,3 l8,3', C.navy, 2.6), mutlu: L('M-14,-5 q5,-7 10,0 M4,-5 q5,-7 10,0', C.navy, 2.8),
    hayran: [-9, 9].map((x) => yv8(x, -8, 8.4, '#fff', 2.2) + yv8(x, -8, 6, '#3E6FB2', 0) + yv8(x, -8, 3.6, C.navy, 0) + yv8(x + 2.6, -11, 2.4, '#fff', 0) + yv8(x - 2.4, -5, 1.4, '#fff', 0)).join('') },
  kas: { uzgun: 'M-16,-15 q6,-6 11,-5 M16,-15 q-6,-6 -11,-5', kalkik: 'M-16,-21 q6,-6 12,-2 M16,-21 q-6,-6 -12,-2', gayret: 'M-16,-20 q7,1 12,6 M16,-20 q-7,1 -12,6' },
  agiz: { yok: '', o: P('M-4,14 a4,5 0 1 0 8,0 a4,5 0 1 0 -8,0Z', '#5A1730', 1.7), gul: P('M-9,10 Q0,15 9,10 Q7,21 0,21 Q-7,21 -9,10Z', '#5A1730', 1.8) + F('M-6,12 q3,1.400 5,1.400 v4 q-3,0 -5,-1.500Z M2,13.400 q3,0 4.500,-1.200 v3.600 q-2,1.500 -4.500,1.600Z', '#FFF8E8'), kahkaha: P('M-11,9 Q0,14 11,9 Q10,27 0,27 Q-10,27 -11,9Z', '#5A1730', 2) + F('M-7.500,11 q4,1.800 6.500,1.800 v5 q-4,0 -6.500,-2Z M3,12.800 q3,0 5,-1.500 v4.600 q-2.500,1.600 -5,1.800Z', '#FFF8E8') + F('M-6,23 q6,-5 12,0 q-3,3.400 -6,3.400 q-3,0 -6,-3.400Z', K12.kadifeA) },
};
function bas12({ goz, kas, agiz, biyik, don = 0 }) {
  let s = [-1, 1].map((k) => `<g transform="scale(${k},1)">${P('M20,-9 C28,-19 38,-10 34,1 C31,9 23,8 20,3Z', K12.ten, 2.4) + L('M25,-6 q6,-3 5,3', K12.tenK, 2) + P('M15,-19 C20,-27 30,-26 29,-17 C35,-15 33,-7 27,-8 C22,-9 19,-12 15,-19Z', K12.sac, 2) + F('M22,-22 C28,-23 29,-18 27,-15 C32,-14 31,-9 27,-9 C24,-12 24,-17 22,-22Z', K12.sacK)}</g>`).join('');
  s += P('M-22,-8 C-23,-31 -13,-38 0,-38 C13,-38 23,-31 22,-8 C22,12 12,24 0,24 C-12,24 -22,12 -22,-8Z', K12.tenA, 2.8) + F('M8,-37 C18,-34 22,-24 21,-8 C21,10 12,21 2,23 C13,10 16,-14 8,-37Z', K12.ten, cr) + L('M-10,-28 q10,-4 20,0 M-7,-23 q7,-3 14,0', K12.tenK, 1.6) + L('M-3,-38 q-4,-9 4,-13 M2,-38 q1,-7 8,-8', C.navy, 3.2) + L('M-3,-38 q-4,-9 4,-13 M2,-38 q1,-7 8,-8', K12.sac, 1.6);
  s += YUZ12.goz[goz] + L(YUZ12.kas[kas], C.navy, 6.4) + L(YUZ12.kas[kas], K12.sac, 3.4) + al10(-15, 4, 4.4) + al10(15, 4, 4.4) + [[-17, 1], [-13, 0], [14, 0], [18, 1]].map(([x, y]) => yv8(x, y, 1, '#B87E4C', 0)).join('') + YUZ12.agiz[agiz];
  s += biyik ? P('M0,6 C-6,1 -16,4 -25,-3 C-24,8 -16,13 -7,12 C-3,11 -1,9 0,8 C1,9 3,11 7,12 C16,13 24,8 25,-3 C16,4 6,1 0,6Z', K12.sac, 2.2) : P('M0,5 C-6,1 -14,5 -18,15 C-20,20 -24,19 -25,16 C-23,26 -13,22 -8,14 C-5,10 -1,10 0,8 C1,10 5,10 8,14 C13,22 23,26 25,16 C24,19 20,20 18,15 C14,5 6,1 0,5Z', K12.sac, 2.2);
  return `<g transform="rotate(${don})">${s + E10(0, 2, 5, 4.2, '#EFA98A', 2)}</g>`;
}
/** otur: 0 ayakta, 1 sandıkta, 2 yerde. kollar: [dirsek, el, el yönü, biçim]. dugme, saat: bulunca yerlerine konur. eldiven: sağ eli. */
function sihirbaz12({ otur = 0, sol, sag, bas, egim = 0, dugme = 0, saat = 0, eldiven = 0, eldivenS = 0, cepM = 0, on = '' }) {
  const S = []; const b = (d) => S.push(L(d, C.navy, 15.5) + L(d, K12.frak, 10.6)), a = (x, y, k = 1, r = 0) => S.push(`<g transform="translate(${x},${y}) rotate(${r}) scale(${k},1)">${P('M-7,-7 C0,-4 4,-5 8,-6 C18,-5 23,0 22,6 H-7Z', C.navy, 1.8) + L('M4,-2 q6,-1 10,2', '#8C97C4', 1.8)}</g>`);
  if (otur === 0) { b('M-9,-44 Q-12,-24 -10,-8'); b('M9,-44 Q12,-24 10,-8'); a(-11, -6, -1); a(11, -6, 1); } else if (otur === 1) { b('M-9,-46 Q-26,-46 -25,-10'); b('M9,-46 Q26,-46 25,-10'); a(-26, -6, -1); a(26, -6, 1); } else { b('M9,-15 Q38,-20 35,-8 Q20,0 -4,-6'); a(-9, -6, -1, -14); b('M-9,-15 Q-38,-20 -35,-8 Q-20,0 4,-6'); a(9, -6, 1, 14); }
  const g = `<g transform="translate(0,${[0, -12, 22][otur]}) rotate(${egim},0,-40)">`; let s = S.join('') + g;
  s += P('M-17,-42 C-22,-32 -25,-24 -28,-14 L-16,-18 L-10,-36Z M17,-42 C22,-32 25,-24 28,-14 L16,-18 L10,-36Z', K12.frak, 2.4); // frak kuyrukları
  if (sol) s += KOLS12('-17,-84', sol[0].join(), sol[1].join());
  s += P('M-19,-92 C-10,-98 10,-98 19,-92 C22,-72 20,-54 18,-36 H-18 C-20,-54 -22,-72 -19,-92Z', K12.frak, 2.8) + P('M-9,-95 H9 L4,-46 Q0,-42 -4,-46Z', '#F6F2E6', 2) + F('M1,-94 H8 L3.500,-47 L1,-45Z', '#D9D3C4', cr) + P('M-9,-95 L-17,-90 L-8,-62 L-2,-48Z M9,-95 L17,-90 L8,-62 L2,-48Z', K12.frakA, 2) + P('M0,-90 l-13,-7 v14Z M0,-90 l13,-7 v14Z', K12.kir, 2) + yv8(0, -90, 3.4, K12.kir, 1.8);
  s += [-74, -64].map((y) => yv8(0, y, 1.8, C.navy, 0)).join('') + (dugme ? yv8(-7, -48, 4.6, K12.pirinc, 1.8) : L('M-9,-49 l4,3 M-5,-50 l-3,4', '#9AA4CC', 1.6)) + (saat ? L('M8,-62 q8,12 14,6', K12.pirinc, 2.2) + yv8(21, -52, 6.4, K12.pirincA, 2) + L('M21,-55 v3 l2.500,1.500', C.navy, 1.4) : '') + P('M-15,-60 l8,-2 l1,8 l-8,2Z', '#50609C', 1.4) + L('M-15.500,-57 l2.500,-.6 M-10,-52 l.4,2.200', K12.pirincA, 1.2) + (cepM ? P('M-15,-60 L-16,-71 L-11.500,-66 L-8,-73 L-6.500,-62Z', '#E07088', 1.8) : ''); // dirseğindeki yama değil, göğsündeki
  s += `<g transform="translate(0,-119)">${bas12(bas)}</g>`;
  if (sag) s += KOLS12('17,-84', sag[0].join(), sag[1].join());
  if (sol) s += el12(...sol[1], sol[2], eldivenS, sol[3]); if (sag) s += el12(...sag[1], sag[2], eldiven, sag[3]);
  return K(s + on + '</g>');
}
const mz12 = (b) => ({ biyik: 0, ...b });
const SIHIRBAZ12 = {
  otur0: { otur: 1, sol: [[-30, -66], [-20, -46], 170, 'yumuk'], sag: [[30, -66], [20, -46], 190, 'yumuk'], bas: mz12({ goz: 'uzgun', kas: 'uzgun', agiz: 'yok', don: 6 }), egim: 4 },
  otur1: { otur: 1, sol: [[-32, -66], [-22, -44], 170, 'acik'], sag: [[32, -66], [22, -44], 190, 'acik'], bas: mz12({ goz: 'saskin', kas: 'kalkik', agiz: 'o' }) },
  ayak: { sol: [[-30, -62], [-6, -52], 60, 'yumuk'], sag: [[30, -62], [7, -54], -60, 'yumuk'], bas: mz12({ goz: 'yan', kas: 'uzgun', agiz: 'yok', don: -6 }) },
  selam: { sol: [[-32, -62], [-28, -38], 175, 'yumuk'], sag: [[40, -78], [38, -108], 14, 'acik'], bas: mz12({ goz: 'bak', kas: 'kalkik', agiz: 'yok' }) },
  hazir: { sol: [[-42, -90], [-38, -120], -14, 'acik'], sag: [[42, -90], [38, -120], 14, 'acik'], bas: mz12({ goz: 'sik', kas: 'gayret', agiz: 'yok', don: 2 }) },
  yok: { sol: [[-38, -72], [-62, -78], -78, 'acik'], sag: [[38, -72], [62, -78], 78, 'acik'], bas: mz12({ goz: 'sik', kas: 'gayret', agiz: 'o', biyik: 1 }), egim: -3 },
  panik: { sol: [[-40, -92], [-27, -116], 30, 'acik'], sag: [[40, -92], [27, -116], -30, 'acik'], bas: mz12({ goz: 'saskin', kas: 'kalkik', agiz: 'o' }) },
  yerde: { otur: 2, sol: [[-42, -92], [-25, -128], 40, 'acik'], sag: [[42, -92], [25, -128], -40, 'acik'], bas: mz12({ goz: 'uzgun', kas: 'uzgun', agiz: 'yok', don: 8 }) },
  hayran: { otur: 2, sol: [[-30, -66], [-6, -74], 40, 'acik'], sag: [[30, -66], [6, -74], -40, 'acik'], bas: mz12({ goz: 'hayran', kas: 'kalkik', agiz: 'gul', biyik: 1 }) },
  bekler: { sol: [[-30, -60], [-6, -58], 60, 'yumuk'], sag: [[30, -60], [7, -60], -60, 'yumuk'], bas: mz12({ goz: 'hayran', kas: 'kalkik', agiz: 'yok', biyik: 1 }) },
  arar: { sol: [[-34, -64], [-24, -40], 180, 'yumuk'], sag: null, bas: mz12({ goz: 'sik', kas: 'gayret', agiz: 'yok', don: 10 }), egim: 9, on: KOLS12('17,-84', '52,-100', '62,-58') },
  bos: { sol: [[-30, -62], [-24, -40], 180, 'yumuk'], sag: [[40, -66], [40, -92], 10, 'acik'], bas: mz12({ goz: 'uzgun', kas: 'uzgun', agiz: 'yok', don: -5 }), egim: -2 },
  buldu: { sol: [[-40, -80], [-44, -106], -24, 'yumuk'], sag: [[44, -90], [42, -126], 6, 'yumuk'], bas: mz12({ goz: 'hayran', kas: 'kalkik', agiz: 'gul', biyik: 1, don: -4 }), dugme: 1 },
  gul: { sol: [[-42, -82], [-46, -110], -24, 'acik'], sag: [[42, -82], [46, -110], 24, 'acik'], bas: mz12({ goz: 'mutlu', kas: 'kalkik', agiz: 'kahkaha', biyik: 1, don: -6 }), dugme: 1, saat: 1 },
  giyer: { sol: [[-30, -60], [4, -66], 70, 'yumuk'], sag: [[34, -60], [20, -78], -8, 'acik'], bas: mz12({ goz: 'bak', kas: 'uzgun', agiz: 'yok', biyik: 1, don: 7 }), dugme: 1, saat: 1, eldiven: 1 },
  dokunur: { sol: [[-32, -62], [-28, -40], 175, 'yumuk'], sag: [[42, -92], [48, -124], 20, 'acik'], bas: mz12({ goz: 'hayran', kas: 'uzgun', agiz: 'yok', biyik: 1, don: 10 }), dugme: 1, saat: 1, eldiven: 1 },
};
const sandik12 = () => K(P('M0,8 H92 V44 H0Z', K12.ahsap, 2.8) + F('M50,9 H90 V42 H30 C46,36 52,24 50,9Z', K12.ahsapK, cr) + P('M-3,0 H95 V12 H-3Z', K12.kadife, 2.6) + R(-1, 7, 94, 3.4, K12.kadifeK) + [10, 70].map((x) => P(`M${x},0 h12 v44 h-12Z`, K12.pirinc, 2.2)).join('') + yz8(46, 28, 10, K12.pirinc, 2));

// --- Eldiven'in açılmış avcu: parmaklar solda, kol sağdan gelir. (0,0): basılan yerin ortası. k: 0 düz, 1 beşik gibi kıvrık ---
function avuc12(k) {
  const parmak = (x, y, x2, y2, x3, y3, w) => { const d = `M${x},${y} Q${x2},${y2} ${x3},${y3}`; return L(d, C.navy, w + 6) + L(d, C.milk, w); }, u = k ? 34 : 0; let s = '';
  s += parmak(30, 6, 14, -40 - u * 0.4, -14 + u * 0.3, -58 - u * 0.5, 27); // başparmak arkada
  s += P('M96,-22 H190 V50 H96Z', C.milk, 4) + F('M96,22 H188 V48 H96Z', C.milkD, cr) + L('M104,-20 V48', C.navy, 3) + yv8(126, 14, 10, K12.pirinc, 3) + yv8(126, 14, 3.6, K12.pirincK, 0);
  s += [[-60, 24, -100, 24 - u * 0.5, -132, 8 - u * 1.2, 25], [-62, 12, -110, 12 - u * 0.6, -146, -6 - u * 1.3, 27]].map((q) => parmak(...q)).join('');
  s += P('M-72,-2 C-40,8 30,8 74,-6 C92,-12 104,-18 108,-20 L112,46 C84,60 -20,62 -58,48 C-84,38 -88,12 -72,-2Z', C.milk, 4) + F('M-66,30 C-40,46 60,48 110,26 L111,45 C84,58 -20,60 -56,47 C-64,44 -68,38 -66,30Z', C.milkD, cr);
  s += parmak(-58, 2, -104, 0 - u * 0.6, -136, -18 - u * 1.4, 25) + F('M-74,1 C-60,7 -44,8 -30,8 L-32,16 L-70,14Z', C.milk);
  const [ix, iy] = [-122, -10 - u * 1.05]; s += [-9, 0, 9].map((q) => L(`M${ix + q - 4},${iy - 5 - q * 0.3} l8,9 M${ix + q + 4},${iy - 5 - q * 0.3} l-8,9`, C.roseD, 3)).join('');
  return K(s + L('M-40,10 Q10,20 58,6 M-24,20 Q14,28 48,18', '#9FB3AA', 2.4, 'opacity=".8"'));
}

// --- Bulunanlar ---
const eldivenK12 = () => K(P('M-9,18 H9 L8,8 H-8Z', '#FFFDF4', 2.2) + yv8(-3, 13, 2.2, K12.pirinc, 1.2) + [['M-6,-3 L-12,-19'], ['M-2,-6 L-3,-25'], ['M3,-6 L6,-24'], ['M6,-3 L13,-18'], ['M7,5 L17,-1']].map(([d]) => L(d, C.navy, 9.4) + L(d, '#FFFDF4', 5.4)).join('') + P('M-9,9 C-12,-4 -8,-9 0,-9 C8,-9 12,-4 9,9Z', '#FFFDF4', 2) + F('M-7,-5 H7 V6 H-7Z', '#FFFDF4'));
const dugmeB12 = () => K(yv8(0, 0, 13, K12.pirinc, 2.6) + yv8(0, 0, 9, K12.pirincA, 1.6) + [[-3, -3], [3, -3], [-3, 3], [3, 3]].map(([x, y]) => yv8(x, y, 1.7, C.navy, 0)).join(''));
const saatB12 = () => K(L('M0,-16 q-8,-10 0,-16 q10,-4 8,-12', C.navy, 5) + L('M0,-16 q-8,-10 0,-16 q10,-4 8,-12', K12.pirinc, 2.6) + P('M-4,-20 h8 v6 h-8Z', K12.pirincK, 1.8) + yv8(0, 0, 16, K12.pirinc, 2.6) + yv8(0, 0, 11.5, '#FFFDF4', 1.8) + L('M0,0 V-7 M0,0 L5,3', C.navy, 2.2) + yv8(0, 0, 1.6, C.navy, 0));
const nota12 = (i) => K([P('M-8,10 a6,5 0 1 1 6,-5 V-18 L12,-22 V4 a6,5 0 1 1 -4,-5 V-13 L2,-10 V6 a6,5 0 1 1 -10,4Z', C.saf, 2.2), P('M-8,10 a7,5.500 0 1 1 8,-6 V-22 q12,4 10,16 q-3,-8 -7,-8 V6 a7,5.500 0 1 1 -11,4Z', K12.kadifeA, 2.2), P('M-6,10 a7,5.500 0 1 1 7,-6 V-20 h4 V6 a7,5.500 0 1 1 -11,4Z', K12.petrolA, 2.2)][i]);

// --- Afişler: yeniden eskiye. Sihirbaz gençleşir, ad küçülür, kâğıt ve renk çocuklaşır ---
const kagit12 = (w, h, f, ic) => `<g>${P(`M0,3 Q${w * 0.3},-2 ${w * 0.6},2 T${w},1 L${w - 2},${h - 3} Q${w * 0.6},${h + 3} ${w * 0.3},${h - 1} T2,${h}Z`, f, 2.6)}${ic}</g>`;
const YZ12 = (x, y, b, t, f, ek = '') => `<text x="${x}" y="${y}" font-family="Josefin Sans, Futura, Century Gothic, sans-serif" font-weight="700" font-size="${b}" text-anchor="middle" fill="${f}" ${ek}>${t}</text>`;
function mini12(x, y, k, { sac, biyik, sapka = 1, boy = 1 }) { // afişlerdeki küçük sihirbaz
  return `<g transform="translate(${x},${y}) scale(${k})">` + P(`M-20,${40 * boy} C-21,18 -14,10 0,10 C14,10 21,18 20,${40 * boy}Z`, '#10162E', 2.4) + P('M-6,11 L0,30 L6,11Z', '#F6F2E6', 1.6) + P('M0,15 l-8,-5 v10Z M0,15 l8,-5 v10Z', K12.kir, 1.6) + [-1, 1].map((q) => P(`M${14 * q},-8 q${10 * q},-6 ${9 * q},4 q${-2 * q},7 ${-9 * q},4Z`, K12.ten, 1.8)).join('') + P('M-15,-10 C-15,8 -8,13 0,13 C8,13 15,8 15,-10Z', K12.tenA, 2.2) + E10(-5.5, -3, 1.8, 2.6, C.navy, 0) + E10(5.5, -3, 1.8, 2.6, C.navy, 0) + (biyik ? P('M0,2 C-5,-1 -11,2 -15,-3 C-14,6 -6,8 0,5 C6,8 14,6 15,-3 C11,2 5,-1 0,2Z', sac, 1.6) : P('M-5,4 q5,3 10,0 q-1,5 -5,5 q-4,0 -5,-5Z', '#5A1730', 1.4) + R(-1.4, 4.6, 2.8, 2.2, '#FFF8E8')) + (sapka ? P('M-13,-10 L-16,-36 H16 L13,-10Z', '#10162E', 2.4) + P('M-13,-14 H13 V-9 H-13Z', K12.kir, 1.4) + P('M-24,-10 Q0,-4 24,-10 Q0,-17 -24,-10Z', '#10162E', 2) : P('M-15,-10 C-14,-24 14,-24 15,-10 C6,-15 -6,-15 -15,-10Z', sac, 2)) + '</g>';
}
const AFIS12 = [
  // En yenisi: kendini yok ettiği gece
  () => kagit12(96, 132, '#F6E7C2', '<clipPath id="a12a"><rect x="6" y="24" width="84" height="76"/></clipPath><g clip-path="url(#a12a)">' + R(6, 24, 84, 76, '#1D2A56') + Array.from({ length: 12 }, (_, i) => F(`M48,96 L${48 + 90 * Math.cos(i * 0.524)},${96 + 90 * Math.sin(i * 0.524)} L${48 + 90 * Math.cos(i * 0.524 + 0.26)},${96 + 90 * Math.sin(i * 0.524 + 0.26)}Z`, '#2C3D74')).join('') + `<g opacity=".45">${mini12(48, 66, 0.92, { sac: '#3B2A34', biyik: 1 })}</g>` + [[24, 88, 13], [44, 95, 15], [66, 90, 14], [80, 96, 10]].map(([x, y, r]) => yv8(x, y, r, '#DCE3EE', 1.8)).join('') + '</g>' + YZ12(48, 19, 15.5, 'SİHİRBAZ', K12.kir) + YZ12(48, 113, 11, 'BÜYÜK', C.navy) + YZ12(48, 125, 11, 'KAYBOLUŞ', C.navy)),
  // Şapkadan tavşan: adı yarıya inmiş
  () => kagit12(92, 122, '#EFD9A8', R(7, 8, 78, 78, K12.kadifeK) + yv8(46, 48, 34, K12.kir, 0) + mini12(40, 46, 0.88, { sac: '#3B2A34', biyik: 1 }) + `<g transform="translate(70,58)">${P('M-7,-4 C-13,-26 -5,-30 -3,-8 C-1,-30 8,-26 3,-4Z', C.milk, 1.8) + yv8(-2, 1, 8, C.milk, 1.8) + E10(-4.5, 0, 1.2, 1.8, C.navy, 0) + E10(1, 0, 1.2, 1.8, C.navy, 0)}${P('M-12,8 h20 l-2,16 h-16Z', '#10162E', 1.8)}</g>` + YZ12(46, 100, 10, 'ŞAPKADAN TAVŞAN', C.navy, 'textLength="78" lengthAdjust="spacingAndGlyphs"') + YZ12(46, 114, 9, 'sihirbaz', K12.kir)),
  // Çıraklık: panayır çadırı, adı minicik
  () => kagit12(86, 108, '#E8CB92', R(7, 8, 72, 62, '#6FB3AE') + P('M10,68 V38 L43,14 L76,38 V68Z', '#F3E2BB', 2) + [0, 1, 2].map((i) => F(`M${14 + i * 22},68 V${38 - (i === 1 ? 14 : 2)} h10 V68Z`, K12.kir)).join('') + mini12(43, 50, 0.72, { sac: '#5A3A2A', biyik: 0, boy: 0.75 }) + yz8(43, 14, 7, C.saf, 1.6) + YZ12(43, 84, 11, 'PANAYIR', C.navy) + YZ12(43, 96, 6.4, 'çırak sihirbaz', '#7A4A2C')),
];
/** En eskisi: defter yaprağına mum boyayla. Bir çocuk, bir masa, bir şapka. */
const resim12 = () => { const m = (d, r, w = 3.4) => L(d, r, w, `${cr}`) + L(d, r, w * 0.6, 'opacity=".8"'); return kagit12(124, 96, '#FBF6E4', Array.from({ length: 7 }, (_, i) => L(`M4,${14 + i * 12} H120`, '#B9D3E6', 1)).join('') + L('M16,2 V94', '#E8A0A8', 1.2)
  + m('M36,40 a10,10 0 1 0 .1,0', '#E08A4A') + m('M32,48 l1,0 M41,48 l1,0 M31,54 q5,5 11,0', '#3A4A9A', 3) + m('M37,60 V80 M37,66 L24,58 M37,66 L54,56 M37,80 L30,92 M37,80 L45,92', '#3A4A9A') + m('M27,40 h20 M30,39 V22 H44 V39', '#2A2A3A', 4) + m('M62,66 H112 M68,66 V92 M106,66 V92', '#8A5527', 4) + m('M78,62 H98 M82,62 L80,42 H96 L94,62', '#2A2A3A', 4) + m('M84,42 C78,24 84,20 87,38 M91,40 C94,20 100,24 94,42', '#E07088', 3) + m('M108,18 l3,-8 l3,8 l8,0 l-6,5 l3,8 l-8,-5 l-7,5 l2,-8 l-6,-5Z', '#F4B52F', 3) + m('M54,56 l6,-6 M56,58 h8', '#F4B52F', 2.6)); };

// --- Gölge oyunu: deriden kesilmiş renkli tasvirler ---
const T12 = (d, f) => `<path d="${d}" fill="${f}" stroke="#2A1420" stroke-width="3" stroke-linejoin="round" fill-opacity=".86"/>`, D12 = (l) => l.map(([x, y, r = 1.8]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#FFF3CF"/>`).join(''), S12 = '#2A1420', TK12 = { kir: '#C8324A', mavi: '#2C5AA8', yesil: '#2E8C64', sari: '#E8A92E' };
const TASVIR12 = {
  cocuk: [64, 100, T12('M22,92 l2,-26 h-8 l4,-24 h22 l4,24 h-8 l2,26 h-7 l-2,-20 l-2,20Z', TK12.mavi) + T12('M18,40 C14,22 24,14 34,15 C46,16 49,26 46,34 l4,4 l-6,1 C42,44 24,46 18,40Z', '#E9B98A') + T12('M10,20 L52,16 L50,10 L44,11 L41,-6 L17,-3 L21,14 L9,16Z', S12) + D12([[40, 26], [31, 52], [31, 60], [24, 70], [38, 70]]), 6, 10],
  sapkaT: [54, 60, T12('M4,18 H50 L44,22 L41,50 H13 L10,22Z', S12) + T12('M10,24 H44 L43,32 H11Z', TK12.kir) + D12([[20, 28], [27, 28], [34, 28]]), 0, 4],
  tavsan: [54, 76, T12('M20,70 C10,60 12,44 22,40 C14,34 16,24 24,22 L16,2 L26,2 L30,18 L36,0 L44,4 L38,24 C46,30 44,40 36,42 C46,50 46,64 38,70Z', TK12.sari) + D12([[25, 31], [34, 31], [28, 50], [28, 58]]), 0, 2],
  adam: [92, 140, T12('M34,132 L38,92 H28 L30,46 H62 L64,92 H54 L58,132 H48 L46,98 L44,132Z', S12) + T12('M30,52 L8,34 L2,18 L10,16 L16,30 L34,42Z M62,52 L82,34 L86,16 L78,16 L74,30 L58,42Z', S12) + T12('M32,42 C28,26 36,20 46,20 C56,20 63,26 60,40 C54,48 38,48 32,42Z', '#E9B98A') + T12('M24,22 H68 L62,17 L63,-8 H29 L30,17Z', S12) + T12('M40,46 L46,84 L52,46Z', '#FBF3DC') + T12('M46,50 l-9,-5 v10Z M46,50 l9,-5 v10Z', TK12.kir) + L('M46,36 q-6,5 -12,-1 M46,36 q6,5 12,-1', S12, 3.4) + D12([[41, 30], [51, 30], [34, 62], [34, 72], [58, 62], [58, 72], [46, 58, 1.4], [46, 66, 1.4]]), 2, 8],
  kutu: [110, 70, T12('M2,10 H52 V54 H2Z M58,10 H108 V54 H58Z', TK12.mavi) + T12('M6,54 h8 v12 h-8Z M96,54 h8 v12 h-8Z M38,54 h8 v12 h-8Z M64,54 h8 v12 h-8Z', S12) + T12('M27,20 l3,8 l8,.5 l-6,5.500 l2,8 l-7,-4.500 l-7,4.500 l2,-8 l-6,-5.500 l8,-.5Z M83,20 l3,8 l8,.5 l-6,5.500 l2,8 l-7,-4.500 l-7,4.500 l2,-8 l-6,-5.500 l8,-.5Z', TK12.sari), 0, 0],
  tramvayT: [130, 74, T12('M4,14 Q4,6 14,6 H116 Q126,6 126,14 V56 H4Z', TK12.kir) + [14, 42, 70, 98].map((x) => T12(`M${x},16 h18 v18 h-18Z`, '#FFE9AE')).join('') + T12('M4,40 H126 V46 H4Z', TK12.sari) + [30, 100].map((x) => `<circle cx="${x}" cy="60" r="9" fill="${S12}"/><circle cx="${x}" cy="60" r="3" fill="#FFF3CF"/>`).join('') + L('M65,6 L76,-12', S12, 4), 0, 14],
  seyirci: [340, 54, Array.from({ length: 9 }, (_, i) => T12(`M${4 + i * 38},54 C${4 + i * 38},34 ${10 + i * 38},32 ${14 + i * 38},30 C${4 + i * 38},24 ${6 + i * 38},${6 + (i % 3) * 3} ${20 + i * 38},${6 + (i % 3) * 3} C${34 + i * 38},${6 + (i % 3) * 3} ${36 + i * 38},24 ${26 + i * 38},30 C${32 + i * 38},32 ${36 + i * 38},36 ${36 + i * 38},54Z`, S12) + (i % 3 === 1 ? T12(`M${10 + i * 38},8 h20 l-3,-9 h-14Z`, TK12.kir) : '')).join(''), 0, 4],
  masaT: [120, 60, T12('M2,2 H118 V12 H2Z', TK12.yesil) + T12('M8,12 H112 L104,40 L96,30 L84,42 L72,30 L60,42 L48,30 L36,42 L24,30 L16,40Z', TK12.kir) + T12('M14,38 h8 v20 h-8Z M98,38 h8 v20 h-8Z', S12), 0, 0],
  eldivenT: [70, 96, T12('M16,4 H54 V20 H16Z', '#FBF3DC') + T12('M14,22 H56 C62,36 60,50 56,54 L58,84 a5,5 0 0 1 -10,0 L46,58 L45,90 a5,5 0 0 1 -10,0 L34,58 L32,88 a5,5 0 0 1 -10,0 L20,56 C10,60 4,72 4,80 a5,5 0 0 1 -4,-6 C0,56 6,40 14,22Z', '#FBF3DC') + D12([[24, 12, 3]]), 2, 0],
  pufT: [110, 90, [[30, 46, 26], [56, 30, 26], [82, 46, 25], [44, 64, 22], [70, 66, 22]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#FBF3DC" stroke="${S12}" stroke-width="3"/>`).join('') + [[30, 46, 23], [56, 30, 23], [82, 46, 22], [44, 64, 19], [70, 66, 19], [56, 50, 20]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#FBF3DC"/>`).join('') + D12([]), 0, 0],
};
/** Gölge oyununun perdesi: ahşap çerçeve, arkadan aydınlanan çarşaf, altında şem'ası. */
const perde12B = () => { const W = 640, H = 220; let s = `<defs><radialGradient id="pg12" cx=".5" cy=".9" r=".75"><stop offset="0" stop-color="#FFF6D2"/><stop offset=".55" stop-color="#FBE3A2"/><stop offset="1" stop-color="#E9B968"/></radialGradient></defs>` + R(20, 22, W - 40, H - 46, 'url(#pg12)') + Array.from({ length: 7 }, (_, i) => L(`M${60 + i * 90},24 q${i % 2 ? 6 : -6},70 0,${H - 52}`, '#E0AC5C', 2, 'opacity=".5"')).join('') + `<rect x="20" y="22" width="${W - 40}" height="${H - 46}" fill="#8A5527" ${cr} opacity=".1"/>`;
  s += P(`M8,10 H${W - 8} V30 H8Z M8,${H - 32} H${W - 8} V${H - 8} H8Z M8,10 H28 V${H - 8} H8Z M${W - 28},10 H${W - 8} V${H - 8} H${W - 28}Z`, K12.ahsap, 3) + Array.from({ length: 20 }, (_, i) => P(`M${30 + i * 30},30 q14,18 28,0Z`, i % 2 ? K12.kadife : K12.pirinc, 1.8)).join('') + Array.from({ length: 13 }, (_, i) => yv8(44 + i * 46, H - 20, 5, K12.pirincA, 1.6)).join('');
  s += P(`M${W / 2 - 90},14 C${W / 2 - 60},-16 ${W / 2 + 60},-16 ${W / 2 + 90},14Z`, K12.petrol, 3) + yz8(W / 2, 2, 11, K12.pirinc, 2.2); return s; };

// --- Büyük lamba, arka planlar ---
const buyukLamba12 = (yanik) => K(P('M-10,-86 h20 v22 h-20Z', K12.pirincK, 2.8) + P('M-22,-66 h44 C30,-40 66,-26 80,6 H-80 C-66,-26 -30,-40 -22,-66Z', K12.kadife, 3.4) + F('M6,-64 h15 C29,-40 65,-26 78,4 H22 C34,-24 20,-46 6,-64Z', K12.kadifeK, cr) + [-50, -25, 0, 25, 50].map((x) => yz8(x, -12 - (50 - Math.abs(x)) * 0.35, 6.4, K12.pirinc, 1.6)).join('') + P('M-88,2 H88 V16 H-88Z', K12.pirinc, 3) + P('M-34,16 C-38,52 -20,66 0,66 C20,66 38,52 34,16Z', yanik ? '#FFF3BE' : '#5C6797', 3) + (yanik ? yv8(-13, 34, 6, '#fff', 2.4) + yv8(13, 34, 6, '#fff', 2.4) + yv8(-12, 35, 3, C.navy, 0) + yv8(14, 35, 3, C.navy, 0) + P('M-10,46 q10,-3 20,0 q-2,11 -10,11 q-8,0 -10,-11Z', '#5A1730', 2) + al10(-22, 46, 6) + al10(22, 46, 6) : uyku10(-13, 34, 7) + uyku10(13, 34, 7) + L('M-5,49 q5,4 10,0', C.navy, 2.6)));
/** Yukarı doğru daralan kadife kuyu; gri çizilir, oyunda bölgenin rengine boyanır. */
const gokDip12 = () => { let s = '<defs><linearGradient id="gd12" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4C4C4C"/><stop offset=".45" stop-color="#8E8E8E"/><stop offset="1" stop-color="#C8C8C8"/></linearGradient><radialGradient id="ge12" cx=".62" cy=".72" r=".6"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".5"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient></defs>' + R(0, 0, 1000, 420, 'url(#gd12)'); for (let i = -12; i <= 12; i++) { const x = 500 + i * 34, u = 500 + i * 78; s += F(`M${x},0 h15 L${u + 40},420 H${u}Z`, '#2C2C2C', 'opacity=".2"') + F(`M${x + 16},0 h4 L${u + 54},420 H${u + 44}Z`, '#FFFFFF', 'opacity=".13"'); } return s + R(0, 0, 1000, 420, 'url(#ge12)') + `<rect width="1000" height="420" fill="#101018" ${cr} opacity=".08"/>`; };
/** Uzakta yüzen, tebeşirle çizilmiş gibi duran kayıplar; döşenir. */
const kayipA12 = () => { const c = (d, w = 2.6) => L(d, '#FFFFFF', w), g = (x, y, k, r, ic) => `<g transform="translate(${x},${y}) rotate(${r}) scale(${k})">${ic}</g>`; let s = '';
  s += g(70, 90, 1, -14, c('M-34,0 C-34,-30 34,-30 34,0Z M-34,0 q11,-9 23,0 q11,-9 22,0 q11,-9 23,0 M0,-22 V30 q0,9 -9,8')) + g(190, 160, 0.9, 12, c('M-22,-10 H22 V34 H-22Z M-22,-10 V-44 H22 V-10 M-18,34 V54 M18,34 V54 M-14,-34 H14 M-14,-24 H14')) + g(300, 74, 0.9, 8, c('M0,-34 a14,14 0 0 1 14,14 q18,8 18,30 v20 h-64 v-20 q0,-22 18,-30 a14,14 0 0 1 14,-14Z M-18,-12 V28 M-6,-18 V28 M6,-18 V28 M18,-12 V28')) + g(430, 170, 1, -8, c('M-50,20 H50 V34 H-50Z M-44,20 V-20 Q-44,-28 -36,-28 H20 Q46,-28 46,-4 V20 M-36,34 V54 M36,34 V54 M-36,8 H30'));
  s += g(560, 82, 0.9, 16, c('M-30,30 H30 L36,40 H-36Z M0,30 V8 M0,8 C-34,-2 -40,-34 -14,-46 C10,-52 34,-34 24,-14 C16,2 6,6 0,8')) + g(680, 168, 1, 6, c('M-20,-34 H20 V34 H-20Z M0,-14 m-12,0 a12,12 0 1 0 24,0 a12,12 0 1 0 -24,0 M0,-14 V-22 M0,-14 L5,-10 M0,4 V20 M-4,24 a4,4 0 1 0 8,0 a4,4 0 1 0 -8,0')) + g(800, 76, 1, -10, c('M-40,10 H40 L30,28 H-30Z M-40,10 L-26,-22 M40,10 L26,-22 M-10,28 V44 M10,28 V44')) + g(902, 166, 0.9, 14, c('M-26,-26 H26 V26 H-26Z M-26,-26 L-14,-40 H38 L26,-26 M38,-40 V12 L26,26 M-6,-6 a6,6 0 1 0 12,0'));
  return s + [[30, 40], [130, 220], [250, 26], [370, 118], [500, 30], [620, 226], [740, 128], [860, 30], [940, 92]].map(([x, y], i) => yz8(x, y, 5 + (i % 3) * 2, '#FFFFFF', 0)).join(''); };
/** Yakın yığın: üst üste duran kayıplar; ufuk çizgisi yerine geçer, döşenir. */
const kayipB12 = () => { const f = '#6A6A6A', g = '#545454'; let s = F('M0,150 C60,118 120,132 170,112 C230,92 270,128 330,120 C400,108 440,78 510,96 C580,112 620,136 690,118 C760,98 810,124 870,130 C910,132 940,140 960,150 V240 H0Z', g);
  s += F('M40,140 V88 h46 v52Z M46,88 L63,66 L80,88Z', f) + F('M150,126 l8,-66 h40 l8,66Z M158,60 q20,-26 40,0Z', f) + F('M262,130 V74 q0,-10 10,-10 h62 q12,0 12,14 v52Z', f) + F('M420,110 a34,34 0 1 1 68,0Z', f) + F('M556,120 V52 h16 v-18 h12 v18 h16 v68Z', f) + F('M660,126 l12,-54 h64 l10,54Z', f) + F('M800,134 V70 h72 v64Z M812,70 V52 h48 v18Z', f) + F('M0,184 C110,160 220,190 340,168 C470,146 560,186 690,170 C800,158 880,178 960,184 V240 H0Z', '#3E3E3E');
  return s; };
function afis12C() {
  let s = '<clipPath id="u12"><rect x="9" y="9" width="282" height="402"/></clipPath>' + R(0, 0, 300, 420, '#FBF3DC') + '<g clip-path="url(#u12)">' + R(0, 0, 300, 420, '#1A1F4E') + `<g opacity=".34" transform="translate(-60,20) scale(.62)">${kayipA12()}</g><g opacity=".26" transform="translate(-260,250) scale(.66)">${kayipA12()}</g>`;
  s += `<radialGradient id="ig12" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFF6D6"/><stop offset=".35" stop-color="#FFDF92" stop-opacity=".85"/><stop offset=".8" stop-color="#F4A83A" stop-opacity=".3"/><stop offset="1" stop-color="#F4A83A" stop-opacity="0"/></radialGradient>` + R(-20, 40, 340, 340, 'url(#ig12)') + `<circle cx="150" cy="210" r="122" fill="none" stroke="#FFF3CF" stroke-width="3" stroke-dasharray="3 11" stroke-linecap="round"/>`;
  s += `<g transform="translate(92,322) scale(.92)">${sihirbaz12(SIHIRBAZ12.hayran)}</g><g transform="translate(206,318) scale(.56)">${svgCiz((f) => CANLI.muallaCiz(f, { ...CANLI.CIK(0.5), yuz: CANLI.YUZ.sevinc }))}</g><g transform="translate(206,346) scale(.52)">${hat(true)}</g>`;
  s += [[60, 116, 10], [238, 104, 12], [150, 84, 8], [264, 214, 7], [40, 214, 7], [120, 134, 6], [178, 128, 6]].map(([x, y, r]) => yz8(x, y, r, C.saf, 1.8)).join('') + `<g transform="translate(70,160) scale(.8)">${dugmeB12()}</g><g transform="translate(226,158) rotate(12) scale(.8)">${saatB12()}</g><g transform="translate(150,112) scale(.9)">${nota12(1)}</g>`;
  s += `<g transform="translate(150,392) scale(1.02)">${avuc12(1)}</g>`;
  return s + '</g>' + `<rect x="9" y="9" width="282" height="402" fill="none" stroke="${C.navy}" stroke-width="4"/>`;
}

const DIP12 = {
  ...cift12('koltuk', 84, 104, 13, 60, koltuk12), ...cift12('davul', 124, 100, 10, 8, davul12), ...cift12('valiz', 124, 84, 7, 6, valiz12), ...cift12('kuvet', 142, 104, 8, 26, kuvet12), ...cift12('avize', 146, 276, 8, 204, avize12), ...cift12('kitap', 138, 90, 7, 16, kitap12), ...cift12('kanepe', 164, 114, 17, 46, kanepe12),
  ...Object.fromEntries([0, 1, 2].flatMap((h) => [[`nobet${h}`, [150, 190, M99(nobet12(h), 75, 180)]], [`nota${h}`, [40, 44, M99(nota12(h), 18, 26)]], [`ilan${h}`, [104, 142, M99(K(AFIS12[h]()), 5, 5)]], [`pervane${h}0`, [92, 78, M99(pervane12(h, 0), 46, 44)]], [`pervane${h}1`, [92, 78, M99(pervane12(h, 1), 46, 44)]]])),
  aski0: [74, 106, M99(aski12(0), 37, 100)], aski1: [74, 106, M99(aski12(1), 37, 100)], kanca: [56, 172, M99(kanca12(), 24, 158)], lamba12: [110, 90, M99(lamba12(), 55, 10)], kemer: [204, 252, M99(kemer12(), 102, 244)], ampul0: [22, 26, M99(ampul12(0), 11, 14)], ampul1: [22, 26, M99(ampul12(1), 11, 14)],
  ...Object.fromEntries(Object.entries(SIHIRBAZ12).map(([ad, o]) => [`sb_${ad}`, [190, 240, M99(sihirbaz12(o), 95, 230)]])), hanimH: [136, 172, `<g transform="translate(2,4)">${H12(HANIM.hanim_dur0)}</g>`], pasaH: [96, 84, H12(M99(pasaCiz(0, 0), 4, 4))], sandik12: [108, 60, M99(sandik12(), 8, 6)], avuc0: [380, 170, M99(avuc12(0), 170, 96)], avuc1: [380, 170, M99(avuc12(1), 170, 96)],
  eldivenK: [48, 60, M99(eldivenK12(), 22, 34)], dugmeB: [36, 36, M99(dugmeB12(), 18, 18)], saatB: [48, 74, M99(saatB12(), 22, 50)], resim12: [134, 106, M99(K(resim12()), 5, 5)], buyukL0: [196, 170, M99(buyukLamba12(0), 98, 94)], buyukL1: [196, 170, M99(buyukLamba12(1), 98, 94)],
  ...Object.fromEntries(Object.entries(TASVIR12).map(([ad, [w, h, s, x, y]]) => [`t_${ad}`, [w + 10, h + 14, M99(s, 4 + x, 6 + y)]])),
};
const DIP12_BUYUK = { gokDip12: [1000, 420, gokDip12(), 1.4], kayip12A: [960, 250, kayipA12(), 1.6], kayip12B: [960, 240, kayipB12(), 1.6], tahta12: [128, 128, tahta12(), 3], kenar12: [128, 29, kenar12(), 3], saten12: [100, 160, saten12(), 2.4], perde12: [640, 220, M99(perde12B(), 0, 12), 2], isikDip: [200, 200, isikDip11(), 3], afis12: [300, 420, afis12C(), 2.4] };
