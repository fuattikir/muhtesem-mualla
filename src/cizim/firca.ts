// Çizim komutlarını soyutlar: aynı çizim hem oyunda tuvale canlı, hem de resim üretirken SVG'ye yapılır.
export type Nokta = [number, number];
export interface Firca {
  grup(x: number, y: number, olcek: number, donus: number, ic: () => void): void;
  /** İçindeki çizimi y0'dan yukarı doğru, boy kadar yolda derece derece büker: bel buradan kavis çizer. */
  buk?(y0: number, boy: number, derece: number, ic: () => void): void;
  yol(d: string, dolgu: string | null, cizgi?: string | null, kalin?: number): void;
  cokgen(n: Nokta[], dolgu: string | null, cizgi?: string | null, kalin?: number): void;
  tara(d: string | Nokta[], renk: string): void;
  elips(x: number, y: number, rx: number, ry: number, dolgu: string | null, cizgi?: string | null, kalin?: number): void;
}
export const RENK = { navy: '#151D38', navyL: '#2B3763', milk: '#FBF7EC', milkD: '#BFD0C8', rose: '#E07088', roseD: '#A83F5C', saf: '#F4B52F', safD: '#C47D1A' };

export type Egri = (t: number) => Nokta;
export const egri = (a: Nokta, b: Nokta, c: Nokta): Egri => (t) => { const u = 1 - t; return [u * u * a[0] + 2 * t * u * b[0] + t * t * c[0], u * u * a[1] + 2 * t * u * b[1] + t * t * c[1]]; };
/** (x, y) noktasından a açısıyla çıkan ve yol boyunca b derece kıvrılan eğri. 0 derece yukarıdır. */
export const kivrim = (x: number, y: number, a: number, b: number, boy: number): Egri => { const A = (a * Math.PI) / 180, B = ((Math.abs(b) < 0.5 ? 0.5 : b) * Math.PI) / 180; return (t) => [x + (boy * (Math.cos(A) - Math.cos(A + B * t))) / B, y - (boy * (Math.sin(A + B * t) - Math.sin(A))) / B]; };
/** Eğri boyunca kalınlığı değişen dolu şerit. */
export function serit(c: Egri, w: (t: number) => number, n = 16): Nokta[] {
  const a: Nokta[] = [], b: Nokta[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, [x, y] = c(t), p = c(Math.min(1, t + 0.01)), q = c(Math.max(0, t - 0.01)), dx = p[0] - q[0], dy = p[1] - q[1], l = Math.hypot(dx, dy) || 1, k = w(t);
    a.push([x - (dy / l) * k, y + (dx / l) * k]); b.push([x + (dy / l) * k, y - (dx / l) * k]);
  }
  return Object.assign(a.concat(b.reverse()), { serit: true }); // karşılıklı kenarlar: üçgenlere bölerken işe yarar
}
export const ara = (a: number, b: number, t: number) => a + (b - a) * t;
