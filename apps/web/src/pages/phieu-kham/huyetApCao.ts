/** Ngưỡng của DSS03: tâm thu từ 140 hoặc tâm trương từ 90 mmHg. Bác sĩ là người kết luận. */
export function huyetApCao(giaTri: string | undefined): boolean {
  const m = /^\s*(\d{2,3})\s*\/\s*(\d{2,3})/.exec(giaTri ?? '');
  return !!m && (Number(m[1]) >= 140 || Number(m[2]) >= 90);
}

/** Các chỉ số bất thường của phiếu đang nhập, để bác sĩ xác nhận trước khi gửi duyệt. */
export function chiSoBatThuong(v: {
  chieuCao?: number | null;
  canNang?: number | null;
  chiTieu?: Record<string, string | undefined>;
}): string[] {
  const ds: string[] = [];
  if (v.chieuCao && v.canNang) {
    const bmi = v.canNang / (v.chieuCao / 100) ** 2;
    if (bmi < 18.5 || bmi >= 25) ds.push(`BMI ${bmi.toFixed(1)}`);
  }
  const ha = v.chiTieu?.HUYET_AP;
  if (huyetApCao(ha)) ds.push(`Huyết áp ${ha} mmHg`);
  return ds;
}
