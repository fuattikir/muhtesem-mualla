import { BOS, type Girdi } from '../oyun/dunya';

type Ad = keyof Girdi;
const TUSLAR: Record<string, Ad> = {
  ArrowLeft: 'sol', KeyA: 'sol', ArrowRight: 'sag', KeyD: 'sag',
  Space: 'zipla', ArrowUp: 'zipla', KeyW: 'zipla', KeyX: 'sapka', KeyK: 'sapka', ShiftLeft: 'sapka', ShiftRight: 'sapka',
};

/** Klavye ve dokunmatik düğmeleri tek bir girdide toplar. */
export class Kumanda {
  private tus = new Set<Ad>();
  private parmak = new Set<Ad>();
  /** Hızlı bir dokunuş iki kare arasında başlayıp bitse bile kaybolmaz. */
  private bekleyen = new Set<Ad>();
  private dugmeler: Record<Ad, HTMLElement>;
  /** Menü açıkken tuşlar oyuna değil menüye gider. */
  etkin = false;

  constructor(private alan: HTMLElement) {
    const al = (ad: string) => alan.querySelector<HTMLElement>(`[data-dugme=${ad}]`)!;
    this.dugmeler = { sol: al('sol'), sag: al('sag'), zipla: al('zipla'), sapka: al('sapka') };
    addEventListener('keydown', (e) => { const a = TUSLAR[e.code]; if (!a || !this.etkin) return; e.preventDefault(); if (!e.repeat) { this.tus.add(a); this.bekleyen.add(a); } });
    addEventListener('keyup', (e) => { const a = TUSLAR[e.code]; if (a) this.tus.delete(a); });
    for (const t of ['touchstart', 'touchmove', 'touchend', 'touchcancel'] as const) {
      alan.addEventListener(t, (e) => { e.preventDefault(); this.dokun(e.touches); }, { passive: false });
    }
    addEventListener('blur', () => this.birak());
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.birak(); });
  }

  birak() { this.tus.clear(); this.parmak.clear(); this.bekleyen.clear(); this.isikla(); }

  oku(): Girdi {
    const g: Girdi = { ...BOS };
    for (const a of [...this.tus, ...this.parmak, ...this.bekleyen]) g[a] = true;
    this.bekleyen.clear();
    return g;
  }

  /** Her parmağı en yakın düğmeye verir; düğmenin biraz dışına basmak da sayılır. */
  private dokun(parmaklar: TouchList) {
    const yeni = new Set<Ad>(), orta = innerWidth / 2;
    for (const p of parmaklar) {
      const adaylar: Ad[] = p.clientX < orta ? ['sol', 'sag'] : ['zipla', 'sapka'];
      let secilen: Ad | undefined, enYakin = 120;
      for (const a of adaylar) {
        const k = this.dugmeler[a].getBoundingClientRect(), u = Math.hypot(p.clientX - (k.left + k.width / 2), p.clientY - (k.top + k.height / 2)) - k.width / 2;
        if (k.width && u < enYakin) { enYakin = u; secilen = a; }
      }
      if (secilen) yeni.add(secilen);
    }
    for (const a of yeni) if (!this.parmak.has(a)) this.bekleyen.add(a);
    this.parmak = yeni; this.isikla();
  }

  private isikla() { for (const [a, d] of Object.entries(this.dugmeler)) d.classList.toggle('basili', this.parmak.has(a as Ad)); }

  /** Şapka o an atılamıyorsa düğmesi soluklaşır. */
  sapkaHazir(hazir: boolean) { this.dugmeler.sapka.classList.toggle('soluk', !hazir); }

  goster(ne: { hareket: boolean; sapka: boolean; vurgu?: boolean }) {
    for (const a of ['sol', 'sag', 'zipla'] as const) this.dugmeler[a].hidden = !ne.hareket;
    this.dugmeler.sapka.hidden = !ne.sapka;
    this.dugmeler.sapka.classList.toggle('vurgu', !!ne.vurgu);
    this.alan.classList.toggle('acik', ne.hareket || ne.sapka);
  }
}
