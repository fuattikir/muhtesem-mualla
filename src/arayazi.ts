import { numara } from './oyun/bolumler';
import { el } from './sahne/ortak';

const bekle = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
/** Dokunuş, tıklama ya da tuş gelene kadar, en çok ms kadar bekler. */
export function dokunusBekle(ms: number) {
  return new Promise<boolean>((r) => {
    const bitir = (dokundu: boolean) => { clearTimeout(s); removeEventListener('pointerdown', d); removeEventListener('keydown', t); r(dokundu); };
    const d = () => bitir(true), t = (e: KeyboardEvent) => { if (!e.repeat && e.code !== 'Escape') bitir(true); }, s = setTimeout(() => bitir(false), ms);
    addEventListener('pointerdown', d); addEventListener('keydown', t);
  });
}

/** Sessiz filmlerdeki gibi ara yazı: kaçıncı numara, adı ve bir cümle. Dokununca ya da kısa süre sonra geçer. */
export async function araYazi(no: number) {
  const n = numara(no), k = el('arayazi');
  el('araNo').textContent = `${no}. numara`; el('araAd').textContent = n.ad; el('araSoz').textContent = n.giris;
  k.classList.remove('gidiyor'); k.hidden = false;
  await bekle(500); await dokunusBekle(Math.max(3900, 1600 + 52 * n.giris.length)); // uzun yazıya uzun süre
  k.classList.add('gidiyor'); await bekle(260); k.hidden = true;
}
