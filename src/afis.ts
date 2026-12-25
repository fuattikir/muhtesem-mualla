import { dokunusBekle } from './arayazi';
import { calar, el } from './sahne/ortak';

const bekle = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
/** Adın her harfinin bittiği yer, afişin eninde yüzde olarak (araclar/cizim/mendil.js içindeki AFIS_AD ile aynı ölçü). */
const HARF_SONU = [0, 125, 239, 365, 459, 553, 690].map((v) => ((32 + (v * 236) / 672) / 300) * 100);

/** Mualla eski afişi söker, arkasını çevirir ve kendi adını yazar. Her dokunuş bir harftir; beklenirse kendiliğinden sürer. */
export async function afisYaz(kendiliginden = false) {
  const k = el('yazma'), kagit = el('afisKagit'), ipucu = el('yazmaIpucu'), sure = (ms: number) => (kendiliginden ? 380 : ms);
  const ad = (n: number) => kagit.style.setProperty('--ad', `${n ? HARF_SONU[n] : 0}%`);
  kagit.className = ''; ad(0); ipucu.textContent = ''; k.hidden = false;
  await bekle(900); kagit.classList.add('isaretli'); calar.cal('elBuldu', 1.5, 0.35); // "ve tavşanı": adı bile yok
  await bekle(700); ipucu.textContent = 'Afişi sök'; await dokunusBekle(sure(3600));
  ipucu.textContent = ''; calar.cal('sok'); kagit.classList.add('cevrik'); await bekle(850);
  ipucu.textContent = 'Kendi adını yaz';
  for (let n = 1; n <= 6; n++) { await dokunusBekle(sure(n === 1 ? 3200 : 1100)); ad(n); calar.cal('firca', 0.9 + n * 0.05); calar.cal('harf', 2 ** ([0, 2, 4, 5, 7, 12][n - 1] / 12), 0.6); await bekle(150); }
  ipucu.textContent = ''; await bekle(350); kagit.classList.add('resimli'); calar.cal('cik', 1.1, 0.7); await bekle(750);
  kagit.classList.add('sozlu'); calar.cal('firca', 0.8); await bekle(500); calar.cal('bayrak');
  await bekle(300); await dokunusBekle(sure(2600));
  k.classList.add('gidiyor'); await bekle(320); k.hidden = true; k.classList.remove('gidiyor');
}
