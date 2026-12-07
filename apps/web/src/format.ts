/** Cột DATE trả về dạng 2026-12-10T00:00:00.000Z: lấy đúng phần ngày, không đổi múi giờ. */
export function formatDate(v: string | null | undefined): string {
  return v ? v.slice(0, 10).split('-').reverse().join('/') : '';
}

/** Cột DATETIME2 được hệ thống lưu theo UTC: hiển thị theo giờ của máy người xem. */
export function formatDateTime(v: string | null | undefined): string {
  if (!v) return '';
  return new Date(v).toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
