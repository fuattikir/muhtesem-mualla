export type Tur = 'zemin' | 'sandik' | 'yumusak' | 'kart' | 'siginak' | 'hareketli' | 'direk' | 'kat' | 'iskambil' | 'bardak' | 'dolap' | 'cam' | 'duvar';

export interface Yer { x: number; y: number; en: number; boy: number; tur: Tur; /** Hangi vagonun parçası. */ vagon?: number; /** Yalnızca aynada görünür. */ gizli?: boolean }
/** Mendilden yol: kayak aşağı kaydırır, köprü ağırlıkla esner, yay zıplatır. Soldan sağa (x, y) → (x2, y2). */
export interface Yol { x: number; y: number; x2: number; y2: number; tur: 'kayak' | 'kopru' | 'yay'; sark?: number; vagon?: number }
/** Tüneğinde bekler; yakınına atılan şapkayı kapıp yol boyunca uçar. */
export interface Kus { yol: [number, number][]; hiz?: number }
/** Paşa: bölgeye girenin şapkasını kapar, bildiği yere ya da simidin olduğu yere götürür. */
export interface PasaSahnesi { bolge: [number, number]; ev: { x: number; y: number }; gotur: { x: number; y: number }; /** Şapkadan çıkınca Paşa'nın sırtında başlayan uçuş. */ ucus?: number }
/** baca: aşağıdan y'ye kadar yükselir; kafes: yukarıdan y'ye kadar sarkar. */
export interface Engel { x: number; y: number; en: number; tur: 'baca' | 'kafes' }
export interface UcusSahnesi { x1: number; tavan: number; taban: number; kovala?: boolean; engeller: Engel[]; susam: [number, number][] }
/** Dokununca hedefteki çengele uçan simit. */
export interface Simit { x: number; y: number; hedef: { x: number; y: number } }
/** siyah: sağlam. kirmizi: basınca titrer, düşer, sonra yenisi gelir. kapali: şapka değince döner; aynı takımdakiler sırayla açılır. dagit: kaçışta öne atılan kart. */
export interface Kart { x: number; y: number; en: number; tur: 'siyah' | 'kirmizi' | 'kapali' | 'dagit'; takim?: string; /** Yarış takımı: kart açıldıktan bu kadar saniye sonra, üstünde kim olursa olsun kapanır. */ yaris?: number }
/** Dikey bölüm. sol/sag: iç sınırlar; kacisY'ye basınca Eldiven alttan gelir; tepe'den astar'ı delip dip'e düşülür. */
export interface KuleSahnesi { sol: number; sag: number; kartlar: Kart[]; kacisY: number; tepe: number; astar: number; dip: number; pullar: [number, number][]; engeller: [number, number][]; /** Karo Kızı'nın durduğu yerler. */ karo: [number, number][] }
/** Ağzı (x, y): yatıkta ağız düzlemi ve taban, dikte ağzın ortası ve kenarı. Giren, listedeki `es` numaralı bardaktan çıkar. fincan: yalnızca şapka sığar. capraz: yalnızca çıkılır, sağ yukarı fırlatır. gezer: iki yer arasında kayar. */
export interface Bardak { x: number; y: number; yon: 'sag' | 'sol' | 'yukari' | 'capraz'; es: number; tur?: 'fincan'; renk: number; boy?: number; gezer?: { x: number; y: number; dur: number } }
/** Üç bardaktan yıldızın altında olanı bulma. cikis: bilince çıkılacak bardak; verilmezse bölüm biter. */
export interface BulKarayi { x: [number, number, number]; y: number; ara: number; takas: number; hiz: number; cikis?: number }
/** Yıldıza asılı halka. (x, y): yıldız, ip: tutulan yere uzunluk. kilit: eşine geçmiştir, sallanmaz; Eldiven ayırıp usulca bu yıldıza asar. tel: tutunanı bu yıldıza kadar kaydırır. */
export interface Halka { x: number; y: number; ip: number; kilit?: { x: number; y: number; ip: number }; tel?: { x: number; y: number }; /** Çizim için: hangi yüz. */ yuz?: number }
/** Kenarına tutunanı döndüren dolunay. hiz: radyan/sn, artı saat yönü. */
export interface Dolunay { x: number; y: number; r: number; hiz: number }
/** Aynalı dolap odası. Mualla'nın yansıması eksenin öbür yanında aynı tuşlarla oynar; kapilar: biri birine, öteki öbürüne dayanınca `cikis`'a geçilir. */
export interface Oda { x0: number; x1: number; eksen: number; kapilar: [{ x: number; y: number }, { x: number; y: number }]; cikis: { x: number; y: number }; /** Dolap ortada değil, iki uçta. */ uclarda: boolean; /** Mualla'nın yanı örtülüdür; yalnızca yansımasına bakarak oynanır. */ perde: boolean }
/** ara: bu vagondan sonraki aralıkta sahanlık var mı, yoksa boşluk mu? uzun: ancak şapkayla geçilir. */
export interface Vagon { x: number; en: number; tur: 'yolcu' | 'yuk' | 'tente' | 'salon' | 'bas'; ara: 'sahanlik' | 'bos' | 'uzun' | 'yok' }
/** x: Mualla buraya varınca, uzak: bu kadar önünde belirir. */
export interface TrenOlay { x: number; tur: 'kapi' | 'bariyer' | 'makas'; uzak: number }
/** kancalar: kanca pedalı olan vagonlar; gelisler: Eldiven'in geldiği yerler; tunel: tünele girilen yer; son: ray buradan sonra biter. */
export interface TrenSahnesi { vagonlar: Vagon[]; olaylar: TrenOlay[]; hizlar: [number, number][]; kancalar: number[]; gelisler: number[]; tunel: number; son: number }
/** Göğüs hizasında testere: bütün Mualla'yı ikiye böler, bacaklar altından geçer. y: bıçağın ortası. gezer: bu kadar sağa sola gider. bant: üst yarıyı bu banda savurur. son: bölümü bitirir. */
export interface Testere { x: number; y: number; yari: number; gezer?: number; hiz?: number; bant?: number }
/** Üst yarının asıldığı ip; asılıyken `kapi` numaralı kapı açık durur. */
export interface Asma { x: number; y: number; kapi: number }
export interface Kapi { x: number; en: number; ust: number; alt: number }
/** Üst yarıyı x'ten x2'deki büyük bıçkıya taşıyan bant; bacaklar düğmeye basınca durur. */
export interface Bant { x: number; x2: number; y: number; hiz: number; buton: { x: number; y: number } }
/** kutu: Mualla'nın girip ikiye ayrıldığı yıldızlı kutu. */
export interface KutuSahnesi { /** Üstüne basanı ileri fırlatan yaylı kasaların sol uçları. */ yaylilar: number[]; kutu: { x: number; y: number }; testereler: Testere[]; asmalar: Asma[]; kapilar: Kapi[]; bantlar: Bant[]; /** Ortası (x, y): üst yarı sağ ucuna düşünce sol uçtaki bacaklar havaya fırlar. */ tahtalar: { x: number; y: number }[]; /** Yolun sonu: Mualla buraya varınca bitiş başlar. */ son: number }
/** Su dolu yer. ust: yüzeyi; çok yukarıdaysa baştan aşağı sudur. */
export interface Su { x: number; x2: number; ust: number; alt: number }
/** Tepesine şapka konunca suyun düzeyini değiştirir. gelgit: hıçkıran musluk; şapka hıçkırığını bir süre tutar. */
export interface Musluk { x: number; y: number; su: number; duzey?: [number, number]; gelgit?: boolean }
/** Uyuyan havalandırma borusu; ağzı (x, y). Değeni içine çeker, hapşırıp aci (derece, 90 yukarı) yönüne fırlatır. bitis: bu yüksekliğe varınca uçuş biter. */
export interface Manika { /** Yakalama alanının ek payı. */ pay?: number; x: number; y: number; aci: number; hiz: number; sure: number; dev?: boolean; bitis?: number }
/** Suyla inip çıkan eşya. */
export interface Yuzen { x: number; en: number; su: number; ust: number; alt: number; tur: 'simit' | 'fici' | 'sira' }
/** Üstündeki kabarcıklar nefes verir. */
export interface Kaynak { x: number; y: number; ust: number; tur: 'istiridye' | 'caydanlik'; /** Kabarcıkları içine gireni yukarı taşır. */ tasir?: boolean }
/** Gezen balon balığı; çarpanın nefesini alır. */
export interface Balon { x: number; y: number; dx: number; dy: number; hiz: number }
/** Kaçışta Mualla geçince arkasından kapanan kapı; seli `tut` saniye tutar. */
export interface Kapak { x: number; tut: number }
/** nisanlar: suda atılan şapkanın yöneldiği ızgaralar; dipler: [x, x2, y] buranın altına düşen lambaya döner; tipa: Mualla buraya varınca selX'ten sel boşalır; iplik: izlenen kırmızı ipliğin yolu. */
export interface DerinSahnesi { sular: Su[]; musluklar: Musluk[]; manikalar: Manika[]; yuzenler: Yuzen[]; kaynaklar: Kaynak[]; balonlar: Balon[]; kapaklar: Kapak[]; nisanlar: [number, number][]; dipler: [number, number, number][]; /** Açık denizde bundan yukarı yüzülmez. */ tavanlar: [number, number, number][]; gelgit?: { su: number; duzey: [number, number]; akar: number; durur: number }; tipa: number; tipaY: number; selX: number; iplik: [number, number][] }
/** Dansçı kılıç; vuruşlar müziğinkidir (saniyede iki). dik: (x, y) noktasına yukarıdan saplanır, saplıyken duvardır. kos: yatay durur, (x, y) geri dururken sol ucu; vuruşta `hamle` kadar atılır, üstündekini taşır. vur: döngünün kaçıncı vuruşunda, kal: kaç vuruş kalır. */
export interface Kilic { tur: 'dik' | 'kos'; x: number; y: number; vur: number; kal: number; dongu: number; hamle: number; renk: number; /** Müziği beklemez: altından geçilince iner, koşanın topuğunu sıyırır. */ kapan?: boolean }
/** Sarkan yama: şapka konunca Eldiven diker, Mualla şapkasından üstüne çıkar. (x, y): dikilince üstünün ortası. */
export interface Yama { x: number; y: number; en: number; /** İğnenin yolunda: iğne, dikilene kadar bekler. */ igne?: boolean }
/** Eldiven'in iğnesi: parcalar, iki kumaş arasındaki boşluklar; tepe: yayın yüksekliği. */
export interface IgneYolu { y: number; tepe: number; parcalar: [number, number][] }
/** n: adımın vuruş sayısı, kılıçlar sondan bir önceki vuruşta saplanır. dik: yukarıdan inenlerin sandık içindeki yeri, istenirse vuruştan kaç vuruş önce indiği (eksi); yan: [yön (1 soldan), tabandan yükseklik, uzunluk, saplı kalır mı]. */
export interface DansAdimi { n: number; dik?: (number | [number, number])[]; yan?: [1 | -1, number, number, boolean?][] }
export interface KilicSandigi { x: number; en: number; ust: number; alt: number; /** Girilen kapının eşiği. */ kapiAlt: number; /** Kapaktaki deliğin ortası. */ delik: number; dans: DansAdimi[] }
/** sokulme: Mualla buraya varınca astar sokukX'ten sökülmeye başlar. */
export interface KilicSahnesi { kiliclar: Kilic[]; yamalar: Yama[]; igne: IgneYolu; sokulme: number; sokukX: number; sandik: KilicSandigi }
/** Kaybolmuş eşya: yalnızca ışıktayken vardır, üstüne o zaman basılır. (x, y): üstünün sol ucu. sahne: her şey kaybolana kadar hep oradadır. */
export interface Kayip { x: number; y: number; en: number; ad: string; sahne?: boolean; /** Kaybolunca ışıkla da geri gelmez; ancak büyük lamba yanınca. */ kopuk?: boolean }
/** Teneke nöbetçi: ışık değince uyanıp kemerin altını keser, karanlıkta uyur. x: ortası, y: bastığı yer. */
export interface Nobetci { x: number; y: number }
/** Yakınına atılan şapkanın takılıp kaldığı askı; (x, y) şapkanın yeri. asili: yukarıdan sarkan kanca. */
export interface Aski { x: number; y: number; asili?: boolean }
/** Sallanan lamba: (x, y) asıldığı yer, aci: en çok ne kadar savrulduğu (radyan), sure: bir gidiş gelişi, r: ışığının yarıçapı. */
export interface Sarkac { x: number; y: number; ip: number; aci: number; sure: number; r: number }
/** Işığa gelen pervaneler: Mualla `kap`a varınca şapkayı kaparlar, yol boyunca önünde uçururlar. */
export interface PervaneYolu { kap: number; yol: [number, number][] }
/** Şapkanın dibi. giris: içeride bu kadar yürüyünce karşılaşılır; hedefler: karanlıkta geri getirilecekler (Karo Kızı, Paşa); lamba: büyük ışığın yeri. */
export interface DipSahnesi { x: number; x2: number; y: number; giris: number; sihirbaz: number; hedefler: { x: number; y: number }[]; lamba: { x: number; y: number } }
export interface IsikSahnesi { kayiplar: Kayip[]; nobetciler: Nobetci[]; askilar: Aski[]; sarkaclar: Sarkac[]; pervane: PervaneYolu; dip: DipSahnesi; /** Gölge oyunu perdesinin iki ucu. */ perde: [number, number] }
/** Boşluk: buraya atılan şapkayı Eldiven'in avcu y yüksekliğinde tutar. at: şapkayı tutunca götürdüğü yer, oradan atılan karşıya varır; guc: Mualla'yı ne kadar yükseğe attığı; salin: tutarken sağa sola ne kadar gezdiği. */
export interface AvucBolgesi { x: number; x2: number; y: number; at: number; guc: number; salin?: number }
/** Çaprazlanan kılıçlar: `acik` saniye açık, `kapali` saniye kapalı durur. */
export interface KilicKapisi { x: number; x2: number; y: number; acik: number; kapali: number; faz?: number }
/** Şapkanın yüzdüğü deniz: vapur altından fırlar, bacası (orta, tepe) noktasına kadar çıkar. */
export interface DenizSahnesi { x: number; x2: number; ust: number; orta: number; tepe: number }
/** Çatısına basılınca (dx, dy) kadar uçan tramvay. toplar: kalkıştan kaç saniye sonra çatıdan top yuvarlandığı. */
export interface UcanTramvay { x: number; y: number; en: number; dx: number; dy: number; sure: number; toplar: number[] }
/** Paşa'nın sırtında yukarı uçuş: x-x2 arasındaki bacadan ust'e. pasa: beklediği yer; kafesler: çarpılan kafesler. */
export interface YukariUcus { x: number; x2: number; ust: number; pasa: [number, number]; kafesler: [number, number][] }
export type Dost = 'testere' | 'tokmak' | 'kiz' | 'tramvay' | 'vapur' | 'bardak' | 'pasa';
/** sal: [yatay, dikey, saniye] kadar salınır; vapurun tepedeyken attığı daha yükseğe çıkar. */
export interface Tutar { x: number; y: number; kim: Dost; sal?: [number, number, number] }
/** Tepedeki zincir: x'ten sonra atılan şapkayı sıradaki dost tutar. avuc: hepsinin toplandığı avuç; isik: şapkanın ağzı. */
export interface Zincir { x: number; tutanlar: Tutar[]; avuc: { x: number; y: number; en: number }; isik: { x: number; y: number } }
/** omurga: yolun ortası, sökük bunun üstünde ilerler; taban: [x, y] buradan sonra bu y'nin altına düşeni Eldiven tutar; sokulme: söküğün başladığı x; hizlar: [x, hız]. kartlar: şapkanın altına kart gelen boşluk (y altı, ust üstü). */
export interface CikisSahnesi { omurga: [number, number][]; taban: [number, number][]; sokulme: number; hizlar: [number, number][]; avuclar: AvucBolgesi[]; kapilar: KilicKapisi[]; deniz: DenizSahnesi; yaylilar: [number, number][]; tramvay: UcanTramvay; kartlar: { x: number; x2: number; y: number; ust: number }; ucus: YukariUcus; zincir: Zincir; cemberler: { no: number; x: number; y: number }[] }
/** Basılınca dağılan, aynada karşılığı olmayan basamak. */
export interface Yalanci { x: number; y: number; en: number }
export interface Havuz { x: number; en: number; golge: number; /** Bu halkanın üstüne düşer; Eldiven onu ayırınca ışık söner. */ halka?: number }
export interface Gecis { ad: string; kenar: number; hedef: number; y: number; hedefY: number; arac: 'zipla' | 'sapka' }

export interface Bolum {
  en: number; /** Haritanın sol ucu; yazılmazsa 0. */ sol?: number;
  yerler: Yer[]; /** Yolu gösteren, toplanınca ezgi çalan küçük parçalar; üçüncü sayı varsa sandıktaki o figürle belirir. */ pullar?: [number, number, number?][];
  yollar?: Yol[];
  kuslar?: Kus[];
  pasa?: PasaSahnesi[];
  simitler?: Simit[];
  ucuslar?: UcusSahnesi[];
  kule?: KuleSahnesi;
  bardaklar?: Bardak[];
  bulKarayi?: BulKarayi[];
  halkalar?: Halka[];
  odalar?: Oda[];
  tren?: TrenSahnesi;
  ikiye?: KutuSahnesi;
  derin?: DerinSahnesi;
  kilic?: KilicSahnesi;
  isik?: IsikSahnesi;
  cikis?: CikisSahnesi;
  yalancilar?: Yalanci[];
  /** Bu x'ten sonrası aynanın içidir: ekran ters döner. */
  tersten?: [number, number];
  dolunaylar?: Dolunay[];
  /** Kaçışta Eldiven'in durup usulca ayırdığı geçmiş halkalar. */
  perdeler?: { x: number; y: number }[];
  /** Kaçış bu x'ten sonra biter, Eldiven çekilir. */
  kacisSonu?: number;
  /** Kameranın göstereceği en az yükseklik; eş bardaklar birlikte görünsün diye. */
  gorus?: number;
  /** Bunun altına düşen lambaya döner; verilmezse olağan sınır. */
  dusme?: number;
  havuzlar: Havuz[];
  makara?: { x0: number; x1: number; hiz: number; bekle: number };
  bayraklar: { x: number; y: number }[];
  /** `postaci`: uçarken toplanan harf. Bir güvercin gagasında taşır; biraz daha uzaktan alınır. */
  harfler: { harf: string; x: number; y: number; postaci?: boolean; /** Yalnızca kuleden düşerken görünür. */ dususte?: boolean }[];
  kacis: number;
  /** Kaçışta Eldiven'in hızı ve en çok ne kadar geride kalabileceği. */
  kovala?: { hiz: number; enUzak: number; yetis: number; ucar?: boolean; geri?: number; /** Mualla birden uzaklaşınca Eldiven en çok bu kadar geride belirir. */ isinla?: number; /** Kaçış başlarken ve lambadan sürdürünce Eldiven'in beklediği süre. */ nefes?: number };
  bitis: number;
  gecisler: Gecis[];
}

export const yer = (x: number, ust: number, en: number, tur: Tur, boy = 12): Yer => ({ x, y: ust, en, boy, tur });
