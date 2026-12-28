import * as Phaser from 'phaser';
import { PX, sinirla } from './ortak';

type Resim = Phaser.GameObjects.Image;
export type CamTuru = 'yatik' | 'dik' | 'ters' | 'gomulu';
/** Göz çiftinin gövdedeki yeri ve büyüklüğü. */
const GOZ: Record<CamTuru, [number, number, number]> = { yatik: [40, -50, 1], dik: [0, 36, 0.98], ters: [0, -92, 1.02], gomulu: [0, -24, 0.92] };

/** Canlı bardak: gözleriyle izler, göz kırpar, yutar, yanaklarını şişirip tükürür. Ağzının içi ayrı katmandır; Mualla dudağın arkasına girer. */
export class Cam {
  readonly on: Phaser.GameObjects.Container;
  readonly ic?: Resim;
  private goz: Resim;
  private bebek: Resim[];
  private dudak?: Resim;
  private pabuc: Resim[] = [];
  private kirp = Math.random() * 3;
  private bx = 0;
  private by = 0;
  constructor(s: Phaser.Scene, readonly tur: CamTuru, private renk: number, z: { ic: number; on: number }, pabuclu = false, atlas = 'bardak') {
    const im = (ad: string) => s.add.image(0, 0, atlas, ad).setScale(PX), [gx, gy, gk] = GOZ[tur];
    const govde = tur === 'yatik' ? im(`camYatik${renk}`).setOrigin(18 / 150, 62 / 116) : tur === 'dik' ? im(`camDik${renk}`).setOrigin(62 / 116, 22 / 144) : tur === 'ters' ? im(`camTers${renk}`).setOrigin(62 / 116, 130 / 134) : im(`camGomulu${renk}`).setOrigin(68 / 128, 26 / 60);
    if (tur === 'yatik') this.ic = im('camYatikIc').setOrigin(24 / 40, 62 / 116).setDepth(z.ic); else if (tur === 'dik') this.ic = im('camDikIc').setOrigin(62 / 116, 25 / 42).setDepth(z.ic);
    this.goz = im(`goz${renk}`).setOrigin(42 / 76, 46 / 72).setPosition(gx, gy).setScale(PX * gk); this.bebek = [0, 1].map(() => im('bebek5').setOrigin(13 / 18, 17 / 26));
    if (pabuclu) this.pabuc = (tur === 'yatik' ? [30, 92] : [-24, 20]).map((x) => im(`pabuc${renk}`).setOrigin(0.5, 24 / 26).setPosition(x, 0));
    if (tur === 'ters') this.dudak = im('dudakIslik').setPosition(0, -62);
    this.on = s.add.container(0, 0, [...this.pabuc, ...(tur === 'gomulu' ? [this.goz, ...this.bebek, govde] : [govde, this.goz, ...this.bebek]), ...(this.dudak ? [this.dudak] : [])]).setDepth(z.on);
  }
  gor(v: boolean) { this.on.setVisible(v); this.ic?.setVisible(v); }
  /** hal: 'kis' sıkı kapalı (yutuyor), 'yum' keyifle yummuş, 'sas' faltaşı. bak: dünyada baktığı yön. yuru: 0 dışında pabuçları oynar. */
  ciz(o: { x: number; y: number; sx?: number; sy?: number; aci?: number; ters?: boolean; bak?: [number, number]; hal?: 'kis' | 'yum' | 'sas'; dudak?: 'Islik' | 'Gul' | 'Sok'; yuru?: number; t: number; dt: number }) {
    const f = o.ters ? -1 : 1, sx = o.sx ?? 1, sy = o.sy ?? 1; this.on.setPosition(o.x, o.y).setScale(f * sx, sy).setAngle(o.aci ?? 0); this.ic?.setPosition(o.x, o.y).setScale(PX * f * sx, PX * sy).setAngle(o.aci ?? 0);
    this.kirp -= o.dt; if (this.kirp < -0.12) this.kirp = 1.4 + Math.random() * 3.4; const kapali = o.hal === 'kis' || o.hal === 'yum' || this.kirp < 0, [gx, gy, gk] = GOZ[this.tur], r = Phaser.Math.DegToRad(-(o.aci ?? 0));
    this.goz.setFrame(o.hal === 'kis' ? `gozKis${this.renk}` : kapali ? `gozYum${this.renk}` : `goz${this.renk}`).setScale(PX * gk, PX * gk * (o.hal === 'sas' ? 1.16 : 1));
    const [ax, ay] = o.bak ?? [0, 0.3], l = Math.max(1, Math.hypot(ax, ay)), bx = ((ax * Math.cos(r) - ay * Math.sin(r)) / l) * f, by = (ax * Math.sin(r) + ay * Math.cos(r)) / l, k = 1 - Math.exp(-o.dt * 12); this.bx += (bx * 5.4 - this.bx) * k; this.by += (by * 6 - this.by) * k;
    const kisik = this.renk === 0 ? 4 : this.renk === 1 ? 3 : 0; this.bebek.forEach((b, i) => b.setVisible(!kapali).setPosition(gx + ((i ? 13.5 : -13.5) + this.bx) * gk, gy + (sinirla(this.by + kisik, -6, 7)) * gk).setScale(PX * gk * (o.hal === 'sas' ? 0.72 : 1) * f, PX * gk * (o.hal === 'sas' ? 0.72 : 1)));
    this.dudak?.setFrame(`dudak${o.dudak ?? 'Islik'}`);
    this.pabuc.forEach((p, i) => { const a = (o.yuru ?? 0) + i * Math.PI; p.setPosition((this.tur === 'yatik' ? [30, 92] : [-24, 20])[i] + (o.yuru ? Math.sin(a) * 9 : 0), (this.tur === 'yatik' ? 52 : 4) - (o.yuru ? Math.max(0, Math.cos(a)) * 10 : 0)); });
  }
}
