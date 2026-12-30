// Bölümlerin müziği ve sesleri (1. bölüm burada, ötekiler beste2.mjs ve sonrasında): node araclar/ses/beste.mjs [parça]
// Parça verilmezse hepsini ayrı işlemlerde aynı anda üretir.
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as hesap from './calgi.mjs';
import { bolum2, SURE2, sesler2 } from './beste2.mjs';
import { bolum3, SURE3, sesler3 } from './beste3.mjs';
import { bolum4, SURE4, SURE4D, SURE4K, sesler4 } from './beste4.mjs';
import { bolum5, SURE5, SURE5K, sesler5 } from './beste5.mjs';
import { bolum6, SURE6, SURE6K, sesler6 } from './beste6.mjs';
import { bolum7, SURE7, SURE7K, sesler7 } from './beste7.mjs';
import { bolum8, SURE8, SURE8K, sesler8 } from './beste8.mjs';
import { bolum9, SURE9, SURE9K, sesler9 } from './beste9.mjs';
import { bolum10, SURE10, SURE10K, sesler10 } from './beste10.mjs';
import { bolum11, SURE11, sesler11 } from './beste11.mjs';
import { bolum12, SURE12, SURE12K, sesler12 } from './beste12.mjs';
import { bolum0, SURE0 } from './beste0.mjs';
import { bitis13, bolum13, SURE13, SURE13S, sesler13 } from './beste13.mjs';
import { giris, SUREG } from './giris.mjs';
import * as ornek from './ornek.mjs';

const burasi = path.dirname(fileURLToPath(import.meta.url)), hedef = path.resolve(burasi, '../../.gecici/ses'), yayin = path.resolve(burasi, '../../public/ses');
// Ezgi çalgıları gerçek kayıtlardan, vurmalılar ve efektler hesapla.
const c = { ...hesap, ...ornek }, { Kayit, HZ } = c;

// --- Beste: hicaz makamı havasında swing. 24 ölçü: A, B, A'. ---
const HIZ = 126, VURUS = 60 / HIZ, OLCU = 24, SURE = OLCU * 4 * VURUS;
const AD = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const n = (s) => { const m = /^([A-G])([#b]?)(\d)$/.exec(s); return 12 * (+m[3] + 1) + AD[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); };
/** "A4:.5 Bb4:.5 r:1" biçimindeki ezgiyi [vuruş, nota, süre] listesine çevirir. */
const ezgi = (s, bas = 0) => { let t = bas; return s.trim().split(/\s+/).flatMap((p) => { const [a, d] = p.split(':'), v = +d, r = a === 'r' ? [] : [[t, n(a), v]]; t += v; return r; }); };
/** Sekizlikleri salla: vuruşun ikinci yarısı biraz geç gelir. */
const salla = (v) => { const k = Math.floor(v), f = v - k; return (k + (f < 0.5 ? f * 1.24 : 0.62 + (f - 0.5) * 0.76)) * VURUS; };

const A1 = `A4:.5 Bb4:.5 A4:.5 F#4:1 r:.5 D5:1  C5:.5 Bb4:.5 A4:.5 G4:.5 F#4:1.5 r:.5  G4:.5 A4:.5 Bb4:.5 G4:1 r:.5 Eb5:1  D5:.5 C5:.5 Bb4:.5 A4:.5 A4:1.5 r:.5
  Bb4:.5 C5:.5 D5:1 Bb4:.5 G4:.5 r:1  C5:.5 Bb4:.5 A4:.5 G4:.5 Eb5:1 D5:.5 C5:.5  Bb4:.5 A4:.5 G4:.5 F#4:.5 Eb4:.5 F#4:.5 A4:1 `;
const EZGI_A = ezgi(`${A1} D4:1 r:.5 A4:.5 D5:1 r:1`), EZGI_A2 = ezgi(`${A1} D4:.5 F#4:.5 A4:.5 D5:1 r:1.5`, 64);
const EZGI_B = ezgi(`D5:1.5 Bb4:.5 G4:1 D5:1  Eb5:.5 D5:.5 C5:.5 Bb4:.5 A4:1 r:1  Eb5:1.5 C5:.5 G4:1 Eb5:1  F5:.5 Eb5:.5 D5:.5 C5:.5 A4:1 r:1
  D5:.5 F5:.5 r:.5 D5:.5 Bb4:1 F4:1  G4:.5 Bb4:.5 r:.5 Eb5:1.5 D5:.5 C5:.5  C5:.5 Bb4:.5 A4:.5 G4:.5 F#4:.5 G4:.5 A4:.5 Bb4:.5  A4:2 r:.5 A4:.5 Bb4:.5 C5:.5`, 32);
const AKOR = { D: ['D2', 'A2', ['F#3', 'C4', 'D4']], Eb: ['Eb2', 'Bb2', ['G3', 'Bb3', 'Eb4']], Gm: ['G2', 'D2', ['G3', 'Bb3', 'D4']], Cm: ['C2', 'G2', ['G3', 'C4', 'Eb4']], F7: ['F2', 'C2', ['A3', 'C4', 'Eb4']], Bb: ['Bb2', 'F2', ['F3', 'Bb3', 'D4']], D7: ['D2', 'A2', ['F#3', 'A3', 'C4']] };
const SIRA = 'D D Eb D Gm Cm D D  Gm Gm Cm F7 Bb Eb Cm D7  D D Eb D Gm Cm D D'.split(/\s+/);

/** Kusursuz makine vuruşu yerine insan eli: küçük zaman ve güç oynamaları. */
const el = (sn, pay = 0.008) => sn + c.rasgele() * pay;
const guc = (v, pay = 0.1) => v * (1 + c.rasgele() * pay);
/** Klarnet cümlesi: bağlı çalar, uzun notaya alttan ya da üstten küçük bir süsle girer. */
function klarnetCal(k, notalar, kaydir, g, yer) {
  for (const [t, m, d] of notalar) {
    const uzun = d >= 1, bas = el(salla(t), 0.009) + (uzun ? 0.012 : 0), yuk = 0.72 + 0.28 * Math.sin((Math.PI * (t % 8)) / 8);
    if (uzun) k.ekle(c.klarnet(m + kaydir + 1, 0.05, 0.5), bas - 0.055, g * 0.7, yer);
    k.ekle(c.klarnet(m + kaydir, d * VURUS * (uzun ? 0.94 : 0.86), guc(uzun ? 0.95 : 0.74) * yuk, uzun ? -0.7 : 0), bas, g, yer);
  }
}
function sakin(k) {
  klarnetCal(k, EZGI_A, -12, 0.78, -0.12); klarnetCal(k, EZGI_A2, -12, 0.74, -0.12);
  for (const [t, m, d] of EZGI_A2) if (t >= 80) k.ekle(c.keman(m, d * VURUS * 0.95, guc(0.8), d >= 1 ? -0.8 : 0), el(salla(t), 0.012), 0.4, 0.3); // son sekiz vuruşta keman klarnete katılır
  for (const [t, m, d] of EZGI_B) { const b = el(salla(t), 0.012); k.ekle(c.keman(m, d * VURUS * 0.97, guc(d >= 1 ? 1 : 0.8), d >= 1 ? -0.9 : -0.25), b, 0.66, 0.2); k.ekle(c.kanun(m - 12, d * VURUS, guc(0.7)), b, 0.5, -0.3); if (d >= 1) k.ekle(c.kanun(m - 12, 0.2, 0.5), b + VURUS * 0.5, 0.6, 0.28); }
  // B bölümünde klarnet geride uzun seslerle kalır, bölüm geçişlerini arp bağlar.
  SIRA.slice(8, 16).forEach((a, i) => k.ekle(c.klarnet(n(AKOR[a][2][1]), VURUS * 3.4, 0.45), el(salla(32 + i * 4)), 0.42, -0.3));
  for (const b of [30.5, 62.5, 94.5]) ['A3', 'C4', 'D4', 'F#4', 'A4', 'C5'].forEach((m, j) => k.ekle(c.kanun(n(m), 0.5, 0.5 + j * 0.05), (b + j / 4) * VURUS, 0.5, 0.3));
  SIRA.forEach((a, i) => {
    const [kok, bes, us] = AKOR[a], b = i * 4;
    k.ekle(c.bas(n(kok) + 12, VURUS * 0.95, guc(1)), el(salla(b)), 0.72); k.ekle(c.bas(n(bes) + (n(bes) < 40 ? 12 : 0), VURUS * 0.85, guc(0.85)), el(salla(b + 2)), 0.68);
    if (i % 2) k.ekle(c.bas(n(AKOR[SIRA[(i + 1) % 24]][0]) + 11, VURUS * 0.45, 0.65), el(salla(b + 3.5)), 0.6);
    for (const v of [1, 3]) { const y = guc(0.75, 0.2); us.forEach((m, j) => k.ekle(c.piyano(n(m) - (j === 2 && i % 2 ? 12 : 0), VURUS * 0.38, y), el(salla(b + v)) + j * 0.009, 0.3, 0.22)); }
    if (i >= 8 && i < 16) us.forEach((m) => k.ekle(c.akordeon(n(m), VURUS * 3.7, 0.55), salla(b), 0.15, -0.4));
    for (let v = 0; v < 4; v++) { k.ekle(c.firca(0.24, guc(v % 2 ? 0.9 : 0.45, 0.25)), el(salla(b + v)), 0.4, -0.3); if (v % 2) k.ekle(c.firca(0.07, guc(0.3, 0.4)), el(salla(b + v + 0.5)), 0.4, -0.3); }
    k.ekle(c.dum(guc(0.45)), el(salla(b)), 0.5); k.ekle(c.tek(guc(0.22, 0.3), 0.8), el(salla(b + 1)), 0.42, 0.15); if (i % 4 !== 1) k.ekle(c.dum(0.3), el(salla(b + 2.5)), 0.5); k.ekle(c.tek(guc(0.24, 0.3), 0.85), el(salla(b + 3)), 0.42, 0.15);
  });
}
// Eldiven yakında: kromatik sürünen baslar, aynı temponun üstünde kendi motifi.
const SINSI = ezgi('D3:.5 r:.5 Eb3:.5 r:.5 E3:.5 Eb3:.5 D3:.5 r:.5  D3:.5 r:.5 Eb3:.5 r:.5 G#3:1 G3:.5 r:.5  Eb3:.5 r:.5 E3:.5 r:.5 F3:.5 E3:.5 Eb3:.5 r:.5  D3:.5 C#3:.5 D3:.5 Eb3:.5 D3:1 r:1');
function eldiven(k) {
  for (let p = 0; p < 6; p++) {
    for (const [t, m, d] of SINSI) { const b = el(salla(t + p * 16), 0.012); k.ekle(c.fagot(m, d * VURUS * 0.62, guc(0.95), d >= 1 ? -1.5 : 0), b, 0.62, 0.1); if (t % 4 === 0) k.ekle(c.bas(m, d * VURUS * 0.7, 0.8), b, 0.45, 0); }
    // Üstte giderek yükselen keman sorusu
    if (p % 2) for (const [t, m, d] of ezgi('D4:.5 Eb4:.5 F#4:1.5 r:1.5  D4:.5 Eb4:.5 G4:1.5 r:1.5  Eb4:.5 F#4:.5 A4:1.5 r:1.5  Bb4:.5 A4:.5 G#4:2.5')) k.ekle(c.keman(m, d * VURUS * 0.92, guc(0.9), -0.6), el(salla(t + p * 16), 0.012), 0.5, 0.3);
    [['D3', 'Ab3', 'C4'], ['D3', 'G#3', 'B3'], ['Eb3', 'A3', 'C4'], ['D3', 'Ab3', 'Eb4']].forEach((us, i) => us.forEach((m, j) => k.ekle(c.yayli(n(m), VURUS * 4, 0.7 + 0.3 * (p % 2), 8.6 + j * 0.5), (p * 4 + i) * 4 * VURUS, 0.32, j * 0.45 - 0.45)));
    for (let i = 0; i < 4; i++) { k.ekle(c.timpani(n('D2'), guc(0.7)), el(salla(p * 16 + i * 4)), 0.45); k.ekle(c.timpani(n('D2'), guc(0.45)), el(salla(p * 16 + i * 4 + 0.5)), 0.4); }
  }
}
// Kaçış: tek başına ayakta duran bir galop. Ezgisi ana ezginin ilk üç notasından doğar.
const G1 = 'A4:.25 Bb4:.25 A4:.25 F#4:.25 D4:.5 A4:.5 D5:.5 C5:.25 Bb4:.25 A4:.5 F#4:.5';
const G2 = 'G4:.25 A4:.25 Bb4:.25 G4:.25 Eb4:.5 Bb4:.5 Eb5:.5 D5:.25 C5:.25 Bb4:.5 G4:.5';
const G3 = 'D5:.25 Eb5:.25 D5:.25 C5:.25 Bb4:.25 C5:.25 Bb4:.25 A4:.25 G4:.25 A4:.25 Bb4:.25 C5:.25 D5:.5 G4:.5';
const G4 = 'Bb4:.25 A4:.25 G4:.25 F#4:.25 Eb4:.25 F#4:.25 G4:.25 A4:.25 D4:.5 D5:.5 D4:.5 r:.5';
const GALOP = ezgi([G1, G1, G2, G4, G3, G3, G2, G4].join(' ')), GALOP_AKOR = ['D', 'D', 'Eb', 'D', 'Gm', 'Gm', 'Eb', 'D'];
function kacis(k) {
  for (let p = 0; p < 3; p++) {
    const b0 = p * 32;
    for (const [t, m, d] of GALOP) { const b = el((b0 + t) * VURUS, 0.005); if (p !== 1) k.ekle(c.klarnet(m, d * VURUS * 0.78, guc(0.8)), b, 0.62, -0.2); if (p || t % 1 === 0) k.ekle(c.ksilofon(m, guc(p === 1 ? 0.95 : 0.5)), b, 0.3, 0.3); if (p === 1 && d >= 0.5) k.ekle(c.keman(m, d * VURUS * 0.85, guc(0.9)), b, 0.5, 0.1); if (p === 1 && d > 0.25) k.ekle(c.kanun(m - 12, d * VURUS, guc(0.9)), b, 0.6, -0.2); }
    GALOP_AKOR.forEach((a, i) => {
      const [kok, bes, us] = AKOR[a], b = b0 + i * 4;
      for (let v = 0; v < 4; v++) {
        k.ekle(c.bas(v % 2 ? n(bes) + (n(bes) < 40 ? 12 : 0) : n(kok) + 12, VURUS * 0.4, guc(1)), (b + v) * VURUS, 0.72);
        us.forEach((m, j) => k.ekle(c.piyano(n(m), VURUS * 0.2, guc(0.75)), el((b + v + 0.5) * VURUS, 0.004) + j * 0.004, 0.27, 0.15));
        k.ekle(c.dum(guc(0.7)), (b + v) * VURUS, 0.5); k.ekle(c.firca(0.09, guc(0.8)), (b + v + 0.5) * VURUS, 0.5, -0.3); k.ekle(c.tek(guc(0.24, 0.3), 0.75), (b + v + 0.75) * VURUS, 0.4, 0.2);
      }
      if (i % 4 === 3) us.forEach((m, j) => { k.ekle(c.pirinc(n(m), 0.12, 0.9), (b + 2) * VURUS, 0.2, j * 0.3 - 0.3); k.ekle(c.pirinc(n(m), 0.2, 1), (b + 3) * VURUS, 0.22, j * 0.3 - 0.3); });
    });
  }
}
// Açılış: aynı ezgi, yavaş, müzik kutusunda.
const ACILIS_VURUS = 60 / 84;
function acilis(k) {
  for (const [t, m, d] of EZGI_A) k.ekle(c.kutu(m, d >= 1 ? 1 : 0.78, 2.2), el(t * ACILIS_VURUS, 0.014), 0.6, 0.15);
  SIRA.slice(0, 8).forEach((a, i) => { const [kok, , us] = AKOR[a]; k.ekle(c.kutu(n(kok) + 24, 0.8, 2.4), i * 4 * ACILIS_VURUS, 0.42, -0.2); us.forEach((m, j) => { k.ekle(c.kutu(n(m) + 12, 0.5), (i * 4 + 1 + j * 0.5) * ACILIS_VURUS, 0.36, -0.1); if (j !== 1) k.ekle(c.kanun(n(m), ACILIS_VURUS * 2, 0.4), el((i * 4 + 2 + j * 0.5) * ACILIS_VURUS, 0.014), 0.34, 0.3); }); });
}
function bitis(k) {
  const v = 60 / 138; let t = 0;
  for (const [m, d] of [['D5', 0.5], ['F#5', 0.5], ['A5', 0.5], ['Bb5', 0.5], ['A5', 0.5], ['F#5', 0.5], ['G5', 0.5], ['A5', 0.5], ['D6', 3]]) { k.ekle(c.klarnet(n(m), d * v * 0.85, 1, d > 1 ? -2 : 0), t * v, 0.5, -0.1); k.ekle(c.kanun(n(m), d * v, 1), t * v, 0.45, 0.3); t += d; }
  for (const [b, a] of [[0, 'D'], [1, 'D'], [2, 'Eb'], [3, 'Cm'], [4, 'D']]) { const [kok, , us] = AKOR[a], uz = b === 4 ? 1.6 : 0.2; us.forEach((m, j) => { k.ekle(c.pirinc(n(m), uz, 1), b * v, 0.24, j * 0.35 - 0.35); k.ekle(c.piyano(n(m), uz, 1), b * v, 0.3, 0.2); }); k.ekle(c.bas(n(kok) + 12, uz, 1), b * v, 0.8); k.ekle(c.dum(1), b * v, 0.6); }
  for (let i = 0; i < 14; i++) k.ekle(c.tek(0.4 + i * 0.03), (4 + i / 8) * v, 0.4, 0.2);
  k.ekle(c.alkis(4.7, 3), 1.4, 0.4);
}

const TEK = (sn, fn, y = 0.1) => ({ sn, fn, y });
const SESLER = {
  zipla: TEK(0.2, (k) => { k.ekle(c.supurme(250, 430, 0.09, 0.4), 0); k.ekle(c.hisirti(0.12, 700, 1800, 0.25), 0); }),
  indi: TEK(0.2, (k) => { k.ekle(c.supurme(150, 70, 0.08, 0.6), 0); k.ekle(c.hisirti(0.07, 900, 300, 0.35), 0); }),
  at: TEK(0.4, (k) => { k.ekle(c.hisirti(0.3, 500, 2600, 1.1, 2), 0); k.ekle(c.kanun(n('A4'), 0.05, 0.5), 0); k.ekle(c.kanun(n('D5'), 0.1, 0.6), 0.06); }),
  cik: TEK(0.9, (k) => { k.ekle(c.supurme(260, 950, 0.055, 1.1, 0.7), 0); k.ekle(c.hisirti(0.06, 1200, 400, 1.2), 0.03); [['D5', 0.05], ['F#5', 0.1], ['A5', 0.15], ['D6', 0.2]].forEach(([m, t]) => k.ekle(c.kutu(n(m), 0.75, 0.6), t, 0.6)); }, 0.25),
  sapkaKondu: TEK(0.25, (k) => { k.ekle(c.supurme(230, 120, 0.06, 0.8), 0); k.ekle(c.tek(0.35, 0.6), 0); }),
  sapkaSekti: TEK(0.2, (k) => k.ekle(c.tek(0.5, 0.8), 0)),
  sapkaDondu: TEK(0.4, (k) => { k.ekle(c.hisirti(0.22, 1800, 500, 0.8), 0); k.ekle(c.kanun(n('D5'), 0.05, 0.5), 0.14); k.ekle(c.kanun(n('A4'), 0.1, 0.5), 0.2); }),
  harf: TEK(1.3, (k) => ['A5', 'D6', 'F#6'].forEach((m, i) => k.ekle(c.kutu(n(m), 0.9, 1), i * 0.07, 0.75)), 0.3),
  bayrak: TEK(1.1, (k) => { k.ekle(c.tek(0.6, 0.5), 0); ['D4', 'F#4', 'A4', 'D5'].forEach((m, i) => k.ekle(c.kanun(n(m), 0.5, 0.8), 0.06 + i * 0.045, 0.6)); }, 0.3),
  golge: TEK(0.9, (k) => { k.ekle(c.yayli(n('D3'), 0.6, 1, 13), 0, 0.9); k.ekle(c.yayli(n('Eb3'), 0.6, 0.9, 14), 0, 0.8); k.ekle(c.timpani(n('D2'), 0.6), 0, 0.7); }, 0.2),
  adim: TEK(0.12, (k) => { k.ekle(c.supurme(190, 95, 0.045, 0.5), 0); k.ekle(c.hisirti(0.05, 1500, 500, 0.4), 0); }),
  elIndi: TEK(0.8, (k) => { k.ekle(c.supurme(120, 38, 0.32, 1.3, 0.6), 0); k.ekle(c.timpani(n('D2'), 1), 0, 0.9); k.ekle(c.dum(1.4), 0.01); k.ekle(c.hisirti(0.25, 300, 1200, 1), 0); }, 0.2),
  elBuldu: TEK(1.0, (k) => { k.ekle(c.supurme(120, 38, 0.3, 1.2, 0.6), 0); k.ekle(c.timpani(n('D2'), 0.9), 0, 0.8); k.ekle(c.dum(1.2), 0); k.ekle(c.hisirti(0.18, 1500, 800, 0.7), 0.12); k.ekle(c.hisirti(0.18, 900, 1700, 0.7), 0.32); k.ekle(c.fagot(n('A2'), 0.12, 1), 0.5); k.ekle(c.fagot(n('D3'), 0.2, 1, -2), 0.66); }, 0.15),
  irkildi: TEK(0.6, (k) => { k.ekle(c.fagot(n('D4'), 0.2, 1.1, -10), 0); k.ekle(c.hisirti(0.35, 600, 3200, 1), 0.08); }, 0.15),
  oyalandi: TEK(0.7, (k) => { k.ekle(c.dum(1), 0); k.ekle(c.fagot(n('F#3'), 0.12, 1), 0.2); k.ekle(c.fagot(n('Eb3'), 0.22, 1), 0.36); }, 0.15),
  yakalandi: TEK(2.4, (k) => { k.ekle(c.supurme(300, 1500, 0.3, 0.6), 0); k.ekle(c.alkis(2.3, 2), 0.3, 0.5); [['A4', 0.3], ['F#4', 0.48], ['D4', 0.66]].forEach(([m, t]) => k.ekle(c.fagot(n(m), 0.14, 0.7), t)); }, 0.25),
  dustu: TEK(0.9, (k) => { k.ekle(c.supurme(1250, 240, 0.62, 0.42, 1.3), 0); k.ekle(c.dum(0.8), 0.64); }, 0.2),
  dogdu: TEK(0.5, (k) => { k.ekle(c.kanun(n('D4'), 0.1, 0.8), 0); k.ekle(c.kanun(n('A4'), 0.2, 0.8), 0.09); }, 0.2),
  kovala: TEK(1.4, (k) => { ['D3', 'Eb3', 'F#3', 'A3'].forEach((m, i) => k.ekle(c.pirinc(n(m), 0.7, 1.2), i * 0.03, 0.4, i * 0.3 - 0.4)); for (let i = 0; i < 16; i++) k.ekle(c.timpani(n('D2'), 0.25 + i * 0.05), i * 0.045, 0.5); }, 0.25),
  alkis: TEK(3.7, (k) => k.ekle(c.alkis(3.6, 1), 0, 0.9), 0.12),
  sahne: TEK(0.5, (k) => { k.ekle(c.tek(0.8, 0.45), 0); k.ekle(c.supurme(90, 60, 0.2, 0.7), 0); }, 0.3),
  ...sesler2({ c, n, TEK }), ...sesler3({ c, n, TEK }), ...sesler4({ c, n, TEK }), ...sesler5({ c, n, TEK }), ...sesler6({ c, n, TEK }), ...sesler7({ c, n, TEK }), ...sesler8({ c, n, TEK }), ...sesler9({ c, n, TEK }), ...sesler10({ c, n, TEK }), ...sesler11({ c, n, TEK }), ...sesler12({ c, n, TEK }), ...sesler13({ c, n, TEK, ezgi }),
};

const PARCA = {
  sakin: [SURE, sakin, 0.16], eldiven: [SURE, eldiven, 0.2], kacis: [SURE, kacis, 0.12], acilis: [32 * ACILIS_VURUS, acilis, 0.34], bitis: [6.2, bitis, 0.22], ...bitis13({ c, n, ezgi }),
  ...bolum0({ c, n, ezgi, el, guc }), ...bolum2({ c, n, ezgi, el, guc }), ...bolum3({ c, n, ezgi, el, guc }), ...bolum4({ c, n, ezgi, el, guc }), ...bolum5({ c, n, ezgi, el, guc }), ...bolum6({ c, n, ezgi, el, guc }), ...bolum7({ c, n, ezgi, el, guc }), ...bolum8({ c, n, ezgi, el, guc }), ...bolum9({ c, n, ezgi, el, guc }), ...bolum10({ c, n, ezgi, el, guc }), ...bolum11({ c, n, ezgi, el, guc }), ...bolum12({ c, n, ezgi, el, guc }), ...bolum13({ c, n, ezgi, el, guc }), ...giris({ c, n, ezgi, el, guc }),
};
/** Bir kez çalınan parçalar; 'bitis' efektlerle, son bölümünkiler o bölümle birlikte iner. */
const TEKLER = ['bitis', 'zafer13', 'son13', 'soz13', 'alkisBuyur13'];
const PAKET = { giris: ['giris'], acilis: ['acilis'], muzik0: ['f_canli', 'f_huzun', 'f_renk', 'f_film'], muzik: ['sakin', 'eldiven', 'kacis'], muzik2: ['sakin2', 'eldiven2', 'kacis2'], muzik3: ['sakin3', 'eldiven3', 'kacis3'], muzik4: ['sakin4', 'eldiven4', 'kacis4'], muzik5: ['sakin5', 'eldiven5', 'kacis5'], muzik6: ['sakin6', 'eldiven6', 'kacis6'], muzik7: ['sakin7', 'eldiven7', 'kacis7'], muzik8: ['sakin8', 'eldiven8', 'kacis8'], muzik9: ['sakin9', 'eldiven9', 'kacis9'], muzik10: ['sakin10', 'eldiven10', 'kacis10'], muzik11: ['sakin11', 'eldiven11', 'kacis11'], muzik12: ['sakin12', 'eldiven12', 'kacis12'], muzik13: ['v_kutu', 'v_vapur', 'v_tram', 'v_kiz', 'v_pasa', 'v_el', 'v_kosu'], muzik13s: ['s_kutu', 's_vapur', 's_tram', 's_kiz', 's_pasa', 's_el'], ek13: ['zafer13', 'son13', 'soz13', 'alkisBuyur13'] }, DONGU = new Set(Object.values(PAKET).flat().filter((a) => !TEKLER.includes(a)));
const PAY = 0.12; // döngünün başına ve sonuna eklenen, dikişi gizleyen pay

function yaz(ad, k, hedefTepe, bit) {
  let tepe = 0; for (const x of [k.sol, k.sag]) for (const y of x) tepe = Math.max(tepe, Math.abs(y));
  const g = hedefTepe / (tepe || 1), b = Buffer.alloc(k.sol.length * 4);
  for (let i = 0; i < k.sol.length; i++) { b.writeInt16LE(Math.round(Math.tanh(k.sol[i] * g * 1.15) * 30000), i * 4); b.writeInt16LE(Math.round(Math.tanh(k.sag[i] * g * 1.15) * 30000), i * 4 + 2); }
  const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-f', 's16le', '-ar', `${HZ}`, '-ac', '2', '-i', '-', ...(bit < 130 ? ['-ac', '1'] : []), '-c:a', 'libmp3lame', '-b:a', `${bit}k`, path.join(hedef, `${ad}.mp3`)], { input: b });
  if (r.status) throw new Error(r.stderr.toString());
}
function uret(ad) {
  if (ad === 'sesler') { for (const [a, s] of Object.entries(SESLER)) { const k = new Kayit(s.sn + 0.25); s.fn(k); yaz(a, c.yanki(k, s.y), 0.8, 128); } return; }
  const [sn, fn, y] = PARCA[ad];
  let k = new Kayit(DONGU.has(ad) ? sn + 3 : sn); fn(k); k = c.yanki(k, y);
  if (!TEKLER.includes(ad)) k = c.plak(k, sn); else k = c.plak(k);
  if (DONGU.has(ad)) { // kuyruğu başa sar, iki uca pay ekle
    const N = Math.round(sn * HZ), p = Math.round(PAY * HZ), son = new Kayit((N + 2 * p) / HZ);
    for (const y2 of ['sol', 'sag']) { const x = k[y2]; for (let i = N; i < x.length; i++) x[i - N] += x[i]; for (let i = 0; i < son.n; i++) son[y2][i] = x[(i - p + N) % N]; }
    k = son;
  }
  yaz(ad, k, 0.82, 192);
}

fs.mkdirSync(hedef, { recursive: true }); fs.mkdirSync(yayin, { recursive: true });
if (process.argv[2] === 'muzik') { // node beste.mjs muzik 0: yalnız o bölümün müziği
  const no = process.argv[3], J = path.resolve(burasi, '../../src/ses/parcalar.json'), b = JSON.parse(fs.readFileSync(J, 'utf8')), P = Object.keys(PAKET).filter((p) => new RegExp(`^muzik${no}s?$`).test(p)); await Promise.all(P.flatMap((p) => PAKET[p]).map((a) => new Promise((ok, hata) => spawn(process.execPath, [fileURLToPath(import.meta.url), a], { stdio: 'inherit' }).on('exit', (k) => (k ? hata(new Error(a)) : ok())))));
  for (const p of P) { for (const a of PAKET[p]) b.sure[a] = PARCA[a][0]; b.paket[p] = PAKET[p]; fs.writeFileSync(path.join(yayin, `${p}.json`), JSON.stringify(Object.fromEntries(PAKET[p].map((a) => [a, fs.readFileSync(path.join(hedef, `${a}.mp3`)).toString('base64')])))); console.log(p, (fs.statSync(path.join(yayin, `${p}.json`)).size / 1048576).toFixed(2), 'MB'); } fs.writeFileSync(J, JSON.stringify(b));
} else if (process.argv[2] && process.argv[2] !== 'efekt') uret(process.argv[2]);
else if (process.argv[2]) { // yalnız efektler: müzik yeniden üretilmez
  uret('sesler'); if (process.argv[3] === '13') for (const a of TEKLER.slice(1)) uret(a); const J = path.resolve(burasi, '../../src/ses/parcalar.json'), b = JSON.parse(fs.readFileSync(J, 'utf8')); b.sesler = Object.keys(SESLER);
  if (process.argv[3]) { // node beste.mjs efekt 9: o bölümün müziği de
    const no = process.argv[3], paketler = Object.keys(PAKET).filter((p) => new RegExp(`^muzik${no}s?$`).test(p)), adlar = paketler.flatMap((p) => PAKET[p]); await Promise.all(adlar.map((p) => new Promise((ok, hata) => spawn(process.execPath, [fileURLToPath(import.meta.url), p], { stdio: 'inherit' }).on('exit', (k) => (k ? hata(new Error(p)) : ok())))));
    for (const a of Object.keys(b.sure)) if (!PARCA[a]) delete b.sure[a]; for (const a of adlar) b.sure[a] = PARCA[a][0]; b.paket = PAKET; for (const p of paketler) fs.writeFileSync(path.join(yayin, `${p}.json`), JSON.stringify(Object.fromEntries(PAKET[p].map((a) => [a, fs.readFileSync(path.join(hedef, `${a}.mp3`)).toString('base64')]))));
  }
  if (process.argv[3] === '13') fs.writeFileSync(path.join(yayin, 'ek13.json'), JSON.stringify(Object.fromEntries(PAKET.ek13.map((a) => [a, fs.readFileSync(path.join(hedef, `${a}.mp3`)).toString('base64')]))));
  fs.writeFileSync(J, JSON.stringify(b));
  fs.writeFileSync(path.join(yayin, 'efekt.json'), JSON.stringify(Object.fromEntries([...Object.keys(SESLER), 'bitis'].map((a) => [a, fs.readFileSync(path.join(hedef, `${a}.mp3`)).toString('base64')])))); console.log(Object.keys(SESLER).length, 'efekt');
} else {
  // Parça adı verilirse yalnız o, verilmezse hepsi üretilir; sonra paketlenir.
  await Promise.all([...Object.keys(PARCA), 'sesler'].map((p) => new Promise((ok, no) => spawn(process.execPath, [fileURLToPath(import.meta.url), p], { stdio: 'inherit' }).on('exit', (k) => (k ? no(new Error(`${p} üretilemedi`)) : ok())))));
  fs.writeFileSync(path.resolve(burasi, '../../src/ses/parcalar.json'), JSON.stringify({ pay: PAY, sure: { giris: SUREG, acilis: 32 * ACILIS_VURUS, ...Object.fromEntries(['sakin', 'eldiven', 'kacis'].flatMap((a) => [[a, SURE], [`${a}2`, SURE2], [`${a}3`, SURE3], [`${a}4`, SURE4], [`${a}5`, SURE5], [`${a}6`, SURE6], [`${a}7`, SURE7], [`${a}8`, SURE8], [`${a}9`, SURE9], [`${a}10`, SURE10], [`${a}11`, SURE11], [`${a}12`, SURE12]])), eldiven4: SURE4D, kacis4: SURE4K, kacis5: SURE5K, kacis6: SURE6K, kacis7: SURE7K, kacis8: SURE8K, kacis9: SURE9K, kacis10: SURE10K, kacis12: SURE12K, v_kosu: SURE13, f_canli: SURE0, f_huzun: SURE0, f_renk: SURE0, f_film: SURE0, ...Object.fromEntries(['kutu', 'vapur', 'tram', 'kiz', 'pasa', 'el'].flatMap((a) => [[`v_${a}`, SURE13], [`s_${a}`, SURE13S]])) }, paket: PAKET, sesler: Object.keys(SESLER) }));
  // İndirme yöneticileri .mp3 isteklerini kapıp oyunu sessiz bırakabiliyor; sesler bu yüzden JSON içinde taşınır.
  const paket = (adlar) => JSON.stringify(Object.fromEntries(adlar.map((a) => [a, fs.readFileSync(path.join(hedef, `${a}.mp3`)).toString('base64')])));
  fs.writeFileSync(path.join(yayin, 'efekt.json'), paket([...Object.keys(SESLER), 'bitis'])); for (const [p, adlar] of Object.entries(PAKET)) fs.writeFileSync(path.join(yayin, `${p}.json`), paket(adlar));
  console.log(fs.readdirSync(yayin).map((f) => `${f} ${(fs.statSync(path.join(yayin, f)).size / 1048576).toFixed(2)} MB`).join(', '), 'döngü', SURE.toFixed(2), 'sn');
}
