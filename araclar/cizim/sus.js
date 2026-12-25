// Sahne süsleri: şapkanın içine düşmüş eşyalar, asılı kâğıt gök, tiyatro dalgaları.
// Kural: dekorun beyaz kâğıt kenarı yoktur ve renkleri kısıktır; beyaz kenar yalnızca dokunulabilen şeylerindir.
const S = { a: '#2A7F75', b: '#1C6059', c: '#134A47', cizgi: '#0A3635', altin: '#C79A3A', altinK: '#8E6A24', gul: '#9A4A63', gulK: '#6E2F47', acik: '#8FB8AC', acikK: '#5E8F86' };
const s1 = (d, f, w = 1.7) => `<path d="${d}" fill="${f}" stroke="${S.cizgi}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const cz = (d, w = 1.7, r = S.cizgi) => `<path d="${d}" fill="none" stroke="${r}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const dr = (x, y, r, f, w = 1.7) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${S.cizgi}" stroke-width="${w}"/>`;
const golgeli = (d, f) => `<path d="${d}" fill="${f}" ${cr}/>`; // taş baskı kalemi gibi tarama
const yildizD = (r, k = 0.42) => Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * k : r; return `${(Math.cos(a) * q).toFixed(1)},${(Math.sin(a) * q).toFixed(1)}`; });
/** Katlanmış kâğıt yıldız: her kolun bir yüzü ışıkta, bir yüzü gölgede. */
const katliYildiz = (x, y, r, a, b) => { const n = yildizD(r); return `<g transform="translate(${x},${y})">${n.map((p, i) => `<path d="M0,0 L${p} L${n[(i + 1) % 10]}Z" fill="${i % 2 ? a : b}"/>`).join('')}<path d="M${n.join(' L')}Z" fill="none" stroke="${S.cizgi}" stroke-width="1.6" stroke-linejoin="round"/></g>`; };

const saat = () => cz('M35,0 V9', 1.6, S.altinK) + dr(35, 14, 5, 'none', 2.2) + s1('M31,18 h8 v6 h-8Z', S.altin) + dr(35, 48, 25, S.altin) + dr(35, 48, 20, S.acik) + golgeli('M35,28 A20,20 0 0 1 35,68 A26,26 0 0 0 35,28Z', S.acikK) + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => { const a = (i * Math.PI) / 6, q = i % 3 ? 17 : 15; return cz(`M${35 + Math.sin(a) * 18.6},${48 - Math.cos(a) * 18.6} L${35 + Math.sin(a) * q},${48 - Math.cos(a) * q}`, i % 3 ? 1 : 1.9); }).join('') + cz('M35,48 L35,35 M35,48 L44,53', 2.2) + dr(35, 48, 2, S.gul, 1);
const para = (r = 19) => dr(24, 24, r, S.altin) + dr(24, 24, r - 4.5, S.altinK, 1.2) + `<g transform="translate(24,24) scale(.55)"><path d="M${yildizD(17).join(' L')}Z" fill="${S.altin}"/></g>` + golgeli(`M24,${24 - r} A${r},${r} 0 0 1 24,${24 + r} A${r * 1.4},${r * 1.4} 0 0 0 24,${24 - r}Z`, S.altinK);
const semsiye = () => cz('M60,8 V84 C60,96 46,96 46,85', 3.4, S.altinK) + s1('M6,52 C10,22 34,8 60,8 C86,8 110,22 114,52 C106,44 98,44 91,52 C83,43 73,43 66,51 C64,48 56,48 54,51 C47,43 37,43 29,52 C22,44 14,44 6,52Z', S.gul) + s1('M54,51 C46,34 50,18 60,8 C70,18 74,34 66,51 C64,48 56,48 54,51Z', S.acik) + golgeli('M91,52 C98,34 82,14 60,8 C88,8 110,24 114,52 C106,44 98,44 91,52Z', S.gulK) + cz('M29,52 C28,34 42,16 60,8 M91,52 C92,34 78,16 60,8 M60,8 V2', 1.6);
const kafes = () => dr(40, 7, 5, 'none', 2.2) + s1('M40,12 C16,14 10,34 10,50 V88 H70 V50 C70,34 64,14 40,12Z', S.c) + cz('M40,12 V88 M25,18 C20,32 20,44 20,88 M55,18 C60,32 60,44 60,88 M31,14 C29,30 30,44 30,88 M49,14 C51,30 50,44 50,88', 1.5, S.altin) + cz('M10,50 H70 M12,36 H68', 1.8, S.altin) + s1('M5,86 H75 V95 H5Z', S.altin) + cz('M33,52 V66 M47,52 V66', 1.2, S.altinK) + cz('M31,66 H49', 2.6, S.altinK) + s1('M18,44 q8,-7 13,1 q-5,3 -13,-1Z', S.acik, 1.1);
const hilal = () => s1('M58,8 C28,12 12,38 20,66 C28,94 58,104 82,90 C58,90 42,74 42,50 C42,32 48,18 58,8Z', S.altin) + golgeli('M58,8 C28,12 12,38 20,66 C28,94 58,104 82,90 C52,96 34,78 32,56 C30,36 42,18 58,8Z', S.altinK) + cz('M27,46 q5,-4 9,0 M33,60 q3,3 6,1', 1.8);
const kagitBulut = () => s1('M10,46 C2,46 2,32 12,32 C12,18 32,14 38,24 C44,8 72,8 76,24 C88,16 102,24 98,36 C110,36 110,48 100,48Z', S.b) + s1('M22,56 C14,56 14,45 23,45 C24,34 40,32 45,40 C52,28 70,30 73,42 C84,38 92,46 88,56Z', S.a) + golgeli('M22,56 C14,56 14,48 20,46 C30,52 60,52 90,50 C90,54 89,56 88,56Z', S.b);
const anahtar = () => s1('M20,4 a14,14 0 1 1 -.1,0Z M20,11 a7,7 0 1 0 .1,0Z', S.altin) + s1('M17,31 h6 v44 h-6Z', S.altin) + s1('M23,60 h10 v6 h-5 v4 h5 v6 h-10Z', S.altin) + golgeli('M20,31 h3 v44 h-3Z', S.altinK);
const kagitKart = () => G(26, 38, 0.32, -11, P('M-58,-100 h116 v200 h-116Z', S.acik, 5) + F('M0,-38 L28,0 L0,38 L-28,0Z', S.gul) + F('M-52,10 h104 v84 h-104Z', S.acikK, cr));

// İstanbul'dan düşenler
/** İnce belli çay bardağı: geniş ağız, dar bel, tombul karın; kırmızı desenli tabak, iki şeker, tavşan kanı çay. */
const cay = () => {
  const el = (y, rx, ry, f2, w = 1.7) => `<ellipse cx="44" cy="${y}" rx="${rx}" ry="${ry}" fill="${f2}" stroke="${S.cizgi}" stroke-width="${w}"/>`;
  const desen = Array.from({ length: 18 }, (_, n) => { const a = (n * Math.PI) / 9; return `<ellipse cx="${(44 + Math.cos(a) * 34).toFixed(1)}" cy="${(82 + Math.sin(a) * 6.6).toFixed(1)}" rx="2.7" ry="1.3" fill="#B0392F"/>`; }).join('');
  return cz('M36,12 q5,-5 0,-10 M50,13 q5,-5 0,-10', 1.8, S.acikK) + el(83, 40, 9, '#D5E0D6') + desen + el(81.5, 24, 5, '#B9CBC1', 1.1)
    + s1('M23,20 C24,31 33,35 32,43 C31,50 21,53 21,63 C21,72 27,78 33,79 H55 C61,78 67,72 67,63 C67,53 57,50 56,43 C55,35 64,31 65,20Z', '#A9CCC2', 2)
    + '<path d="M27.500,30 C30.500,34 35.500,37 35,43.500 C34.500,51 24.500,55 24.500,63 C24.500,70 29,75.500 34,76 H54 C59,75.500 63.500,70 63.500,63 C63.500,55 53.500,51 53,43.500 C52.500,37 57.500,34 60.500,30Z" fill="#B5371F"/>'
    + golgeli('M50,30 H60.500 C57.500,34 52.500,37 53,43.500 C53.500,51 63.500,55 63.500,63 C63.500,70 59,75.500 54,76 H44 C54,70 55,60 49,52 C45,45 47,36 50,30Z', '#7A2118')
    + '<ellipse cx="44" cy="30" rx="16.400" ry="2.700" fill="#D8633A"/>' + el(20, 21, 3.6, '#CFE3DB', 1.8) + '<ellipse cx="44" cy="20" rx="21" ry="3.600" fill="none" stroke="#C79A3A" stroke-width="1.300"/>'
    + '<path d="M28.500,26 C31,34 36,37 35.500,43 M27.500,59 C26.500,64 28,69 31,72" fill="none" stroke="#EAF4EE" stroke-width="2.400" stroke-linecap="round" opacity=".85"/>'
    + s1('M10,75 l7,-2.500 l6,2.500 v5.500 l-6,2.500 l-7,-2.500Z', '#EEF3EA', 1.2) + cz('M10,75 l7,2.500 l6,-2.500 M17,77.500 v5.500', 1) + cz('M62,84 L83,70', 2.4, S.altin) + s1('M58,87 C56,83 62,80.500 65,83 C66,86 61,89 58,87Z', S.altin, 1.1);
};
const simit = () => s1('M31,5 a26,26 0 1 1 -.1,0Z M31,16 a15,15 0 1 0 .1,0Z', '#C98A38', 1.8) + golgeli('M31,5 a26,26 0 0 1 2,52 C46,54 56,40 50,20 C46,12 38,6 31,5Z', '#94591F') + Array.from({ length: 26 }, (_, i) => { const a = i * 2.4, r = 17.5 + (i * 5) % 6; return `<ellipse cx="${(31 + Math.cos(a) * r).toFixed(1)}" cy="${(31 + Math.sin(a) * r).toFixed(1)}" rx="1.9" ry="1.1" fill="#EBD9A8" transform="rotate(${(i * 47) % 180} ${(31 + Math.cos(a) * r).toFixed(1)} ${(31 + Math.sin(a) * r).toFixed(1)})"/>`; }).join('') + cz('M14,20 q6,4 4,11 M44,14 q-1,7 6,10 M40,52 q-2,-6 5,-9 M18,46 q6,-1 8,5', 1.4, '#7D4A1B');
const nazar = () => cz('M27,0 V6', 1.6, S.altinK) + dr(27, 30, 23, '#23407A') + golgeli('M27,7 a23,23 0 0 1 0,46 C40,46 44,22 27,7Z', '#142650') + dr(27, 30, 14.5, '#DCE8E2', 1.2) + dr(27, 30, 9.5, '#5FA6B5', 1.2) + dr(27, 30, 4.6, '#0E1B33', 1) + '<ellipse cx="18" cy="19" rx="5" ry="3" fill="#8FB0DA" opacity=".7" transform="rotate(-38 18 19)"/>';
const cezve = () => cz('M52,26 C70,18 82,12 92,2', 5.4, S.altinK) + s1('M14,22 C10,40 6,46 8,56 C10,66 52,66 54,56 C56,46 50,40 48,22Z', S.altin) + golgeli('M36,22 H48 C50,40 56,46 54,56 C52,64 40,65 32,65 C46,54 42,38 36,22Z', S.altinK) + s1('M8,18 L14,25 H50 L54,17 C44,21 20,21 8,18Z', S.altin) + cz('M11,46 H52 M10,51 H53', 1.4, S.altinK) + cz('M24,12 q4,-5 0,-10 M35,12 q4,-5 0,-10', 1.6, S.acikK);

// Zeminde duran eşyalar
const gramofon = () => s1('M14,98 H74 L70,122 H18Z', S.gulK) + s1('M10,92 H78 V100 H10Z', S.gul) + s1('M18,86 H70 V92 H18Z', S.c) + cz('M44,86 C46,72 54,68 60,60', 4.6, S.altinK) + s1('M58,62 C52,40 34,22 20,20 C34,2 78,-2 96,22 C102,34 92,56 64,64Z', S.altin) + s1('M20,20 C34,2 78,-2 96,22 C82,14 40,10 20,20Z', S.altinK) + cz('M58,60 C54,40 44,26 34,15 M61,60 C62,42 60,22 56,8 M64,60 C74,44 80,28 80,13', 1.6) + golgeli('M64,64 C82,56 92,40 90,22 C100,32 92,56 64,64Z', S.altinK) + cz('M74,108 H84 V116', 2.4, S.altinK);
const kutular = () => { const k = (x, y, w, h, f, g, b) => s1(`M${x},${y + 8} C${x},${y + h + 6} ${x + w},${y + h + 6} ${x + w},${y + 8}Z M${x},${y + 8} V${y + h} C${x},${y + h + 9} ${x + w},${y + h + 9} ${x + w},${y + h} V${y + 8}Z`, f) + golgeli(`M${x + w * 0.62},${y + 12} H${x + w - 2} V${y + h} C${x + w - 4},${y + h + 4} ${x + w * 0.7},${y + h + 6} ${x + w * 0.62},${y + h + 6}Z`, g) + s1(`M${x - 3},${y + 2} C${x - 3},${y - 6} ${x + w + 3},${y - 6} ${x + w + 3},${y + 2} V${y + 10} C${x + w + 3},${y + 18} ${x - 3},${y + 18} ${x - 3},${y + 10}Z`, b) + cz(`M${x + w * 0.5},${y - 3} V${y + h + 6}`, 3, S.altin); return k(6, 76, 78, 34, S.a, S.b, S.acikK) + k(14, 38, 62, 32, S.gul, S.gulK, S.gulK) + k(24, 8, 42, 24, S.acikK, S.b, S.a) + s1('M45,4 C36,-6 28,0 45,5 C62,0 54,-6 45,4Z', S.altin); };
const ayna = () => cz('M20,126 L36,96 M68,126 L52,96', 4.4, S.altinK) + s1('M44,4 C70,4 78,34 78,56 C78,84 64,104 44,104 C24,104 10,84 10,56 C10,34 18,4 44,4Z', S.altin) + s1('M44,12 C64,12 70,36 70,56 C70,80 58,96 44,96 C30,96 18,80 18,56 C18,36 24,12 44,12Z', S.a) + `<path d="M28,64 L52,22 M36,76 L62,32" stroke="${S.acik}" stroke-width="4" opacity=".7" stroke-linecap="round"/>` + golgeli('M44,96 C30,96 18,80 18,56 C24,78 40,88 60,86 C56,92 50,96 44,96Z', S.b) + s1('M44,-2 l5,6 l-5,6 l-5,-6Z', S.gul);
const samdan = () => cz('M40,40 V112', 4.6, S.altin) + cz('M14,44 C14,66 40,62 40,72 C40,62 66,66 66,44', 4.2, S.altin) + s1('M22,112 H58 L64,122 H16Z', S.altin) + [[14, 30], [40, 24], [66, 30]].map(([x, y]) => s1(`M${x - 6},${y + 12} h12 l-2,6 h-8Z`, S.altinK) + s1(`M${x - 3.5},${y - 6} h7 v18 h-7Z`, S.acik) + `<path d="M${x},${y - 24} C${x + 7},${y - 14} ${x + 4},${y - 8} ${x},${y - 7} C${x - 4},${y - 8} ${x - 7},${y - 14} ${x},${y - 24}Z" fill="#F4B52F"/><path d="M${x},${y - 17} C${x + 3},${y - 12} ${x + 2},${y - 8} ${x},${y - 8} C${x - 2},${y - 8} ${x - 3},${y - 12} ${x},${y - 17}Z" fill="#FBF7EC"/>`).join('');

/** Uyuyan kâğıt ay. Molada, şehrin üstünde asılıdır. */
const ay = () => `<circle cx="100" cy="100" r="96" fill="#F6D98A" opacity=".12"/><circle cx="100" cy="100" r="84" fill="#F6D98A" opacity=".14"/>` + dr(100, 100, 70, '#EFCB74', 2.4) + golgeli('M100,30 A70,70 0 1 1 60,157 C108,160 146,122 138,76 C134,54 120,38 100,30Z', '#C79A3A') + cz('M62,88 q12,11 25,1 M104,90 q12,11 25,-1', 4, '#6E4F1C') + cz('M64,90 l-5,5 M71,95 l-3,6 M80,95 l1,6 M108,96 l-2,6 M117,97 l1,6 M126,92 l4,5', 2.4, '#6E4F1C') + cz('M97,92 C92,108 90,114 98,117', 3, '#6E4F1C') + cz('M78,130 Q97,143 116,129', 3.6, '#6E4F1C') + `<ellipse cx="66" cy="114" rx="11" ry="7" fill="${C.rose}" opacity=".55" ${cr}/><ellipse cx="128" cy="113" rx="11" ry="7" fill="${C.rose}" opacity=".55" ${cr}/>` + cz('M62,72 q12,-9 24,-3 M106,69 q12,-6 24,4', 2.6, '#6E4F1C');
/** Tiyatro dalgası: kıvrık tepeli kesme dalgalar. 90 birimde bir yinelenir. */
function dalgaK(renk, koyu, kopuk) { let s = ''; for (let i = -1; i < 5; i++) { const x = i * 90; s += `<path d="M${x},40 C${x + 18},44 ${x + 34},34 ${x + 44},18 C${x + 52},4 ${x + 74},4 ${x + 78},18 C${x + 80},27 ${x + 70},31 ${x + 66},24 C${x + 64},34 ${x + 74},42 ${x + 90},40 V120 H${x}Z" fill="${renk}"/>` + `<path d="M${x + 14},58 q18,-9 36,0 q12,6 22,1 M${x + 48},78 q14,-8 30,0 M${x - 8},84 q16,-8 32,0" fill="none" stroke="${koyu}" stroke-width="3.4" stroke-linecap="round"/>` + cz(`M${x + 6},41 C${x + 20},43 ${x + 35},33 ${x + 44.500},18 C${x + 52},4 ${x + 74},4 ${x + 78},18 C${x + 80},27 ${x + 70},31 ${x + 66},24`, 2.4, kopuk); } return s; }

/** Zeminin ön yüzündeki kumaş saçak: geniş, sakin dilimler; uçlarında küçük püsküller. 32 birimde bir yinelenir. */
function sacak(en) {
  let s = '';
  for (let x = 0; x < en; x += 32) s += `<path d="M${x},0 H${x + 32} C${x + 31},12 ${x + 20},15 ${x + 16},15 C${x + 12},15 ${x + 1},12 ${x},0Z" fill="#8A3350"/>` + golgeli(`M${x + 18},1 H${x + 31} C${x + 30},11 ${x + 21},14 ${x + 17},14Z`, KOYU) + `<path d="M${x},0 C${x + 1},12 ${x + 12},15 ${x + 16},15 C${x + 20},15 ${x + 31},12 ${x + 32},0" fill="none" stroke="${S.altin}" stroke-width="1.5"/><path d="M${x + 16},15 v5" stroke="${S.altin}" stroke-width="2.6" stroke-linecap="round"/>`;
  return s;
}
/** Önden geçen koyu siluet: püsküllü kordon. */
const puskul = () => { const k = '#072A2B'; return `<g fill="${k}"><path d="M0,0 C30,70 90,70 120,0 H112 C86,58 34,58 8,0Z"/><circle cx="60" cy="58" r="8"/><path d="M50,66 H70 L76,112 H44Z"/></g><path d="M52,74 L48,108 M58,74 L57,110 M64,74 L65,110 M69,74 L73,108" stroke="#0F4745" stroke-width="1.6" fill="none"/>`; };

// Arka plan ışınları üç duyguda: ipek (yeşil), gece (lacivert) ve kaçış (şarap)
function isinlar3(taban, isin, dip) { let s = R(0, 0, EN_ARKA, 330, taban); for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 1.1 - 0.15, q = (t) => [450 + cos(t) * 1100, -60 + sin(t) * 900]; s += F(`M450,-60 L${q(a)} L${q(a + 0.07)}Z`, isin); } return s + `<defs><linearGradient id="dip" x1="0" y1="0" x2="0" y2="1"><stop offset=".3" stop-color="${dip}" stop-opacity="0"/><stop offset="1" stop-color="${dip}" stop-opacity=".9"/></linearGradient></defs><rect width="${EN_ARKA}" height="330" fill="url(#dip)"/>`; }
const kararti = () => `<defs><radialGradient id="kr" cx=".5" cy=".46" r=".72"><stop offset=".55" stop-color="#041C1E" stop-opacity="0"/><stop offset="1" stop-color="#041C1E" stop-opacity=".62"/></radialGradient></defs><rect width="200" height="100" fill="url(#kr)"/>`;
const irisK = () => `<path d="M0,0 H128 V128 H0Z M64,1 A63,63 0 1 0 64.010,1Z" fill="${C.navy}" fill-rule="evenodd"/>`;
/** Baskı dokusu: kâğıdın pürüzünden mürekkep tutmamış noktalar. Döşenebilir. */
const doku = () => `<filter id="dk" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".5" numOctaves="3" seed="11" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .98  0 0 0 0 .95  0 0 0 0 .86  0 0 0 -9 4.1"/></filter><filter id="dk2" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".42" numOctaves="3" seed="23" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .02  0 0 0 0 .08  0 0 0 0 .1  0 0 0 -9 4.1"/></filter><rect width="128" height="128" filter="url(#dk)" opacity=".34"/><rect width="128" height="128" filter="url(#dk2)" opacity=".5"/>`;

const SUS = {
  saat: [70, 78, saat()], para: [48, 48, para()], semsiye: [120, 100, semsiye()], kafes: [80, 100, kafes()], hilal: [90, 104, hilal()], kagitBulut: [112, 62, kagitBulut()], anahtar: [40, 82, anahtar()], kagitKart: [54, 76, kagitKart()],
  cay: [90, 96, `<g transform="translate(1,2)">${cay()}</g>`], simit: [62, 62, simit()], nazar: [54, 56, nazar()], cezve: [96, 74, `<g transform="translate(0,4)">${cezve()}</g>`],
  yildizB: [56, 56, katliYildiz(28, 29, 25, S.altin, S.altinK)], yildizK: [36, 36, katliYildiz(18, 19, 15, S.acik, S.acikK)],
  gramofon: [104, 126, gramofon()], kutular: [92, 122, `<g transform="translate(1,8)">${kutular()}</g>`], ayna: [88, 132, `<g transform="translate(0,4)">${ayna()}</g>`], samdan: [80, 126, samdan()],
  ay: [200, 200, ay()], sacak: [128, 22, sacak(128)], puskul: [120, 116, puskul()], iris: [128, 128, irisK()],
  yerGolge: [60, 10, `<ellipse cx="30" cy="5" rx="29" ry="4.4" fill="${C.navy}" opacity=".5"/>`], toz: [8, 8, `<circle cx="4" cy="4" r="2.6" fill="#F6D98A" opacity=".8"/>`],
};
/** Bölüm sonu afişi: Mualla şapkanın içinden çıkar; bir kenarda Paşa, öbüründe çay. */
const yildiz = (x, y, r, renk, a = 0) => `<path d="M${Array.from({ length: 10 }, (_, n) => { const q = a - Math.PI / 2 + (n * Math.PI) / 5, u = n % 2 ? r * 0.44 : r; return `${(x + Math.cos(q) * u).toFixed(1)},${(y + Math.sin(q) * u).toFixed(1)}`; }).join(' L')}Z" fill="${renk}" stroke="${C.navy}" stroke-width="1.8" stroke-linejoin="round"/>`;
function afis() {
  const o = 296, poz = { ...CANLI.DUR(0), yarim: true, yuz: CANLI.YUZ.goz, bas: -6, k: [-14, -26], k2: [18, -10], bag: [-122, 34], aB: { e: [-78, 14], h: [-130, -64], r: -40, o: 0 }, aF: { e: [76, 2], h: [118, -62], r: 38, o: 1 } };
  let s = R(0, 0, 300, 420, C.navy) + '<clipPath id="a"><rect x="9" y="9" width="282" height="402"/></clipPath><clipPath id="agiz"><path d="M0,0 H300 V' + o + ' H209 A59,10 0 0 1 91,' + o + ' H0Z"/></clipPath><g clip-path="url(#a)">' + R(0, 0, 300, 420, C.bg);
  for (let i = 0; i < 20; i++) { const a = (i / 20) * TAU, q = (t) => [150 + cos(t) * 420, 250 + sin(t) * 420]; s += F(`M150,250 L${q(a)} L${q(a + 0.157)}Z`, C.g1); }
  s += R(0, 9, 300, 78, C.roseD) + R(0, 85, 300, 3, C.navy) + `<circle cx="150" cy="214" r="104" fill="${C.saf}" stroke="${C.navy}" stroke-width="3"/>`;
  s += K(T(150, o, 1.02, hat(true)));
  const yelpaze = K([[-48, 'k'], [-22, 'h'], [4, 'k']].map(([a, r]) => `<g transform="translate(71,212) rotate(${a}) translate(0,-30)">${T(0, 0, 0.37, card(0, 0, 118, 176, 0, r))}</g>`).join(''));
  s += `<g clip-path="url(#agiz)">${yelpaze}${K(T(150, 314, 0.52, M2(poz)))}</g>`;
  s += K(T(105, o - 57, 0.8, pasaCiz(0, -8).replace(' filter="url(#kagitK)"', ''), -1)) + K(T(193, o - 52, 0.64, cay()));
  s += K(yildiz(246, 160, 13, C.milk, 0.2) + yildiz(268, 196, 8, C.rose, 0.5) + yildiz(219, 128, 8, C.rose, -0.2));
  return s + '</g>' + yaz('MUHTEŞEM', 150, 21, 22, C.milk) + yaz('MUALLA', 150, 50, 30, C.saf) + `<rect x="5" y="5" width="290" height="410" fill="none" stroke="${C.saf}" stroke-width="2"/>`;
}
const SUS_BUYUK = { afis: [300, 420, afis(), 2.4],
  gokGece: [EN_ARKA, 330, isinlar3('#0E4652', '#0C3E4A', '#06222C'), 2], gokKacis: [EN_ARKA, 330, isinlar3('#4E1A36', '#59203E', '#200A22'), 2],
  dalga1: [360, 120, dalgaK('#1F7770', '#155E59', '#63B3A6'), 2, 0.92], dalga2: [360, 120, dalgaK('#125650', '#0D4340', '#2F8278'), 2, 0.92], kararti: [200, 100, kararti(), 1, 0.9], doku: [128, 128, doku(), 2, 0.6],
};
