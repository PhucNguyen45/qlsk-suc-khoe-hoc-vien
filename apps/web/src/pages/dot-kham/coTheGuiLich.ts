import type { TrangThaiDot } from '../../types/schema';

/** Mỗi đợt gửi lịch một lần: đã gửi, đang khám hoặc đã đóng thì thôi. */
export const coTheGuiLich = (trangThai: TrangThaiDot) => trangThai === 'NHAP';
