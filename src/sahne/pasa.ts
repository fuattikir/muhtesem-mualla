import * as Phaser from 'phaser';
import type { Dunya } from '../oyun/dunya';
import { tunekSec } from '../oyun/yoldas-yeri';
import { calar, Parcaciklar, PX, sinirla } from './ortak';

type Resim = Phaser.GameObjects.Image;
/** kon: tüner. gagala: konduğu şeyi yer. bak: içine eğilir, irkilir. it: küpü kenardan iter, sonra başka yöne bakar. banyo: fincanda yıkanır. sallan: küçük bir halkada sallanır. */
export interface PasaDurak { x: number; y: number; is?: 'kon' | 'gagala' | 'bak' | 'it' | 'banyo' | 'sallan' }
const AYAK = 19, bakYon = (dx: number, yon: number) => (Math.abs(dx) < 12 ? yon : dx > 0 ? 1 : -1);
/** Paşa'nın salıncağının açısı; ipi tüneğinin 120 birim üstünden sarkar. */
export const PASA_SALLAN = (t: number) => 0.34 * Math.sin(t * 2.4);

/** Paşa: önden uçup bir eşyaya konar, Mualla gelene kadar orada muzurluk eder. Yerde şapka görürse aşırmaya kalkar. */
export class PasaGezer {
  x = 0;
  y = 0;
  /** Durağa vardıktan sonra geçen süre; yoldayken eksi. */
  varis = -1;
  panik = false;
  private no = 0;
  /** Mualla'nın son bastığı yükseklik. */
  private yerY = 0;
  private yol = { x0: 0, y0: 0, x1: 0, y1: 0, u: 1, sure: 1 };
  private irkildi = 9;
  private yon = 1;
  private kup: Resim;
  private kupT = -1;
  private hirsiz = false;
  constructor(s: Phaser.Scene, private d: Dunya, private p: Parcaciklar, readonly g: Resim, private duraklar: PasaDurak[], /** Dikey bölümde sıra yüksekliğe göredir. */ private dikey = false) { this.kup = s.add.image(0, 0, 'bardak', 'kup1').setScale(PX * 0.5).setOrigin(0.5, 1).setDepth(8.5).setVisible(false); this.basaAl(); }
  get durak() { return this.duraklar[this.no]; }
  /** Bölüm başında ve lambaya dönünce doğrudan sıradaki durağa konar. */
  basaAl() { this.yerY = this.d.m.y; this.no = 0; this.no = this.sirada(); this.x = this.durak.x; this.y = this.durak.y - AYAK; this.yol.u = 1; this.varis = 0; this.kupT = -1; this.irkildi = 9; this.hirsiz = false; }
  private sirada() { const { m } = this.d; if (m.yerde) this.yerY = m.y; if (this.dikey) return tunekSec(this.no, this.yerY, this.duraklar.map((q) => q.y)); const i = this.duraklar.findIndex((q) => q.x > m.x + 74); return i < 0 ? this.duraklar.length - 1 : i; }
  irkil() { this.irkildi = 0; for (let i = 0; i < 4; i++) this.p.at('tuy', this.x, this.y, { vx: (Math.random() - 0.5) * 160, vy: -60 - Math.random() * 60, ag: 130, omur: 0.9, don: 240, olcek: 0.6, derinlik: 8.4 }); }
  private uc(x: number, y: number) { const u = Math.hypot(x - this.x, y - this.y); Object.assign(this.yol, { x0: this.x, y0: this.y, x1: x, y1: y, u: 0, sure: sinirla(u / 640, 0.4, 1.1) }); this.varis = -1; if (Math.abs(this.x - this.d.m.x) < 520) calar.cal('kanat', 1.15, 0.35); }

  ciz(t: number, dt: number) {
    const { d, g } = this, { m, s } = d, kaciyor = this.panik || d.e.durum === 'kovala' || d.e.durum === 'oyalanir', n = this.sirada();
    // Şapka yakında yerdeyse önce onu dener.
    const sapka = s.durum === 'yerde' && !kaciyor && Math.abs(s.x - this.x) < 300 && Math.abs(s.y - this.y) < 170 && Math.abs(s.x - m.x) > 60;
    if (sapka && !this.hirsiz && this.yol.u >= 1) { this.hirsiz = true; this.uc(s.x - 26, s.y - AYAK); } else if (this.hirsiz && s.durum !== 'yerde') { this.hirsiz = false; this.irkil(); this.no = n; this.uc(this.durak.x, this.durak.y - AYAK); }
    else if (!this.hirsiz && n !== this.no && (this.dikey || n > this.no)) { this.no = n; this.uc(this.durak.x, this.durak.y - AYAK); this.kupT = -1; }
    const Y = this.yol; this.irkildi += dt; let aci = 0, zip = 0, kare = 'pasa0';
    if (Y.u < 1) {
      Y.u = Math.min(1, Y.u + dt / Y.sure); const e = Y.u * Y.u * (3 - 2 * Y.u), once = this.x; this.x = Y.x0 + (Y.x1 - Y.x0) * e; this.y = Y.y0 + (Y.y1 - Y.y0) * e - Math.sin(Math.PI * Y.u) * 54; if (Math.abs(this.x - once) > 0.4) this.yon = this.x > once ? 1 : -1;
      const c = Math.sin(t * 27); kare = c > 0 ? 'pasa2' : 'pasa3'; zip = c * 2.2; if (Y.u >= 1) { this.varis = 0; this.p.toz(this.x, this.y + AYAK, 0); }
    } else {
      this.varis += dt; const is = this.durak.is ?? 'kon', v = this.varis, bana = m.x > this.x ? 1 : -1; kare = Math.sin(t * 2.1 + this.no) > 0.4 ? 'pasa1' : 'pasa0';
      if (this.hirsiz) { this.yon = 1; aci = Math.sin(t * 17) * 13; zip = Math.abs(Math.sin(t * 8.5)) * 5; } // şapkayı çekiştirir
      else if (kaciyor) { this.yon = bana; const c = Math.sin(t * 30); kare = c > 0 ? 'pasa2' : 'pasa3'; zip = Math.abs(Math.sin(t * 9)) * 8; }
      else if (is === 'gagala') { const f = v % 2.3; this.yon = 1; if (f < 1.1) { const k = Math.max(0, Math.sin(f * 17)); aci = 30 * k; if (k > 0.95 && Math.random() < dt * 24) { this.p.at('toz', this.x + 13, this.y + 14, { vx: 20 + Math.random() * 50, vy: -50 - Math.random() * 40, ag: 380, omur: 0.5, olcek: 1.1, derinlik: 8.9 }); } } else this.yon = bana; }
      else if (is === 'bak') { const f = v % 3.4; this.yon = 1; if (f < 1.9) { aci = 34 * Math.min(1, f * 4); zip = -5 * Math.min(1, f * 4); } else { if (f - dt < 1.9) { this.irkildi = 0.02; this.p.at('duman1', this.x + 14, this.y + 6, { vy: -46, omur: 0.6, olcek: 0.3, buyu: 0.8, derinlik: 8.7 }); } this.yon = bana; } }
      else if (is === 'it') { const yakin = Math.abs(m.x - this.x) < 270 && Math.abs(m.y - this.y) < 260; if (this.kupT < 0) { this.yon = 1; if (yakin && v > 0.5) this.kupT = 0; } else { const u = this.kupT; if (u < 0.5) { aci = 20 * Math.sin(Math.min(1, u * 5) * 1.57); this.yon = 1; } else this.yon = -1; } }
      else { this.yon = bana; zip = v % 4 > 3.3 ? 7 * Math.abs(Math.sin((v % 4) * 9)) : 0; }
    }
    // İtilen küp: önce sürünür, sonra kenardan yuvarlanır.
    const it = this.durak.is === 'it' && !this.hirsiz && (Y.u >= 1 || this.kupT >= 0); if (this.kupT >= 0) { const once = this.kupT; this.kupT += dt; if (once < 0.5 && this.kupT >= 0.5) calar.cal('kartDustu', 0.8, 0.5); } const k = Math.max(0, this.kupT), dus = Math.max(0, k - 0.5);
    this.kup.setVisible(it && dus < 1.1).setPosition(this.durak.x + 24 + Math.min(k, 0.5) * 44 + dus * 90, this.durak.y + 1 + 620 * dus * dus).setAngle(dus * 420);
    const sok = this.irkildi < 0.5, sis = sok ? 1 + 0.16 * Math.sin(this.irkildi * 22) * (1 - this.irkildi * 2) : 1; if (sok) { kare = 'pasaSok'; zip = 15 * Math.sin(Math.min(1, this.irkildi * 2) * Math.PI); }
    const sal = this.durak.is === 'sallan' && Y.u >= 1 && !this.hirsiz && !sok ? PASA_SALLAN(t) : 0; if (sal) { aci = 0; zip = 0; this.yon = bakYon(m.x - this.x, this.yon); }
    const banyo = this.durak.is === 'banyo' && Y.u >= 1 && !this.hirsiz; g.setVisible(d.durum !== 'dustu' && !banyo).setFrame(kare).setFlipX(this.yon > 0).setPosition(this.x + Math.sin(sal) * 101, this.y - zip - (1 - Math.cos(sal)) * 101).setAngle(aci * this.yon - Phaser.Math.RadToDeg(sal)).setScale(PX * 0.6 * (2 - sis), PX * 0.6 * sis).setDepth(this.durak.is === 'bak' && Y.u >= 1 ? 9.4 : 8.8);
  }
}
