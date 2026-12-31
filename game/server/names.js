// Làm sạch tên người chơi: bỏ ký tự lạ, gộp khoảng trắng, dài nhất 14 chữ
export const sachTen = s => String(s ?? '').normalize('NFC').replace(/[\p{C}\p{Zl}\p{Zp}]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 14).trim();

// Làm sạch lời chúc trong đêm hội Tết: như tên, dài nhất 80 chữ; có địa chỉ web, số điện thoại hay chữ tục thì bỏ cả câu
const TUC = /(^|[^\p{L}])(đ[ịĩ]t|đ[éẹ]o|l[ồô]n|c[ặă]c|bu[ồô]i|đ[ĩỹ]|đm|dcm|đcm|vcl|vkl|clgt|cc|fuck|shit|bitch|porn|sex)(?![\p{L}])/iu;
export const sachLoi = s => {
  const t = String(s ?? '').normalize('NFC').replace(/[\p{C}\p{Zl}\p{Zp}]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 80).trim();
  return /https?:|www\.|[\w-]+\.(com|net|org|vn|xyz|top|info|me|io|gg|ly)\b/i.test(t) || t.replace(/[\s.-]/g, '').match(/\d{8,}/) || TUC.test(t) ? '' : t;
};
