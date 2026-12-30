import type { Firca, Nokta } from './firca';

interface Parca { n: Nokta[]; kapali: boolean; ucgen?: number[] }
/** Bir köşe 20 bayt: x, y, doku x, doku y (32 bit ondalık) ve renk (4 bayt; saydamlık 0 ise tarama). */
export const KOSE_BAYT = 20;
const EN_COK = 30000;

/** Çizim komutlarını üçgenlere çevirir. Ekran kartı bunları doğrudan boyar; resim yüklemek gerekmez. */
export class UcgenFirca implements Firca {
  private f32 = new Float32Array(EN_COK * 5);
  private u32 = new Uint32Array(this.f32.buffer);
  private s16 = new Uint16Array(EN_COK * 4);
  private yollar = new Map<string, Parca[]>();
  private renkler = new Map<string, number>();
  private a = 1; private b = 0; private e = 0; private f = 0; // yalnız döndürme, eşit ölçek ve kaydırma
  private olcek = 1;
  /** Yazılan köşe ve sıra sayısı. */
  kose = 0; sira = 0;

  /** bol: içbükey çokgeni üçgenlere böler (Earcut). */
  constructor(private bol: (duz: number[]) => number[]) {}
  get koseler() { return this.f32.subarray(0, this.kose * 5); }
  get siralar() { return this.s16.subarray(0, this.sira); }

  basla(k: number, x = 0, y = 0) { this.kose = this.sira = 0; this.a = k; this.b = 0; this.e = x; this.f = y; this.olcek = k; }

  grup(x: number, y: number, o: number, d: number, ic: () => void) {
    const { a, b, e, f, olcek } = this, r = (d * Math.PI) / 180, c = Math.cos(r) * o, s = Math.sin(r) * o;
    this.e = a * x - b * y + e; this.f = b * x + a * y + f; this.a = a * c - b * s; this.b = b * c + a * s; this.olcek = olcek * o;
    ic(); this.a = a; this.b = b; this.e = e; this.f = f; this.olcek = olcek;
  }

  private bukum?: { a: number; b: number; e: number; f: number; y0: number; boy: number; t: number };
  buk(y0: number, boy: number, derece: number, ic: () => void) { const eski = this.bukum; if (Math.abs(derece) > 0.5) this.bukum = { a: this.a, b: this.b, e: this.e, f: this.f, y0, boy, t: (derece * Math.PI) / 180 }; ic(); this.bukum = eski; }

  yol(d: string, dolgu: string | null, cizgi?: string | null, k = 5) {
    const p = this.oku(d);
    if (dolgu) this.parcaDoldur(p, this.renk(dolgu)); if (cizgi) for (const q of p) this.cizgi(q.n, q.kapali, k / 2, this.renk(cizgi));
  }
  cokgen(n: Nokta[], dolgu: string | null, cizgi?: string | null, k = 5) { if (dolgu) this.doldur(n, this.renk(dolgu)); if (cizgi) this.cizgi(n, !!dolgu, k / 2, this.renk(cizgi)); }
  tara(d: string | Nokta[], renk: string) { const r = this.renk(renk) & 0xffffff; if (typeof d === 'string') this.parcaDoldur(this.oku(d), r); else this.doldur(d, r); }
  elips(x: number, y: number, rx: number, ry: number, dolgu: string | null, cizgi?: string | null, k = 5) {
    const s = Math.min(48, Math.max(10, Math.ceil(6.2832 / this.yayAdimi(Math.max(rx, ry))))), n: Nokta[] = [];
    for (let i = 0; i < s; i++) { const t = (i / s) * 6.283185; n.push([x + rx * Math.cos(t), y + ry * Math.sin(t)]); }
    if (dolgu) { const r = this.renk(dolgu), o = this.koy(x, y, r), b = this.kose; for (const [u, v] of n) this.koy(u, v, r); for (let i = 0; i < s; i++) this.uc(o, b + i, b + ((i + 1) % s)); }
    if (cizgi) this.cizgi(n, true, k / 2, this.renk(cizgi));
  }

  private renk(r: string) {
    let v = this.renkler.get(r);
    if (v === undefined) { const h = r.length === 4 ? [...r.slice(1)].map((c) => c + c).join('') : r.slice(1), n = parseInt(h, 16); v = (((n & 255) << 16) | (n & 0xff00) | (n >> 16) | 0xff000000) >>> 0; this.renkler.set(r, v); }
    return v;
  }
  private koy(x: number, y: number, r: number) {
    if (this.kose >= EN_COK) return 0;
    const i = this.kose * 5, q = this.f32; q[i] = this.a * x - this.b * y + this.e; q[i + 1] = this.b * x + this.a * y + this.f; if (this.bukum) this.bukuk(i); q[i + 2] = x / 256; q[i + 3] = y / 256; this.u32[i + 4] = r;
    return this.kose++;
  }
  /** Yazılan köşeyi bükülen omurgaya oturtur. */
  private bukuk(i: number) {
    const { a, b, e, f, y0, boy, t } = this.bukum!, q = this.f32, k = a * a + b * b, dx = q[i] - e, dy = q[i + 1] - f, x = (a * dx + b * dy) / k, h = y0 - (a * dy - b * dx) / k; if (h <= 0) return;
    const v = Math.min(1, h / boy), o = t * v, c = Math.cos(o), s = Math.sin(o), R = boy / t, ust = Math.max(0, h - boy), u = R * (1 - c) + x * c + ust * s, w = y0 - R * s + x * s - ust * c; q[i] = a * u - b * w + e; q[i + 1] = b * u + a * w + f;
  }
  private uc(a: number, b: number, c: number) { if (this.sira + 3 > this.s16.length) return; const s = this.s16; s[this.sira++] = a; s[this.sira++] = b; s[this.sira++] = c; }
  /** Yay bu açıyla bölününce köşesi göze çarpmaz. */
  private yayAdimi(r: number) { return 2 * Math.acos(1 - Math.min(0.5, 0.16 / Math.max(0.4, r * this.olcek))); }

  private parcaDoldur(p: Parca[], r: number) { for (const q of p) { if (q.n.length < 3) continue; q.ucgen ??= this.bol(q.n.flat()); this.bas(q.n, q.ucgen, r); } }
  private bas(n: Nokta[], u: number[], r: number) { const b = this.kose; for (const [x, y] of n) this.koy(x, y, r); for (let i = 0; i < u.length; i += 3) this.uc(b + u[i], b + u[i + 1], b + u[i + 2]); }
  private doldur(n: Nokta[], r: number) {
    if (!(n as { serit?: boolean }).serit) { if (n.length > 2) this.bas(n, this.bol(n.flat()), r); return; }
    // Şerit: karşılıklı kenarlar sırayla birleşir. Kendi üstüne kıvrılsa da delik kalmaz.
    const b = this.kose, s = n.length; for (const [x, y] of n) this.koy(x, y, r);
    for (let i = 0; i < s / 2 - 1; i++) { this.uc(b + i, b + i + 1, b + s - 1 - i); this.uc(b + i + 1, b + s - 2 - i, b + s - 1 - i); }
  }

  /** Yuvarlak köşeli ve uçlu kalın çizgi. */
  private cizgi(ham: Nokta[], kapali: boolean, r: number, renk: number) {
    const n: Nokta[] = []; for (const p of ham) { const q = n[n.length - 1]; if (!q || Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) > 0.02) n.push(p); }
    if (kapali && n.length > 1) { const p = n[0], q = n[n.length - 1]; if (Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) <= 0.02) n.pop(); }
    if (n.length < 2) return; if (n.length < 3) kapali = false;
    const s = n.length, parca = kapali ? s : s - 1, nx: number[] = [], ny: number[] = [];
    for (let i = 0; i < parca; i++) { const p = n[i], q = n[(i + 1) % s], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy); nx.push(-dy / l); ny.push(dx / l); }
    const adim = this.yayAdimi(r), cift = (p: Nokta, a: number, b: number) => { const i = this.koy(p[0] + a, p[1] + b, renk); this.koy(p[0] - a, p[1] - b, renk); return i; };
    const yay = (p: Nokta, a0: number, da: number) => { const k = Math.max(1, Math.ceil(Math.abs(da) / adim)), o = this.koy(p[0], p[1], renk), b = this.kose; for (let i = 0; i <= k; i++) { const t = a0 + (da * i) / k; this.koy(p[0] + r * Math.cos(t), p[1] + r * Math.sin(t), renk); } for (let i = 0; i < k; i++) this.uc(o, b + i, b + i + 1); };
    /** Köşedeki iki kesit: gelen parçanın sonu ve giden parçanın başı. */
    const kose = (i: number, g: number, c: number): [number, number] => {
      const p = n[i], kos = nx[g] * nx[c] + ny[g] * ny[c];
      if (kos > 0.88) { const mx = nx[g] + nx[c], my = ny[g] + ny[c], k = r / (1 + kos), v = cift(p, mx * k, my * k); return [v, v]; }
      const a = cift(p, nx[g] * r, ny[g] * r), b = cift(p, nx[c] * r, ny[c] * r), a0 = Math.atan2(ny[g], nx[g]); let da = Math.atan2(ny[c], nx[c]) - a0; if (da > Math.PI) da -= 2 * Math.PI; else if (da < -Math.PI) da += 2 * Math.PI;
      yay(p, da > 0 ? a0 + Math.PI : a0, da); return [a, b];
    };
    let once: number, ilk = 0;
    if (kapali) { const [a, b] = kose(0, s - 1, 0); ilk = a; once = b; } else { once = cift(n[0], nx[0] * r, ny[0] * r); yay(n[0], Math.atan2(ny[0], nx[0]), Math.PI); }
    for (let i = 0; i < parca; i++) {
      let son: number, sonra = 0;
      if (i < parca - 1) [son, sonra] = kose(i + 1, i, i + 1); else if (kapali) son = ilk; else { const p = n[s - 1]; son = cift(p, nx[i] * r, ny[i] * r); yay(p, Math.atan2(-ny[i], -nx[i]), Math.PI); }
      this.uc(once, once + 1, son); this.uc(once + 1, son + 1, son); once = sonra;
    }
  }

  /** M, L, H, V, C, Q, Z komutlarını noktalara açar. */
  private oku(d: string): Parca[] {
    const hazir = this.yollar.get(d); if (hazir) return hazir;
    const t = d.match(/[A-Za-z]|-?\d*\.?\d+(?:e[-+]?\d+)?/g)!, p: Parca[] = []; let i = 0, k = '', x = 0, y = 0, n: Nokta[] = []; const s = () => Number(t[i++]);
    while (i < t.length) {
      if (/^[A-Z]$/.test(t[i])) k = t[i++];
      if (k === 'Z') { p[p.length - 1].kapali = true; k = ''; continue; }
      if (k === 'M') { x = s(); y = s(); n = [[x, y]]; p.push({ n, kapali: false }); k = 'L'; }
      else if (k === 'L') { x = s(); y = s(); n.push([x, y]); }
      else if (k === 'H') { x = s(); n.push([x, y]); }
      else if (k === 'V') { y = s(); n.push([x, y]); }
      else if (k === 'C' || k === 'Q') {
        const x0 = x, y0 = y, q = k === 'Q', a = s(), b = s(), c = q ? 0 : s(), e = q ? 0 : s(); x = s(); y = s();
        const boy = q ? Math.hypot(a - x0, b - y0) + Math.hypot(x - a, y - b) : Math.hypot(a - x0, b - y0) + Math.hypot(c - a, e - b) + Math.hypot(x - c, y - e), m = Math.min(28, Math.max(5, Math.ceil(Math.sqrt(boy * this.olcek) * 1.15)));
        for (let j = 1; j <= m; j++) { const v = j / m, u = 1 - v; n.push(q ? [u * u * x0 + 2 * u * v * a + v * v * x, u * u * y0 + 2 * u * v * b + v * v * y] : [u * u * u * x0 + 3 * u * u * v * a + 3 * u * v * v * c + v * v * v * x, u * u * u * y0 + 3 * u * u * v * b + 3 * u * v * v * e + v * v * v * y]); }
      } else throw new Error(`Bilinmeyen yol komutu: ${k || t[i]} (${d})`);
    }
    if (this.yollar.size < 200) this.yollar.set(d, p);
    return p;
  }
}
