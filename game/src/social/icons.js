// Biểu tượng nét mảnh của phần đăng nhập, online và chat
const V = {
  nguoi: '<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500c.6-4.200 3.400-6.500 7.500-6.500s6.900 2.300 7.500 6.500"/>',
  nhom: '<circle cx="8.500" cy="8" r="3.500"/><path d="M2 20c0-4.500 2.500-7 6.500-7s6.500 2.500 6.500 7M15.500 4.800a3.500 3.500 0 0 1 0 6.400M18 13.600c2.600.9 4 3.100 4 6.400"/>',
  noi: '<path d="M4 5h16v11H10l-5 4v-4H4z"/><path d="M8 9.500h8M8 12.500h5"/>',
  gui: '<path d="M4 12l16-7-6 15-3-6z"/><path d="M11 14l9-9"/>',
  dong: '<path d="M6 6l12 12M18 6L6 18"/>',
  moi: '<path d="M6 5l12 14M18 5L6 19"/><path d="M4 16l4 4M20 16l-4 4"/>',
  mat: '<path d="M3 3l18 18M10 6.200A10 10 0 0 1 12 6c6 0 9.500 6 9.500 6a17 17 0 0 1-3 3.600M6.300 7.700A16 16 0 0 0 2.500 12s3.500 6 9.500 6a10 10 0 0 0 4-.8"/>'
};
export const ic = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${V[k]}</svg>`;
