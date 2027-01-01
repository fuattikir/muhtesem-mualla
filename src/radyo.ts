import { el } from './sahne/ortak';
import { calar } from './ses/calar';

/** YouTube'daki yayın: oyunun müzikleri yarım saatlik bir radyo programı olarak. Boşsa radyo görünmez. */
const YAYIN = 'https://youtu.be/4KiPlFp5-gI';

/** Ana ekrandaki radyo: dokununca yayın açılır, oyunun müziği susar. İnternet yokken radyo ortada yoktur. */
export function radyoKur(adres = YAYIN) {
  const a = el<HTMLAnchorElement>('radyoAc'); if (!adres) return;
  const goster = () => { a.hidden = !navigator.onLine; }; let gitti = false;
  a.href = adres; goster(); addEventListener('online', goster); addEventListener('offline', goster);
  a.addEventListener('click', () => { gitti = true; calar.duraklat(); });
  const don = () => { if (gitti && !document.hidden) { gitti = false; calar.surdur(); } };
  addEventListener('focus', don); addEventListener('pointerdown', don);
}
