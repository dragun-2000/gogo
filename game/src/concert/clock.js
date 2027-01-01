// Giờ Việt Nam, dùng chung cho đêm hội và trời đêm của xã
const LEN_DEN = 18, TAT_DEN = 6;

// 0 đến 24, không theo múi giờ của máy. window.GIO_VN: công cụ kiểm tra đặt giờ giả
export const gioVN = (ms = Date.now()) => window.GIO_VN ?? (ms / 36e5 + 7) % 24;
export const laDem = h => h >= LEN_DEN || h < TAT_DEN;
