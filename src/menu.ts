import type * as Phaser from 'phaser';
import { afisi } from './adres';
import { biletciKur } from './biletci';
import { gecisiBirak, numarayaGec } from './gecis';
import { defter } from './kayit';
import { KUMPANYA, numara, NUMARA_SAYISI, oynanir } from './oyun/bolumler';
import type { Kumanda } from './sahne/girdi';
import type { Resimlik } from './resimlik';
import { el } from './sahne/ortak';
import { calar } from './ses/calar';

/** final: son bölümün dokunarak oynanan bitişi; öteki bitişler 'bitis' sayılır. */
type Yer = 'giris' | 'acilis' | 'oyun' | 'final' | 'sifir' | 'bitis' | 'program';
const AZ_HAREKET = matchMedia('(prefers-reduced-motion: reduce)');

/** Giriş ekranı, duraklatma penceresi ve bölüm sonu arasındaki geçişleri yönetir. */
export function menuKur(oyun: Phaser.Game, kumanda: Kumanda, resimlik: Resimlik) {
  const giris = el('giris'), basla = el<HTMLButtonElement>('basla'), bastan = el<HTMLButtonElement>('bastan'), durdur = el<HTMLButtonElement>('durdur');
  const pencere = el<HTMLDialogElement>('duraklat'), muzik = el<HTMLInputElement>('muzik'), efekt = el<HTMLInputElement>('efekt');
  const dik = matchMedia('(orientation: portrait) and (pointer: coarse)');
  let yer: Yer = 'giris', donusteAc = false;

  // --- Durma: pencere açıkken, telefon dik tutulurken ya da uygulama arkadayken oyun ilerlemez ---
  const oynaniyor = () => yer === 'acilis' || yer === 'oyun' || yer === 'final' || yer === 'sifir';
  const tazele = () => {
    const arkada = dik.matches || document.hidden;
    if (arkada && oynaniyor() && !pencere.open) donusteAc = true;
    if (!arkada && donusteAc) { donusteAc = false; ac(); }
    oyun.registry.set('durakladi', pencere.open || arkada);
    kumanda.etkin = oynaniyor() && !pencere.open; kumanda.birak();
    calar.kis(pencere.open && oynaniyor());
    if (arkada || (pencere.open && yer === 'final')) calar.duraklat(); else calar.surdur(); // finalin uzun parçaları sahneyle aynı anda akar: sahne durunca onlar da durur
  };
  const gec = (y: Yer) => { yer = y; durdur.hidden = !oynaniyor(); durdur.dataset.yer = y; tazele(); };

  function ac() {
    if (pencere.open) return;
    pencere.dataset.yer = yer;
    el('duraklatBaslik').textContent = yer === 'giris' ? 'Ayarlar' : 'Perde arası';
    el('duraklatDevam').textContent = yer === 'giris' ? 'Tamam' : 'Devam et';
    harfleriYaz(el('duraklatHarf'), bulunanlar(oyun.registry.get('bolumNo'))); sesiYaz(); vazgec();
    pencere.showModal(); tazele();
    if (matchMedia('(pointer: coarse)').matches) (document.activeElement as HTMLElement | null)?.blur(); // dokunmatikte odak halkası gereksiz
  }
  const kapat = () => { if (pencere.open) pencere.close(); };
  pencere.addEventListener('close', () => tazele());
  durdur.addEventListener('click', () => { durdur.blur(); ac(); });
  el('duraklatDevam').addEventListener('click', kapat);
  addEventListener('keydown', (e) => {
    if (e.repeat || (e.code !== 'Escape' && e.code !== 'KeyP')) return;
    if (!pencere.open && oynaniyor()) { e.preventDefault(); ac(); } else if (pencere.open && e.code === 'KeyP') kapat();
  });
  dik.addEventListener('change', tazele); document.addEventListener('visibilitychange', tazele);

  // --- Ses ---
  const sesiYaz = () => {
    const { muzik: m, efekt: e } = defter.veri;
    for (const [g, v] of [[muzik, m], [efekt, e]] as const) { g.value = String(v); g.style.setProperty('--dolu', `${v}%`); el<HTMLOutputElement>(`${g.id}Deger`).value = v ? `%${v}` : 'Kapalı'; }
    calar.duzeyler(m, e);
  };
  for (const g of [muzik, efekt]) {
    g.addEventListener('input', () => { defter.ayar(+muzik.value, +efekt.value); sesiYaz(); });
  }
  efekt.addEventListener('change', () => calar.cal('harf'));

  // --- Geri dönüşü olmayan seçimler ikinci dokunuşta uygulanır ---
  let bekleyen: { d: HTMLButtonElement; yazi: string; s: ReturnType<typeof setTimeout> } | undefined;
  const vazgec = () => { if (!bekleyen) return; clearTimeout(bekleyen.s); bekleyen.d.textContent = bekleyen.yazi; bekleyen.d.classList.remove('emin'); bekleyen = undefined; };
  const onayli = (d: HTMLButtonElement, soru: () => string, gerekli: () => boolean, yap: () => void) => d.addEventListener('click', () => {
    if (bekleyen?.d === d || !gerekli()) { vazgec(); yap(); return; }
    vazgec(); bekleyen = { d, yazi: d.textContent!, s: setTimeout(vazgec, 3500) }; d.textContent = soru(); d.classList.add('emin');
  });
  const silinsinMi = () => (yer === 'final' ? 'Final yarım kalsın mı?' : 'İlerleme silinsin mi?');

  // --- Oyun içi seçenekler ---
  el('sonLamba').addEventListener('click', () => { kapat(); oyun.events.emit('sonlamba'); });
  onayli(el<HTMLButtonElement>('bolumBastan'), silinsinMi, () => defter.devamVar, () => { defter.bastan(defter.veri.ilerleme.bolum); kapat(); oyun.events.emit('bolumbastan'); });
  onayli(el<HTMLButtonElement>('anaEkran'), silinsinMi, () => yer === 'final', () => { kapat(); anaEkran(); });
  const biletiAc = biletciKur(onayli, () => { girisiYaz(); resimlik.indir(defter.veri.ilerleme.bolum); });
  el('yedekAc').addEventListener('click', () => { kapat(); biletiAc(); });
  el('ayarlar').addEventListener('click', () => { void calar.ac(); ac(); });

  function anaEkran() {
    gecisiBirak(); el('bitis').hidden = true; kumanda.goster({ hareket: false, sapka: false }); calar.muzik('giris');
    for (const s of ['Oyun', 'Acilis', 'Sifir']) oyun.scene.stop(s);
    oyun.scene.start('Acilis'); gec('giris'); girisiYaz(); giris.classList.remove('gidiyor'); giris.classList.add('geliyor'); giris.hidden = false;
  }

  // --- Kapalı perde: telefonlar ilk dokunuştan önce ses çaldırmaz. O dokunuş perde ipini çeker, müzik başlar, başlık iner. ---
  const kapi = el<HTMLButtonElement>('kapi');
  const perdeyiCek = () => {
    if (kapi.disabled || kapi.classList.contains('cekildi')) return;
    void calar.ac(); calar.cal('sahne'); kapi.classList.add('cekildi'); removeEventListener('keydown', tusla);
    setTimeout(() => { kapi.hidden = true; giris.classList.remove('kapali'); giris.classList.add('geliyor'); basla.focus({ preventScroll: true }); basla.blur(); }, AZ_HAREKET.matches ? 0 : 340);
  };
  const tusla = (e: KeyboardEvent) => { if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || kapi.disabled) return; e.preventDefault(); perdeyiCek(); };
  kapi.addEventListener('click', perdeyiCek); addEventListener('keydown', tusla); calar.muzik('giris');

  // --- Giriş ekranı ---
  function girisiYaz() {
    const i = defter.veri.ilerleme, var_ = defter.devamVar, harf = i.harfler.filter(Boolean).length;
    basla.textContent = var_ ? 'Devam et' : 'Başla'; bastan.hidden = !var_; el('programAc').hidden = !Object.keys(defter.veri.biten).length;
    el('durum').textContent = var_ ? [`${i.bolum}. bölüm`, i.bayrak ? `${i.bayrak}. lamba` : '', harf ? `${harf} harf` : ''].filter(Boolean).join(', ') : '';
  }
  /** Başlık dekor gibi yukarı çekilir; sahne ancak ondan sonra başlar. */
  const sahneyiAc = (olay: 'basla' | 'devam' | 'sifir', y: Yer) => {
    void calar.ac(); basla.blur(); bastan.blur(); vazgec();
    if (giris.classList.contains('gidiyor')) return;
    giris.classList.remove('geliyor'); giris.classList.add('gidiyor'); calar.cal('sahne'); oyun.events.emit('cekil');
    setTimeout(() => { giris.hidden = true; gec(y); if (olay === 'sifir') void numarayaGec(oyun, 0, {}); else oyun.events.emit(olay); }, AZ_HAREKET.matches ? 220 : 820);
  };
  basla.addEventListener('click', () => (defter.devamVar ? sahneyiAc('devam', 'oyun') : sahneyiAc('basla', 'acilis')));
  onayli(bastan, silinsinMi, () => true, () => { resimlik.indir(1); defter.bastan(1); sahneyiAc('basla', 'acilis'); });

  // --- Bölüm sonu ---
  oyun.events.on('oyunbasladi', () => { gec('oyun'); new Image().src = afisi(oyun.registry.get('bolumNo')); }); // afiş önceden iner: bölüm internetsiz biterse de görünür
  oyun.events.on('bolumbitti', (final: boolean) => gec(final ? 'final' : 'bitis'));
  oyun.events.on('sonuc', () => { kapat(); gec('bitis'); });
  oyun.events.on('sifirbasladi', () => { gec('sifir'); new Image().src = afisi(0); });
  oyun.events.on('sifirbitti', () => { defter.sifirGoruldu(); gec('bitis'); sifirBitisi(); });
  const sifiriAc = () => { el('bitis').hidden = true; (document.activeElement as HTMLElement | null)?.blur(); void numarayaGec(oyun, 0, {}); };
  const bitistenCik = (olay: string) => { el('bitis').hidden = true; (document.activeElement as HTMLElement | null)?.blur(); oyun.events.emit(olay); };
  el('tekrar').addEventListener('click', () => (el('bitis').dataset.no === '0' ? sifiriAc() : bitistenCik('bolumbastan')));
  el('siradaki').addEventListener('click', () => { if (el('bitis').dataset.sifir) sifiriAc(); else if (el('bitis').dataset.no !== '0' && oynanir(defter.veri.ilerleme.bolum) && defter.veri.ilerleme.bolum > Number(el('bitis').dataset.no)) bitistenCik('siradaki'); else { el('bitis').hidden = true; anaEkran(); programAc(); } });

  // --- Gösteri programı: hazır numaralar oynanır, gerisi yakında ---
  function programAc() {
    const biletSec = (no: number) => {
      resimlik.indir(no); if (no && defter.veri.ilerleme.bolum !== no) defter.bastan(no);
      el('program').hidden = true; giris.hidden = false; if (no) sahneyiAc('devam', 'oyun'); else sahneyiAc('sifir', 'sifir');
    };
    programiYaz(async (no, bilet) => {
      if (!navigator.onLine && !(await resimlik.indiMi(no))) return inmemis(no); // kayıt yerinde kalsın diye açmadan söyler
      if (no && defter.yarim && defter.yarim.bolum !== no) biletiSor(no, bilet, () => biletSec(no)); else biletSec(no);
    });
    giris.hidden = true; el('program').hidden = false;
  }
  /** Yarım bir bölüm varken başka bilet: önce neyin silineceğini söyler, aynı bilete ikinci dokunuşta açar. Başka yere dokununca vazgeçer. */
  let sorulan: { no: number; t: number; geri: () => void } | undefined;
  const biletVazgec = () => { sorulan?.geri(); sorulan = undefined; };
  function inmemis(no: number) {
    biletVazgec(); const durum = el('programDurum'), eski = durum.textContent; durum.classList.add('uyari');
    durum.textContent = `İnternet yok. ${no ? `${no}. bölüm` : 'Sıfırıncı gece'} daha inmemiş, internet gelince açılır.`;
    sorulan = { no: -1, t: 0, geri: () => { durum.textContent = eski; durum.classList.remove('uyari'); } };
  }
  function biletiSor(no: number, bilet: HTMLElement, ac2: () => void) {
    if (sorulan?.no === no) { if (performance.now() - sorulan.t > 450) { biletVazgec(); ac2(); } return; } // çift dokunuş onay sayılmaz
    biletVazgec(); const i = defter.yarim!, h = i.harfler.filter(Boolean).length, ad = bilet.querySelector('.ad')!, durum = el('programDurum'), eski = [ad.textContent, durum.textContent];
    ad.textContent = `${i.bolum}. bölümdeki yerin silinsin mi?`; bilet.classList.add('emin'); durum.classList.add('uyari');
    durum.textContent = `${i.bolum}. bölüm yarım: ${[i.bayrak ? `${i.bayrak}. lambadasın` : '', h ? `${h} harfin var` : ''].filter(Boolean).join(', ')}. Bu bileti açarsan silinir, eminsen bir daha dokun.`;
    sorulan = { no, t: performance.now(), geri: () => { [ad.textContent, durum.textContent] = eski; bilet.classList.remove('emin'); durum.classList.remove('uyari'); } };
  }
  el('program').addEventListener('click', (e) => { if (!(e.target as Element).closest('button.bilet')) biletVazgec(); });
  el('programAc').addEventListener('click', () => { void calar.ac(); programAc(); });
  el('programGeri').addEventListener('click', () => { biletVazgec(); el('program').hidden = true; giris.hidden = false; girisiYaz(); });
  el('bitisAna').addEventListener('click', anaEkran); el('hazirlikAna').addEventListener('click', anaEkran);

  sesiYaz(); tazele();
  return {
    /** Resimler hazır: giriş müziğini de kısa bir süre bekler, sonra ip çekilebilir. */
    async hazir() {
      basla.disabled = false; el('ayarlar').hidden = false; girisiYaz();
      await Promise.race([calar.hazirla('giris', 'sahne'), new Promise((r) => setTimeout(r, 5000))]);
      el('kapiYazi').textContent = 'İpi çek'; kapi.disabled = false;
    },
  };
}

const EK = ['', 'i', 'si', 'ü', 'ü', 'i', 'sı', 'si', 'i', 'u', 'u', 'i', 'si', 'ü'];
/** Amacın neresindeyiz: "13 numaranın 2'si cepte". */
const hazirSayisi = () => { const n = Object.keys(defter.veri.biten).length; return n >= NUMARA_SAYISI ? `${NUMARA_SAYISI} numaranın ${n}'${EK[n]} de cepte` : n ? `${NUMARA_SAYISI} numaranın ${n}'${EK[n]} cepte` : `${NUMARA_SAYISI} numaralık bir gösteri kuruluyor`; };

const HARF_HEPSI = NUMARA_SAYISI * 6;
/** Ad tamam: 13 numara bitti, 78 harfin hepsi bulundu. */
const adTamam = () => defter.harfSayisi >= HARF_HEPSI;

/** Sıfırıncı gecenin sonu: yeni afiş. */
function sifirBitisi() {
  const b = el('bitis'), s = el('siradaki'), a = el<HTMLImageElement>('afis'); b.dataset.no = '0'; delete b.dataset.sifir; el('bitisPul').hidden = true; el('bitisBaslik').textContent = 'Sıfırıncı gece'; harfleriYaz(el('bitisHarf'), Array(6).fill(true));
  el('bitisYazi').textContent = 'Meğer onu aramaya girmişim. İki bin gece kaçtım sandım, Eldiven de bir kere olsun söylemedi.'; a.src = afisi(0); a.classList.remove('soluk'); el('tekrar').textContent = 'Yeniden izle'; s.textContent = 'Programa bak'; b.hidden = false; s.focus({ preventScroll: true });
}

/** Bölüm sonu ekranı. */
export function bitisiYaz(no: number, bulunan: boolean[], pul?: { ad: string; sayi: number; hepsi: number }) {
  const harfler = Array.from({ length: 6 }, (_, i) => !!(bulunan[i] || defter.veri.biten[no]?.[i])); // önceki oynayışlarda bulunanlar da sayılır
  const P = el('bitisPul'); P.hidden = !pul; if (pul) { P.textContent = `${pul.ad} ${pul.sayi}/${pul.hepsi}`; P.classList.toggle('tamam', pul.sayi === pul.hepsi); }
  const n = harfler.filter(Boolean).length, b = numara(no), sonra = oynanir(no + 1), s = el('siradaki'), tamam = adTamam() && !defter.veri.sifir, bitti = Object.keys(defter.veri.biten).length >= NUMARA_SAYISI && !adTamam(); if (tamam) el('bitis').dataset.sifir = '1'; else delete el('bitis').dataset.sifir; el('tekrar').textContent = 'Tekrar oyna';
  el('bitis').dataset.no = String(no); el('bitisBaslik').textContent = b.ad; harfleriYaz(el('bitisHarf'), harfler);
  const bilgi = Object.assign(document.createElement('small'), { textContent: `${hazirSayisi()}.${n < 6 && no < NUMARA_SAYISI ? ` Afişin renklenmesine ${6 - n} harf kaldı.` : ''}${tamam ? ' Adımın bütün harfleri yerine oturdu, bir şey hatırlıyorum.' : bitti ? ` Adımdan ${HARF_HEPSI - defter.harfSayisi} harf hâlâ kayıp, tamamlansa bir şey hatırlayacağım.` : ''}` }); el('bitisYazi').replaceChildren(b.son, bilgi);
  const a = el<HTMLImageElement>('afis'); a.src = afisi(no); a.classList.toggle('soluk', n < 6 && no < NUMARA_SAYISI); // son numaranın afişi her zaman renklidir: gösteri tamamlandı
  s.textContent = tamam ? 'Sıfırıncı gece' : sonra ? 'Sıradaki numara' : 'Programa bak'; el('bitis').hidden = false; s.focus({ preventScroll: true });
}

/** 13 bilet ve Sıfırıncı gece: oynanabilenler düğmedir. */
function programiYaz(sec: (no: number, bilet: HTMLElement) => void) {
  const ekip = KUMPANYA.filter(([no]) => defter.veri.biten[no]).map(([, ad]) => ad);
  el('programDurum').textContent = hazirSayisi() + (ekip.length ? `. Kumpanya: Mualla, ${ekip.join(', ')}` : ''); el('program').classList.toggle('altin', adTamam()); // bütün harfleri bulanın biletleri yaldızlanır
  el('biletler').replaceChildren(...Array.from({ length: NUMARA_SAYISI }, (_, i) => {
    const no = i + 1, li = document.createElement('li'), acik = oynanir(no) && (no === 1 || !!defter.veri.biten[no - 1]), biten = defter.veri.biten[no], k = document.createElement(acik ? 'button' : 'div');
    k.className = `bilet${acik ? '' : ' kapali'}${biten ? ' hazir' : ''}`; k.append(Object.assign(document.createElement('b'), { textContent: String(no) }), Object.assign(document.createElement('span'), { className: 'ad', textContent: acik ? numara(no).ad : 'Sırası gelince' }));
    if (acik) { (k as HTMLButtonElement).type = 'button'; const h = document.createElement('span'); h.className = 'harfler'; harfleriYaz(h, biten ?? []); k.append(h); k.addEventListener('click', () => sec(no, k)); }
    li.append(k); return li;
  }), sifirBileti(sec));
}

/** Son bilet: ad tamamlanana kadar kaç harf bulunduğunu gösterir, sonra eski bir film karesine döner. */
function sifirBileti(sec: (no: number, bilet: HTMLElement) => void) {
  const acik = adTamam(), li = document.createElement('li'), k = document.createElement(acik ? 'button' : 'div'), yaz = (e: string, c: string, m: string) => Object.assign(document.createElement(e), { className: c, textContent: m });
  k.className = `bilet sifir${acik ? '' : ' kapali'}`; k.append(yaz('b', '', '0'), yaz('span', 'ad', 'Sıfırıncı gece'), yaz('span', 'sayac', acik ? '' : `${defter.harfSayisi}/${HARF_HEPSI} harf`)); if (acik) { (k as HTMLButtonElement).type = 'button'; k.addEventListener('click', () => sec(0, k)); } li.append(k); return li;
}

/** Bölümde şimdiye kadar bulunan bütün harfler: bu oynayışta alınanlar ve daha önce bölümü bitirirken bulunanlar. */
export function bulunanlar(no = defter.veri.ilerleme.bolum) { const i = defter.veri.ilerleme, eski = defter.veri.biten[no] ?? []; return Array.from({ length: 6 }, (_, n) => !!(eski[n] || (i.bolum === no && i.harfler[n]))); }

/** Bulunan harfleri dolu, eksikleri soluk yazar. */
export function harfleriYaz(kutu: HTMLElement, harfler: boolean[]) {
  kutu.replaceChildren(...'MUALLA'.split('').map((h, i) => { const s = document.createElement('span'); s.textContent = h; if (harfler[i]) s.className = 'var'; return s; }));
  kutu.setAttribute('aria-label', `6 harften ${harfler.filter(Boolean).length} tanesi bulundu`);
}
