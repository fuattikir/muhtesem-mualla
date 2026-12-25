/** Bilgisayarda oynayana tuşları gösterir: girişte, oyun içinde ve duraklatma penceresinde aynı çizimle. */
const ok = (d: string) => `<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`;
const TUSLAR = {
  yuru: [`<kbd>${ok('M21 12H4m7-7-7 7 7 7')}</kbd><kbd>${ok('M3 12h17m-7-7 7 7-7 7')}</kbd>`, 'yürü'],
  zipla: ['<kbd>Boşluk</kbd>', 'zıpla'],
  sapka: ['<kbd>X</kbd>', 'şapka'],
  duraklat: ['<kbd>Esc</kbd>', 'duraklat'],
} as const;
export type Tus = keyof typeof TUSLAR;

export function tuslariYaz(kutu: HTMLElement, adlar: Tus[]) {
  kutu.innerHTML = adlar.map((a) => `<span class="tusu" data-tus="${a}">${TUSLAR[a][0]} <span>${TUSLAR[a][1]}</span></span>`).join('');
}
