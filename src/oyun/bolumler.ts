import type { Bolum } from './bolum';
import { BOLUM1 } from './bolum1';
import { BOLUM2 } from './bolum2';
import { BOLUM3 } from './bolum3';
import { BOLUM4 } from './bolum4';
import { BOLUM5 } from './bolum5';
import { BOLUM6 } from './bolum6';
import { BOLUM7 } from './bolum7';
import { BOLUM8 } from './bolum8';
import { BOLUM9 } from './bolum9';
import { BOLUM10 } from './bolum10';
import { BOLUM11 } from './bolum11';
import { BOLUM12 } from './bolum12';
import { BOLUM13 } from './bolum13';

/** Gösterinin tamamı 13 numaradır; burada yalnızca oynanabilenler durur. */
export const NUMARA_SAYISI = 13;
export interface Numara { bolum: Bolum; ad: string; /** Lambaların yeri değişince artar: eski yapıda kalınmış lamba geçersizdir, bölüm başından sürdürülür. */ yapi?: number; /** Bölüm başındaki ara yazı. */ giris: string; /** Bölüm bitince, amacın neresinde olduğumuz. */ son: string }
/** Kumpanyaya katılanlar: bölüm numarası ve ad. */
export const KUMPANYA: [number, string][] = [[3, 'Paşa'], [4, 'Karo Kızı'], [13, 'Eldiven'], [13, 'Sihirbaz']];
export const NUMARALAR: Record<number, Numara> = {
  1: { bolum: BOLUM1, ad: 'Şapkadan Tavşan', giris: 'İki bin gece kulağından çekip çıkardılar. Bu gece şapkadan kendi çıkacak.', son: 'İlk kez şapkadan kendi çıktı.' },
  2: { bolum: BOLUM2, ad: 'Bitmeyen Mendil', giris: 'Yok oldu sanılan her şey buraya düşmüş. Bunlarla bir gösteri kurulur.', son: 'Artık kendi gösterisi var. Şimdi numaraları toplama zamanı.' },
  3: { bolum: BOLUM3, ad: 'Güvercinler', giris: 'Her gösteride bir güvercin kayboldu, yerine benzeri çıktı. Seyirci anlamadı. Güvercinler anladı.', son: 'Paşa artık gösteride. Şapkadan vazgeçmedi, yalnızca bekliyor.' },
  4: { bolum: BOLUM4, ad: 'İskambil Kulesi', giris: 'Siyah kart bekler, kırmızı kart beklemez. Sırtını dönen ise şapkaya yüzünü döner.', son: 'Kule yıkıldı, hanımı kaldı. Son kartını cebine koydu, kumpanyaya katıldı.' },
  5: { bolum: BOLUM5, ad: 'Üç Bardak', giris: 'Birine giren öbüründen çıkar. Hızlı giren, hızlı çıkar. Yıldızı gözünden ayırma.', son: 'Son bardağın altından bir eldiven çıktı. İçi boştu. Mualla onu orada bırakamadı.' },
  6: { bolum: BOLUM6, ad: 'Halkalar', giris: 'Altında yer yok, üstünde yıldız var. Tutun, sallan, tam savrulurken bırak.', son: 'Eldiven tek bir halkayı bile kırmadı. Düşeni tuttu, yerine astı. Kızgın biri böyle yapmaz.' },
  7: { bolum: BOLUM7, ad: 'Aynalı Dolap', giris: 'Sen sağa, o sola. İkiniz birden varmazsanız dolap ağzını açmaz.', son: 'Aynada sahne vardı, masa vardı, Eldiven vardı. Kolun ucunda kimse yoktu.' },
  8: { bolum: BOLUM8, ad: 'Havada Duran Tavşan', giris: 'Bir gösteride kaybolan tramvay, yıllardır son durağını arıyor. Onu durağına götür, o da gösterine katılsın.', son: 'Ray bitti, tavşan havada durdu, tramvay da onunla. Artık bir numaran daha var, bir de tramvayın.' },
  9: { bolum: BOLUM9, ad: 'İkiye Bölünen Kutu', giris: 'Üst yarın ağırdır, bacakların hafif. Şapkadan yalnız üst yarın çıkar, bacakların kendi yolunu bulur.', son: 'Eldiven onu yakaladı ama kulağından çekmedi. Kenara koydu, şapkada başka birini aradı.' },
  10: { bolum: BOLUM10, ad: 'Kayıp Vapur', giris: 'İpliğin ucu suyun dibinde uyuyan bir vapura iniyor. Mualla suda nefes alamaz. Neyse ki şapkanın içi hava dolu.', son: 'Afişteki sihirbazın tek eli çıplaktı. Eldiven o eli hemen tanıdı.' },
  11: { bolum: BOLUM11, ad: 'Kılıç Sandığı', giris: 'Şapka dikişlerinden sökülüyor. Eldiven yukarıdan dikmeye çalışıyor ama göremiyor. Şapkanı nereye atarsan orayı diker.', son: 'Kılıçlar yırtığı toplu iğne gibi tuttu. Uzun sürmez. Dipte tek bir ışık yanıyor.' },
  12: { bolum: BOLUM12, ad: 'Büyük Kayboluş', giris: 'Şapkanın dibi. Işık nereye değerse, kaybolan oraya geri gelir. Bu gece ışık senin şapkanda.', son: 'Yok etmeyi biliyordu, geri getirmeyi hiç öğrenememişti. Mualla ona gösterdi.' },
  13: { bolum: BOLUM13, ad: 'Şapkadan Sihirbaz', yapi: 2, giris: 'Şapka sökülüyor, çıkmayı bilen tek kişi Mualla. Dostları ona merdiven oldu. Sözü var: çıkınca hepsini geri çekecek.', son: 'Yok etmek numaranın yarısıydı. Öbür yarısını Mualla tamamladı.' },
};
export const oynanir = (no: number) => no in NUMARALAR;
export const yapisi = (no: number) => NUMARALAR[no]?.yapi ?? 1;
export const numara = (no: number) => NUMARALAR[no] ?? NUMARALAR[1];
