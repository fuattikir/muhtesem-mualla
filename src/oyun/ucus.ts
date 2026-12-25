import type { Engel, UcusSahnesi } from './bolum';
import type { Dunya, Girdi } from './dunya';
import { ADIM, UCUS } from './olcu';

const yaklas = (v: number, h: number, a: number) => (v < h ? Math.min(h, v + a) : Math.max(h, v - a));

/** Paşa'nın sırtında uçuş: zıpla basılıyken yükselir, bırakınca alçalır. Yön tuşları hızlandırır ya da yavaşlatır. */
export class Ucus {
  aktif?: UcusSahnesi;
  /** Çarptıktan sonraki dokunulmaz süre. */
  sersem = 0;
  t = 0;
  carpma = 0;
  /** Eldiven'in uzaklığı ve hamlesi (0 yok, 1 tam uzanmış). */
  ara = 0;
  hamle = 0;
  hazirlik = false;
  readonly susam: boolean[][];
  private hamleT = 0;
  constructor(private d: Dunya, readonly sahneler: UcusSahnesi[] = []) { this.susam = sahneler.map((s) => s.susam.map(() => false)); }

  sifirla() { this.aktif = undefined; this.sersem = 0; this.sahneler.forEach((s, i) => { if (this.d.m.x < s.x1) this.susam[i].fill(false); }); }

  basla(i: number) {
    const { d } = this, s = this.sahneler[i]; this.aktif = s; this.t = 0; this.sersem = 0.4; this.carpma = 0; this.ara = UCUS.araIlk; this.hamle = 0; this.hamleT = 0; this.hazirlik = false;
    Object.assign(d.m, { vx: 160, vy: -140, yon: 1, yerde: false });
    if (s.kovala) { Object.assign(d.e, { durum: 'kovala', t: 0, x: d.m.x - UCUS.araIlk, y: d.m.y + 40, tuttu: false }); d.duyur('kovala'); }
  }

  ilerle(g: Girdi) {
    const s = this.aktif!, { d } = this, m = d.m; this.t += ADIM; this.sersem -= ADIM;
    const hiz = this.sersem > UCUS.sersem - 0.45 ? 110 : g.sag ? UCUS.hizli : g.sol ? UCUS.yavas : UCUS.hiz; m.yon = 1; m.yerde = false;
    m.vx = yaklas(m.vx, hiz, 620 * ADIM); m.vy = Math.max(-UCUS.dikey, Math.min(UCUS.dikey, m.vy + (g.zipla ? -UCUS.kaldir : UCUS.dusur) * ADIM));
    m.x += m.vx * ADIM; m.y += m.vy * ADIM;
    const taban = m.x > s.x1 - 280 ? Math.min(s.taban, 236) : s.taban; // inişten önce çatının üstünde kalır
    if (m.y < s.tavan) { m.y = s.tavan; m.vy = Math.max(0, m.vy); } if (m.y > taban) { m.y = Math.max(taban, m.y - 420 * ADIM); m.vy = Math.min(0, m.vy); }
    if (this.sersem <= 0) for (const e of s.engeller) if (this.degdi(e)) { this.sersem = UCUS.sersem; this.carpma++; m.vx = 40; m.vy = e.tur === 'baca' ? -190 : 170; this.ara -= UCUS.araKayip; d.duyur('carpti'); break; }
    const i = this.sahneler.indexOf(s); s.susam.forEach(([x, y], n) => { if (!this.susam[i][n] && Math.abs(x - m.x) < 34 && y > m.y - 74 && y < m.y + 34) { this.susam[i][n] = true; d.duyur('susam'); } });
    if (s.kovala && this.kovala()) return;
    if (m.x >= s.x1) { this.aktif = undefined; m.vx = 210; m.vy = -210; d.duyur('atladi'); }
  }
  private degdi(e: Engel) { const m = this.d.m, ust = m.y - 50, alt = m.y + 14; return m.x + 18 > e.x && m.x - 18 < e.x + e.en && (e.tur === 'baca' ? alt > e.y : ust < e.y); }

  /** Eldiven arkadan gelir; ara sıra yumruğunu açıp hamle yapar. Yalnızca çarpıp yavaşlayanı, o da aynı yükseklikteyse yakalar. */
  private kovala() {
    const { d } = this, { m, e } = d; e.t += ADIM; this.ara = Math.min(UCUS.araOlagan, this.ara + UCUS.araKazanc * ADIM); if (this.t < 1.2) this.ara = Math.max(this.ara, UCUS.araIlk - this.t * 60);
    this.hamleT = (this.hamleT + ADIM) % UCUS.hamleArasi; const q = this.hamleT - (UCUS.hamleArasi - 1.25); const once = this.hazirlik; this.hazirlik = q > 0 && q < 0.6; if (this.hazirlik && !once) d.duyur('hamle');
    this.hamle = q > 0.6 ? Math.sin((Math.PI * (q - 0.6)) / 0.65) : 0;
    e.x = m.x - this.ara + this.hamle * UCUS.hamleBoyu; if (this.hamle < 0.2) e.y += (m.y + 46 - e.y) * (1 - Math.exp(-ADIM * 3.2)); // hamle sırasında yüksekliği sabittir: yer değiştirip kurtulunur
    if (m.x - e.x < UCUS.kavrama && Math.abs(m.y + 46 - e.y) < 58) { this.aktif = undefined; d.yakala(); return true; }
    return false;
  }
}
