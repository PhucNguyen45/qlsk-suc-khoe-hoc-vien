import sql from 'mssql';

// NGUOI_DUNG.VaiTro
export const ROLES = ['VAN_THU', 'BAC_SI', 'CHU_NHIEM', 'QUAN_TRI', 'QUAN_Y_TD'] as const;
export type Role = (typeof ROLES)[number];

export interface SessionUser {
  idNd: number;
  vaiTro: Role;
  idTd: number | null;
}

/**
 * Mở một transaction trên một connection, đặt SESSION_CONTEXT cho người dùng
 * rồi chạy fn. RLS và thủ tục trong CSDL đọc đúng ngữ cảnh này.
 * Không dùng @read_only: connection quay lại pool và phải đặt lại được.
 * LY_DO_SUA luôn được xóa ở đầu mỗi request, để lý do của request trước
 * không cho phép sửa phiếu đã duyệt ở request sau trên cùng connection.
 */
export async function withSession<T>(
  pool: sql.ConnectionPool,
  user: SessionUser,
  fn: (tx: sql.Transaction) => Promise<T>,
): Promise<T> {
  const tx = new sql.Transaction(pool);
  await tx.begin();
  try {
    await new sql.Request(tx)
      .input('idNd', sql.Int, user.idNd)
      .input('vaiTro', sql.VarChar(20), user.vaiTro)
      .input('idTd', sql.Int, user.idTd).query(`
        EXEC sp_set_session_context N'ID_ND', @idNd;
        EXEC sp_set_session_context N'VAI_TRO', @vaiTro;
        EXEC sp_set_session_context N'ID_TD', @idTd;
        EXEC sp_set_session_context N'LY_DO_SUA', NULL;
      `);
    const result = await fn(tx);
    await tx.commit();
    return result;
  } catch (err) {
    // Thủ tục có thể đã tự ROLLBACK; lỗi rollback lần hai không che lỗi gốc
    await tx.rollback().catch(() => undefined);
    throw err;
  }
}
