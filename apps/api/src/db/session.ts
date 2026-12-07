import sql from 'mssql';

export type Role = 'VAN_THU' | 'BAC_SI' | 'CHU_NHIEM' | 'QUAN_TRI' | 'QUAN_Y_TD';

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
  user: SessionUser | null,
  fn: (tx: sql.Transaction) => Promise<T>,
): Promise<T> {
  const tx = new sql.Transaction(pool);
  await tx.begin();
  try {
    const r = new sql.Request(tx);
    r.input('idNd', sql.Int, user?.idNd ?? null);
    r.input('vaiTro', sql.VarChar(20), user?.vaiTro ?? null);
    r.input('idTd', sql.Int, user?.idTd ?? null);
    await r.query(`
      EXEC sp_set_session_context N'ID_ND', @idNd;
      EXEC sp_set_session_context N'VAI_TRO', @vaiTro;
      EXEC sp_set_session_context N'ID_TD', @idTd;
      EXEC sp_set_session_context N'LY_DO_SUA', NULL;
    `);
    const result = await fn(tx);
    await tx.commit();
    return result;
  } catch (err) {
    await tx.rollback().catch(() => undefined);
    throw err;
  }
}

/** Tạo sql.Request gắn với transaction, dùng để truyền tham số dễ đọc. */
export function req(tx: sql.Transaction): sql.Request {
  return new sql.Request(tx);
}
