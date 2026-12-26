import * as Phaser from 'phaser';
import type { Dunya } from '../oyun/dunya';
import { calar, Parcaciklar, PX, sinirla } from './ortak';

type Resim = Phaser.GameObjects.Image;
/** yuz: beklerkenki yüzü. git: Mualla bu x'i geçince buraya gelir (verilmezse 210 birim kala). gecit: yolda dalıp çıktığı iki bardak ağzı. */
export interface Durak { x: number; y: number; yuz?: string; git?: number; gecit?: [[number, number], [number, number]] }
export const HANIM = 0.6; // Karo Kızı'nın boyu Mualla'ya yakındır
export const yum = (u: number) => { const q = sinirla(u, 0, 1); return q * q * (3 - 2 * q); };
export const ara = (a: number, b: number, u: number) => a + (b - a) * u;

/** Kumpanya: Paşa yanında uçar, Karo Kızı kart gibi döne döne bir sonraki durağa geçip orada bekler. */
export class Yoldaslar {
  readonly pasa: Resim;
  readonly hanim: Resim;
  readonly sirt: Resim;
  p = { x: 0, y: 0, durdu: 0 };
  h = { x: 0, y: 0, x0: 0, y0: 0, x1: 0, y1: 0, u: 1, sure: 0.8, sevin: 9 };
  private durak = -1;
  /** Paşa öne geçip görüşü kapatmasın diye yükselir. */
  cekil = false;
  /** Bitiş sahnesi ikisini de kendisi oynatır. */
  elle = false;
  constructor(s: Phaser.Scene, private d: Dunya, private parca: Parcaciklar, private duraklar: Durak[]) {
    this.pasa = s.add.image(0, 0, 'dekor', 'pasa0').setScale(PX * 0.6).setDepth(8.8);
    this.hanim = s.add.image(0, 0, 'kule', 'hanim_dur0').setScale(PX * HANIM).setOrigin(66 / 136, 166 / 172).setDepth(8.6);
    this.sirt = s.add.image(0, 0, 'kule', 'isk_sirt').setScale(PX).setDepth(8.6).setVisible(false);
    this.basaAl();
  }
  /** Bölüm başında ve lambaya dönünce yerlerini alırlar. */
  basaAl() { this.durak = this.hedef(); const { x, y } = this.duraklar[this.durak]; Object.assign(this.h, { x, y, x0: x, y0: y, x1: x, y1: y, u: 1 }); this.p = { x: this.d.m.x - 60, y: this.d.m.y - 90, durdu: 0 }; }
  private hedef() { let k = 0; this.duraklar.forEach(({ x, git }, i) => { if (this.d.m.x >= (git ?? x - 210)) k = i; }); return k; }
  sevindir() { this.h.sevin = 0; }

  ciz(t: number, dt: number) {
    if (this.elle) return; const { d, h, p } = this, m = d.m, kaciyor = d.e.durum === 'kovala' || d.e.durum === 'oyalanir';
    const k = this.hedef(); if (k !== this.durak && d.durum === 'oyun') { this.durak = k; const { x, y, gecit } = this.duraklar[k]; Object.assign(h, { x0: h.x, y0: h.y, x1: x, y1: y, u: 0, sure: gecit ? 1.5 : sinirla(Math.hypot(x - h.x, y - h.y) / 900, 0.7, 1.3) }); if (Math.abs(h.x - m.x) < 700) calar.cal('kartAtildi', 0.8, 0.5); }
    const once = h.u; h.u = Math.min(1, h.u + dt / h.sure); const e = yum(h.u); h.x = ara(h.x0, h.x1, e); h.y = ara(h.y0, h.y1, e) - Math.sin(Math.PI * h.u) * 90;
    // Bir bardağa dalıp eşinden çıkar: kuralı oyuncuya gösterir.
    const G = this.duraklar[this.durak].gecit, gizli = !!G && h.u > 0.42 && h.u < 0.58; if (G && h.u < 1) { const [a, b] = G, v = h.u < 0.5 ? sinirla(h.u / 0.42, 0, 1) : sinirla((h.u - 0.58) / 0.42, 0, 1); h.x = h.u < 0.5 ? ara(h.x0, a[0], v) : ara(b[0], h.x1, v); h.y = (h.u < 0.5 ? ara(h.y0, a[1], v) : ara(b[1], h.y1, v)) - Math.sin(Math.PI * v) * 34; if ((once < 0.42 && h.u >= 0.42) || (once < 0.58 && h.u >= 0.58)) { const [x, y] = h.u < 0.5 ? a : b; this.parca.duman(x, y - 30, 6, 0.6); calar.cal(h.u < 0.5 ? 'bardagaGirdi' : 'bardaktanCikti', 1.25, 0.7); } } if (once < 1 && h.u >= 1) this.parca.toz(h.x, h.y, 0);
    h.sevin += dt; const uc = h.u < 1, c = Math.cos(h.u * Math.PI * 8), yon = m.x > h.x + 4 ? 1 : -1, yuz = this.duraklar[this.durak].yuz;
    this.sirt.setVisible(uc && c < 0 && !gizli); if (uc && c < 0) this.sirt.setPosition(h.x, h.y - 50).setScale(PX * 0.95 * c, PX * 0.95).setAngle(Math.sin(h.u * 9) * 14);
    const ad = uc ? 'dur0' : h.sevin < 1.2 ? 'gul' : kaciyor ? 'panik' : yuz && Math.abs(m.x - h.x) < 420 ? yuz : Math.sin(t * 5.2) > 0.2 || Math.sin(t * 0.8) < 0.2 ? 'dur0' : 'dur1', zip = h.sevin < 1.2 ? 9 * Math.abs(Math.sin(h.sevin * 11)) * (1 - h.sevin / 1.2) : 0;
    this.hanim.setVisible(!(uc && c < 0) && !gizli).setFrame(`hanim_${ad}`).setPosition(h.x, h.y - zip).setAngle(ad === 'panik' ? Math.sin(t * 40) * 1.6 : 0).setScale(PX * HANIM * (uc ? c : yon), PX * HANIM * (1 + 0.012 * Math.sin(t * 3)));

    // Paşa
    p.durdu = m.yerde && Math.abs(m.vx) < 10 && !kaciyor ? p.durdu + dt : 0; const kon = p.durdu > 0.8 && !this.cekil, x = kon ? m.x - m.yon * 48 : m.x - m.yon * 78, y = kon ? m.y - 19 : m.y - (this.cekil ? 176 : 88) + Math.sin(t * 3.4) * 6;
    const uzak = Math.hypot(x - p.x, y - p.y), g = 1 - Math.exp(-dt * (uzak > 420 ? 9 : kon ? 6 : 4.4)); p.x += (x - p.x) * g; p.y += (y - p.y) * g;
    const yerde = kon && Math.abs(p.y - y) < 3, q = Math.sin(t * 27); this.pasa.setVisible(d.durum !== 'dustu').setFrame(yerde ? (Math.sin(t * 2.1) > 0.4 ? 'pasa1' : 'pasa0') : q > 0 ? 'pasa2' : 'pasa3').setFlipX(m.x > p.x).setPosition(p.x, p.y - (yerde ? 0 : q * 2.2)).setScale(PX * 0.6).setAngle(0).setDepth(8.8);
  }
}
