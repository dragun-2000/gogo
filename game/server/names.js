// Làm sạch tên người chơi: bỏ ký tự lạ, gộp khoảng trắng, dài nhất 14 chữ
export const sachTen = s => String(s ?? '').normalize('NFC').replace(/[\p{C}\p{Zl}\p{Zp}]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 14).trim();
