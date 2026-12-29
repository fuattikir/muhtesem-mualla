import { DUS_CARPAN, G } from './olcu';

const { sqrt, max } = Math, ALT = G * DUS_CARPAN;
/** y0'dan fırlatılanı y1'in `pay` kadar üstüne çıkaran hız. */
export const firlayis = (y0: number, y1: number, pay: number) => sqrt(2 * G * (max(0, y0 - y1) + pay));
/** Tramvayın kalkıştan t saniye sonra aldığı yol (0-1); h: hızlanma ve yavaşlama süresi. */
export const yolU = (t: number, sure: number, h: number) => { const V = 1 / (sure - h); return t <= 0 ? 0 : t < h ? (V * t * t) / (2 * h) : t < sure - h ? V * (t - h / 2) : t < sure ? 1 - (V * (sure - t) ** 2) / (2 * h) : 1; };
/** Dalgalı rayın u noktası. */
export const rayda = (T: { x: number; y: number; dx: number; dy: number; dalga: number }, u: number) => ({ x: T.x + T.dx * u, y: T.y + T.dy * u * u * (3 - 2 * u) - T.dalga * Math.sin(u * Math.PI * 3) * Math.sin(u * Math.PI) });
/** Havadakinin inerken y1'e varmasına kalan süre. */
export const kalan = (y: number, vy: number, y1: number) => {
  if (vy < 0) return -vy / G + sqrt((2 * max(0, y1 - (y - (vy * vy) / (2 * G)))) / ALT);
  return (-vy + sqrt(max(0, vy * vy + 2 * ALT * (y1 - y)))) / ALT;
};
