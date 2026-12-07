import { BadRequestException } from '@nestjs/common';
import sql from 'mssql';

// Bảng có cột ID_HV mà bản ghi khác được phép liên kết tới
const LINKS = {
  LUOT_KHAM: { key: 'ID_LK', label: 'Lượt khám' },
  YEU_CAU_KHAM: { key: 'ID_YC', label: 'Yêu cầu khám' },
  BENH_AN: { key: 'ID_BA', label: 'Bệnh án' },
} as const;

/**
 * Bản ghi được liên kết phải tồn tại và thuộc đúng học viên.
 * Schema chỉ có khóa ngoại, không ràng buộc hai bên cùng ID_HV.
 */
export async function assertCungHocVien(
  tx: sql.Transaction,
  bang: keyof typeof LINKS,
  id: number,
  idHv: number,
): Promise<void> {
  const { key, label } = LINKS[bang];
  const r = await new sql.Request(tx)
    .input('id', sql.Int, id)
    .input('hv', sql.Int, idHv)
    .query(`SELECT 1 AS ok FROM dbo.${bang} WHERE ${key} = @id AND ID_HV = @hv`);
  if (r.recordset.length === 0) {
    throw new BadRequestException(`${label} không tồn tại hoặc không thuộc học viên này`);
  }
}
