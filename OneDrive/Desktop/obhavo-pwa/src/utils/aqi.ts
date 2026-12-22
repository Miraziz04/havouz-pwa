import type { AqiStandard } from '../types/weather';

export interface AqiMeta {
  label: string;
  color: string;
  advice: string;
  pct: number;
}

export function getAqiMeta(val: number | undefined, std: AqiStandard): AqiMeta {
  if (val === undefined || Number.isNaN(val)) {
    return { label: 'Ma’lumot yo‘q', color: '#94a3b8', advice: 'Havo sifati ma’lumotlari hozircha mavjud emas.', pct: 0 };
  }
  if (std === 'eu') {
    if (val <= 20) return { label: 'Yaxshi', color: '#10b981', advice: 'Havo toza. Sayr va sport uchun qulay.', pct: Math.min(val / 120 * 100, 100) };
    if (val <= 40) return { label: 'Qoniqarli', color: '#84cc16', advice: 'Kundalik faoliyat uchun xavfsiz.', pct: Math.min(val / 120 * 100, 100) };
    if (val <= 60) return { label: 'O‘rtacha', color: '#eab308', advice: 'Sezgir shaxslar mashqlarni biroz kamaytirishi ma’qul.', pct: Math.min(val / 120 * 100, 100) };
    if (val <= 80) return { label: 'Yomon', color: '#f97316', advice: 'Tashqarida uzoq qolmaslik tavsiya etiladi.', pct: Math.min(val / 120 * 100, 100) };
    if (val <= 100) return { label: 'Juda yomon', color: '#ef4444', advice: 'Niqob taqish va oynalarni yopiq tutish tavsiya etiladi.', pct: Math.min(val / 120 * 100, 100) };
    return { label: 'O‘ta yomon', color: '#a855f7', advice: 'Imkon qadar uyda qoling.', pct: 100 };
  }
  if (val <= 50) return { label: 'Yaxshi', color: '#10b981', advice: 'Havo sifati a’lo. Tashqarida faol bo‘lish xavfsiz.', pct: Math.min(val / 300 * 100, 100) };
  if (val <= 100) return { label: 'O‘rtacha', color: '#eab308', advice: 'Ko‘pchilik uchun qoniqarli; sezgir insonlar ehtiyot bo‘lsin.', pct: Math.min(val / 300 * 100, 100) };
  if (val <= 150) return { label: 'Sezgir guruhlar uchun zararli', color: '#f97316', advice: 'Bolalar va keksalar tashqaridagi mashqlarni cheklasin.', pct: Math.min(val / 300 * 100, 100) };
  if (val <= 200) return { label: 'Zararli', color: '#ef4444', advice: 'Tashqarida uzoq yurishdan saqlaning, niqob taqing.', pct: Math.min(val / 300 * 100, 100) };
  if (val <= 300) return { label: 'Juda zararli', color: '#a855f7', advice: 'Derazalarni yopib, uyda qolish tavsiya etiladi.', pct: Math.min(val / 300 * 100, 100) };
  return { label: 'Xavfli', color: '#991b1b', advice: 'Ochiq havoga chiqmaslik qat’iy tavsiya etiladi.', pct: 100 };
}
