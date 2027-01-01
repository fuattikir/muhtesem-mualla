import { el } from './sahne/ortak';
import { calar } from './ses/calar';

/** YouTube'daki yayın: oyunun müzikleri yarım saatlik bir radyo programı olarak. Boşsa radyo görünmez. */
const YAYIN = 'https://youtu.be/4KiPlFp5-gI';

/** Ana ekrandaki radyo: dokununca sorar, "Evet" denirse yayın açılır ve oyunun müziği susar. İnternet yokken radyo ortada yoktur. */
export function radyoKur(adres = YAYIN) {
  const radyo = el<HTMLButtonElement>('radyoAc'), sor = el<HTMLDialogElement>('radyoSor'), evet = el<HTMLAnchorElement>('radyoEvet'); if (!adres) return;
  const goster = () => { radyo.hidden = !navigator.onLine; if (radyo.hidden && sor.open) sor.close(); }; let gitti = false;
  evet.href = adres; goster(); addEventListener('online', goster); addEventListener('offline', goster);
  radyo.addEventListener('click', (e) => { radyo.blur(); sor.showModal(); if (e.detail) (document.activeElement as HTMLElement | null)?.blur(); }); // parmakla açılınca düğme çerçevelenmez, klavyede çerçeve kalır
  evet.addEventListener('click', () => { gitti = true; calar.duraklat(); setTimeout(() => sor.close()); }); // pencere, bağlantı açıldıktan sonra kapanır
  el('radyoHayir').addEventListener('click', () => sor.close());
  sor.addEventListener('click', (e) => { if (e.target === sor) sor.close(); }); // pencerenin dışına dokunmak da vazgeçmektir
  const don = () => { if (gitti && !document.hidden) { gitti = false; calar.surdur(); } };
  addEventListener('focus', don); addEventListener('pointerdown', don);
}
