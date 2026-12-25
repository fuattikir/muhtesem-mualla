import * as Phaser from 'phaser';
import './stil.css';
import { calar } from './ses/calar';
import { Acilis } from './sahne/acilis';
import { Kumanda } from './sahne/girdi';
import { el } from './sahne/ortak';
import { Oyun } from './sahne/oyun';
import { tamEkranKur } from './tamekran';

const kutu = el('oyun');
export const kumanda = new Kumanda(el('dokunma'));
const yogunluk = () => Math.min(devicePixelRatio || 1, 2.5);
const olcu = () => ({ width: Math.max(1, Math.round(kutu.clientWidth * yogunluk())), height: Math.max(1, Math.round(kutu.clientHeight * yogunluk())) });

class Yukle extends Phaser.Scene {
  constructor() { super('Yukle'); }
  preload() {
    for (const a of ['mualla', 'dekor']) this.load.atlas(a, `resim/${a}.webp`, `resim/${a}.json`);
    for (const r of ['arkaplan', 'istanbul', 'tepeler', 'perde']) this.load.image(r, `resim/${r}.webp`);
    const d = el<HTMLButtonElement>('basla');
    this.load.on('progress', (p: number) => { d.textContent = `Yükleniyor %${Math.round(p * 100)}`; });
    this.load.on('loaderror', () => { d.textContent = 'Yüklenemedi, sayfayı yenile'; this.registry.set('hata', true); });
  }
  create() {
    if (this.registry.get('hata')) return;
    this.scene.launch('Acilis', { bekle: true });
    const d = el<HTMLButtonElement>('basla'); d.disabled = false; d.textContent = 'Başla';
  }
}

const oyun = new Phaser.Game({
  type: Phaser.AUTO, parent: kutu, backgroundColor: '#0E5552', ...olcu(),
  scale: { mode: Phaser.Scale.NONE }, audio: { noAudio: true }, input: { keyboard: false, mouse: false, touch: false, gamepad: false },
  render: { antialias: true, powerPreference: 'high-performance' }, banner: false, scene: [Yukle, Acilis, Oyun],
});
oyun.registry.set('kumanda', kumanda);

const boyutla = () => { const o = olcu(); if (o.width !== oyun.scale.width || o.height !== oyun.scale.height) oyun.scale.resize(o.width, o.height); };
new ResizeObserver(boyutla).observe(kutu);

// Telefon dik tutulurken ya da uygulama arkadayken oyun durur.
const dik = matchMedia('(orientation: portrait) and (pointer: coarse)');
const durumla = () => {
  const dur = dik.matches || document.hidden;
  kumanda.birak();
  oyun.registry.set('durakladi', dur);
  if (dur) calar.duraklat(); else calar.surdur();
};
dik.addEventListener('change', durumla); document.addEventListener('visibilitychange', durumla); durumla();
addEventListener('touchend', () => calar.surdur(), { passive: true });

const dokunmatik = matchMedia('(pointer: coarse)').matches;
el('ipucu').textContent = dokunmatik ? '' : 'Oklar: yürü   Boşluk: zıpla   X: şapka';
const sesD = el('ses');
sesD.addEventListener('click', () => { calar.sessiz = !calar.sessiz; sesD.classList.toggle('kapali', calar.sessiz); sesD.setAttribute('aria-label', calar.sessiz ? 'Sesi aç' : 'Sesi kapat'); sesD.blur(); });

calar.indir();
tamEkranKur();
el('basla').addEventListener('click', () => {
  void calar.ac(); const g = el('giris'); g.classList.add('gidiyor'); setTimeout(() => (g.hidden = true), 400);
  sesD.hidden = false; el('basla').blur(); oyun.events.emit('basla');
});
el('tekrar').addEventListener('click', () => { el('bitis').hidden = true; el('tekrar').blur(); oyun.events.emit('tekrar'); });
document.addEventListener('gesturestart', (e) => e.preventDefault());

Object.assign(window, { __oyun: oyun });
