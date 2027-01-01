// Ana ekrandaki radyo: katedral biçimli, ceviz kaplama; hoparlörün oyması şapkadan çıkan iki kulaktır.
const CV1 = '#9C5A2E', CV2 = '#7B4122', CV3 = '#5A2C1C', CV4 = '#C07A3C', CVK = '#D9A648';
const cevizDamar = (x, y, w, h, n, r) => Array.from({ length: n }, (_, i) => { const v = y + (h * (i + 0.5)) / n, k = ((i * 37) % 11) - 5; return L(`M${x},${v + k} C${x + w * 0.3},${v - 5 + k} ${x + w * 0.6},${v + 7 + k} ${x + w},${v + k * 0.4}`, r, 2, 'opacity=".5"'); }).join('');
const radyoGovde = () => {
  const gov = 'M22,566 V236 C22,78 132,14 240,14 C348,14 458,78 458,236 V566Z';
  let s = `<defs><clipPath id="radyoG"><path d="${gov}"/></clipPath><clipPath id="radyoH"><path d="M104,308 V210 C104,120 172,82 240,82 C308,82 376,120 376,210 V308Z"/></clipPath><radialGradient id="radyoK" cx=".5" cy=".55" r=".62"><stop offset="0" stop-color="#F2C566"/><stop offset=".6" stop-color="${CVK}"/><stop offset="1" stop-color="#A9742E"/></radialGradient></defs>`;
  s += P('M40,566 h56 v20 h-64Z M384,566 h56 l8,20 h-64Z', CV3, 6) + P(gov, CV1, 7) + `<g clip-path="url(#radyoG)">` + F('M22,566 V236 C22,78 132,14 240,14 C160,40 92,110 84,236 V566Z', CV4, 'opacity=".75"') + F('M458,566 V236 C458,78 348,14 240,14 C320,40 388,110 396,236 V566Z', CV2) + F('M458,566 V236 C458,140 420,70 360,40 C410,100 420,170 420,236 V566Z', CV3, cr) + cevizDamar(22, 20, 436, 540, 13, CV2) + '</g>' + L(gov, C.navy, 7);
  s += L('M58,546 V238 C58,104 150,50 240,50 C330,50 422,104 422,238 V546', CVK, 5) + L('M58,546 V238 C58,104 150,50 240,50 C330,50 422,104 422,238 V546', C.navy, 1.6, 'transform="translate(0,5)" opacity=".5"');
  // hoparlör: kumaş ve oyma
  s += P('M92,318 V210 C92,108 166,68 240,68 C314,68 388,108 388,210 V318Z', CV3, 6) + `<g clip-path="url(#radyoH)">` + R(92, 70, 300, 250, 'url(#radyoK)') + `<g opacity=".38">${Array.from({ length: 26 }, (_, i) => L(`M${96 + i * 11.4},70 V320`, '#8A5A22', 1.6)).join('')}${Array.from({ length: 23 }, (_, i) => L(`M96,${76 + i * 11.2} H388`, '#8A5A22', 1.6)).join('')}</g></g>`;
  let oy = ''; for (const a of [-76, -56, -37, 37, 56, 76]) oy += L(`M240,312 L${240 + Math.sin((a * Math.PI) / 180) * 250},${312 - Math.cos((a * Math.PI) / 180) * 250}`, C.navy, 19) ; for (const a of [-76, -56, -37, 37, 56, 76]) oy += L(`M240,312 L${240 + Math.sin((a * Math.PI) / 180) * 250},${312 - Math.cos((a * Math.PI) / 180) * 250}`, CV2, 10);
  s += `<g clip-path="url(#radyoH)">${oy}</g>` + L('M104,308 V210 C104,120 172,82 240,82 C308,82 376,120 376,210 V308Z', C.navy, 5);
  const ku = 'M-15,6 C-34,-50 -28,-118 -3,-152 C22,-118 26,-50 15,6Z', ki = 'M-6,-10 C-16,-50 -13,-96 -2,-122 C10,-96 11,-50 7,-10Z';
  s += G(214, 246, 1, -13, P(ku, CV1, 6) + F(ki, CV4)) + G(268, 246, 1, 13, P(ku, CV1, 6) + F(ki, CV4)) + P('M188,244 C190,262 192,284 188,312 H292 C288,284 290,262 292,244Z', CV2, 6) + P('M190,262 L190,282 C220,290 260,290 290,282 L290,262 C260,270 220,270 190,262Z', CVK, 4) + P('M162,244 C180,232 300,232 318,244 C300,258 180,258 162,244Z', CV1, 6);
  s += P('M80,312 H400 V332 H80Z', CV1, 5) + F('M84,324 H396 V330 H84Z', CV3, cr);
  // kadran yuvası (camı ve ibresi canlı çizilir)
  s += P('M88,478 V446 C88,370 160,346 240,346 C320,346 392,370 392,446 V478Z', CV3, 6);
  for (const x of [88, 392]) s += P(`M${x - 34},520 a34,34 0 1 0 68,0 a34,34 0 1 0 -68,0Z`, CV3, 5);
  return s + P('M178,500 H302 V536 H178Z', CVK, 4.5) + F('M180,526 H300 V534 H180Z', '#A9742E', cr);
};
const radyoDugme = () => `<circle cx="34" cy="34" r="28" fill="${C.saf}" stroke="${C.navy}" stroke-width="5"/>` + F('M34,8 a26,26 0 0 1 0,52 C50,50 50,18 34,8Z', C.safD, cr) + Array.from({ length: 10 }, (_, i) => G(34, 34, 1, i * 36, L('M0,-27 V-21', C.navy, 3))).join('') + L('M34,34 V14', C.navy, 6) + `<circle cx="34" cy="34" r="7" fill="${C.milk}" stroke="${C.navy}" stroke-width="3.500"/>`;
const radyoCiz = () => {
  const yer = (i) => { const x = (i / 14 - 0.5) * 2; return [240 + x * 122, 462 - 84 * Math.sqrt(1 - (x * 0.9) ** 2)]; };
  let s = radyoGovde() + P('M100,468 V446 C100,382 166,358 240,358 C314,358 380,382 380,446 V468Z', '#FFE2A0', 5) + F('M116,452 C122,400 170,374 214,368 C170,390 140,412 132,456Z', '#FFF6DC');
  for (let i = 0; i < 15; i++) { const [x, y] = yer(i); s += L(`M${x},${y - 7} V${y + 7}`, C.navy, i % 7 ? 4 : 7); }
  s += L('M240,466 L286,400', C.navy, 13) + L('M240,466 L286,400', '#E8455A', 7);
  return s + G(88, 520, 1.08, 30, G(-34, -34, 1, 0, radyoDugme())) + G(392, 520, 1.08, -20, G(-34, -34, 1, 0, radyoDugme()));
};
const RADYO_BUYUK = { radyo: [500, 612, `<filter id="radyoKg" x="-10%" y="-10%" width="120%" height="120%"><feMorphology in="SourceAlpha" operator="dilate" radius="9" result="g"/><feFlood flood-color="${C.milk}"/><feComposite in2="g" operator="in" result="k"/><feMerge><feMergeNode in="k"/><feMergeNode in="SourceGraphic"/></feMerge></filter><g transform="translate(10,12)" filter="url(#radyoKg)">${radyoCiz()}</g>`, 0.8] };
