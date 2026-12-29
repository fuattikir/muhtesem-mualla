import { BOS, type Girdi } from '../oyun/dunya';
import { tuslariYaz, type Tus } from '../tuslar';

type Ad = keyof Girdi;
/** Asıl düzen: A D yürü, W zıpla, boşluk şapka. Oklar, X, K ve Shift de çalışır. */
const TUSLAR: Record<string, Ad> = {
  ArrowLeft: 'sol', KeyA: 'sol', ArrowRight: 'sag', KeyD: 'sag',
  KeyW: 'zipla', ArrowUp: 'zipla', Space: 'sapka', KeyX: 'sapka', KeyK: 'sapka', ShiftLeft: 'sapka', ShiftRight: 'sapka',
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
  /** Aynanın içinde ekran ters durur: sağ düğme yine ekranın sağına götürür. */
  ters = false;

  /** Bölümde bir kez kullanılan tuşun ipucu bir daha çıkmaz. */
  private ogrendi = new Set<Tus>();
  /** Mualla tuşlara gerçekten karşılık verirken açıktır. */
  ogreniyor = false;

  constructor(private alan: HTMLElement, private tuslar: HTMLElement) {
    tuslariYaz(tuslar, ['yuru', 'zipla', 'sapka']); for (const t of tuslar.children) (t as HTMLElement).hidden = true;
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

  private tusu(a: Tus) { return this.tuslar.querySelector<HTMLElement>(`[data-tus=${a}]`)!; }
  private ogren(a: Ad) {
    const t: Tus = a === 'sol' || a === 'sag' ? 'yuru' : a; if (t === 'sapka' || this.ogrendi.has(t)) return;
    const e = this.tusu(t); this.ogrendi.add(t); e.classList.add('bitti'); setTimeout(() => { e.hidden = true; }, 950); // solduktan sonra yer kaplamasın
  }

  birak() { this.tus.clear(); this.parmak.clear(); this.bekleyen.clear(); this.isikla(); }

  oku(): Girdi {
    const g: Girdi = { ...BOS };
    for (const a of [...this.tus, ...this.parmak, ...this.bekleyen]) g[a] = true;
    if (this.ogreniyor) for (const a of [...this.tus, ...this.bekleyen]) this.ogren(a);
    this.bekleyen.clear(); if (this.ters) [g.sol, g.sag] = [g.sag, g.sol];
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
  sapkaHazir(hazir: boolean, disarida = false) { const c = this.dugmeler.sapka.classList; c.toggle('soluk', !hazir); c.toggle('disarida', disarida && hazir); }

  /** Basılı tutulan şapka düğmesinin çevresi ne kadar doldu (0-1); verilmezse halka kalkar. */
  dolu(u?: number) { const e = this.dugmeler.sapka; e.classList.toggle('halka', u !== undefined); if (u !== undefined) e.style.setProperty('--dolu', `${Math.round(Math.min(1, u) * 360)}deg`); }

  /** yazi: şapka tuşunun o anda ne yapacağı. basiliTut: zıpla tuşuna basılı tutmayı gösterir. */
  goster(ne: { hareket: boolean; sapka: boolean; vurgu?: boolean; yazi?: string; basiliTut?: boolean; ziplaYazi?: string; /** Tam basılacak an: düğme parlar. */ simdi?: boolean; /** Sağ yön düğmesinin üstünde: nereye yürüneceği. */ sagYazi?: string; /** Yazı sağa değil sola çağırır. */ solda?: boolean; /** Yazı oyunun içindeki künyede duruyor: düğme yalnız çağırır. */ kunyede?: boolean; /** Bitişte yalnız bu düğme kalır. */ yalniz?: 'zipla' }) {
    for (const t of ['yuru', 'zipla'] as const) this.tusu(t).hidden = !ne.hareket || this.ogrendi.has(t);
    const z = this.tusu('zipla'); z.lastElementChild!.textContent = ne.ziplaYazi ?? (ne.basiliTut ? 'basılı tut' : 'zıpla'); z.classList.toggle('cagir', !!(ne.basiliTut || ne.ziplaYazi)); if (ne.basiliTut || ne.ziplaYazi) { z.hidden = false; z.classList.remove('bitti'); }
    this.dugmeler.zipla.classList.toggle('tut', !!ne.basiliTut); this.dugmeler.zipla.classList.toggle('vurgu', !!ne.ziplaYazi); this.dugmeler.zipla.dataset.yazi = ne.kunyede ? '' : ne.ziplaYazi ?? ''; this.dugmeler.zipla.classList.toggle('simdi', !!ne.simdi); z.classList.toggle('simdi', !!ne.simdi);
    const w = this.tusu('yuru'); w.lastElementChild!.textContent = ne.sagYazi ?? 'yürü'; w.classList.toggle('cagir', !!ne.sagYazi); if (ne.sagYazi) { w.hidden = false; w.classList.remove('bitti'); }
    const ileri = this.dugmeler[this.ters !== !!ne.solda ? 'sol' : 'sag'], geri = this.dugmeler[this.ters !== !!ne.solda ? 'sag' : 'sol']; ileri.classList.toggle('vurgu', !!ne.sagYazi); ileri.dataset.yazi = ne.kunyede ? '' : ne.sagYazi ?? ''; geri.classList.remove('vurgu'); geri.dataset.yazi = '';
    const s = this.tusu('sapka'); s.hidden = !ne.vurgu; s.classList.add('cagir'); if (ne.yazi) s.lastElementChild!.textContent = ne.yazi;
    for (const a of ['sol', 'sag', 'zipla'] as const) this.dugmeler[a].hidden = !ne.hareket && ne.yalniz !== a;
    this.dugmeler.sapka.hidden = !ne.sapka;
    this.dugmeler.sapka.classList.toggle('vurgu', !!ne.vurgu); this.dugmeler.sapka.dataset.yazi = ne.vurgu && !ne.kunyede ? ne.yazi ?? '' : '';
    this.alan.classList.toggle('acik', ne.hareket || ne.sapka || !!ne.yalniz);
  }
}
