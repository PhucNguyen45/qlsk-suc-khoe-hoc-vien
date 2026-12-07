// Kiểm tra dữ liệu theo đúng ràng buộc của schema
export const isCCCD = (s: string): boolean => /^\d{12}$/.test(s);
export const isDiem = (n: number): boolean => Number.isInteger(n) && n >= 1 && n <= 6;
export const isLoaiSucKhoe = (n: number): boolean => Number.isInteger(n) && n >= 1 && n <= 6;
