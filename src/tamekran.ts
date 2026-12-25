import { el } from './sahne/ortak';

type EskiBelge = Document & { webkitFullscreenElement?: Element; webkitExitFullscreen?: () => void };
type EskiOge = HTMLElement & { webkitRequestFullscreen?: () => void };

/** iPhone'da Safari web sayfasına tam ekran izni vermez; tek yol oyunu ana ekrana eklemektir. */
export function tamEkranKur() {
  const dugme = el<HTMLButtonElement>('tamekran'), rehber = el<HTMLDialogElement>('rehber');
  const kok = document.documentElement as EskiOge, belge = document as EskiBelge;
  const uygulama = matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || (navigator as unknown as { standalone?: boolean }).standalone === true;
  const iphone = /iPhone|iPod/.test(navigator.userAgent), olur = !iphone && !!(kok.requestFullscreen ?? kok.webkitRequestFullscreen);
  dugme.hidden = uygulama || (!olur && !iphone);
  const acik = () => !!(document.fullscreenElement ?? belge.webkitFullscreenElement);
  dugme.addEventListener('click', () => {
    if (!olur) { rehber.showModal(); return; }
    try {
      if (acik()) void (document.exitFullscreen ?? belge.webkitExitFullscreen)?.call(document);
      else void Promise.resolve((kok.requestFullscreen ?? kok.webkitRequestFullscreen)!.call(kok)).then(() => (screen.orientation as unknown as { lock?: (y: string) => Promise<void> }).lock?.('landscape')).catch(() => { /* reddedilirse oyun olduğu gibi sürer */ });
    } catch { /* desteklenmiyor */ }
  });
  document.addEventListener('fullscreenchange', () => { dugme.textContent = acik() ? 'Tam ekrandan çık' : 'Tam ekran'; });
}
