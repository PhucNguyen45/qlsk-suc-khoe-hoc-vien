import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import sql from 'mssql';
import { DB_POOL } from '../db/db.module';
import { withSession, type SessionUser } from '../db/session';
import { assertCungHocVien } from '../common/ownership';
import type { DonThuocDto, ThuocItemDto } from './don-thuoc.dto';

@Injectable()
export class DonThuocService {
  constructor(@Inject(DB_POOL) private readonly pool: sql.ConnectionPool) {}

  create(user: SessionUser, dto: DonThuocDto) {
    if ((dto.idLk === undefined) === (dto.idBa === undefined)) {
      throw new BadRequestException(
        'Đơn thuốc phải thuộc đúng một lượt khám (idLk) hoặc một bệnh án (idBa)',
      );
    }
    return withSession(this.pool, user, async (tx) => {
      if (dto.idLk !== undefined) await assertCungHocVien(tx, 'LUOT_KHAM', dto.idLk, dto.idHv);
      if (dto.idBa !== undefined) await assertCungHocVien(tx, 'BENH_AN', dto.idBa, dto.idHv);
      const head = await new sql.Request(tx)
        .input('idHv', sql.Int, dto.idHv)
        .input('idLk', sql.Int, dto.idLk ?? null)
        .input('idBa', sql.Int, dto.idBa ?? null)
        .input('bs', sql.Int, user.idNd)
        .input('ghiChu', sql.NVarChar(500), dto.ghiChu ?? null).query<{ ID_DT: number }>(`
          INSERT INTO dbo.DON_THUOC (ID_HV, ID_LK, ID_BA, ID_BS, GhiChu)
          OUTPUT inserted.ID_DT
          VALUES (@idHv, @idLk, @idBa, @bs, @ghiChu)`);
      const idDt = head.recordset[0].ID_DT;
      for (const thuoc of dto.thuoc) await this.themDongThuoc(tx, idDt, thuoc);
      return { idDt };
    });
  }

  private async themDongThuoc(tx: sql.Transaction, idDt: number, thuoc: ThuocItemDto) {
    await new sql.Request(tx)
      .input('dt', sql.Int, idDt)
      .input('stt', sql.TinyInt, thuoc.stt)
      .input('ten', sql.NVarChar(200), thuoc.tenThuoc)
      .input('hl', sql.NVarChar(50), thuoc.hamLuong ?? null)
      .input('ld', sql.NVarChar(100), thuoc.lieuDung ?? null)
      .input('dd', sql.NVarChar(50), thuoc.duongDung ?? null)
      .input('sn', sql.TinyInt, thuoc.soNgayDung).query(`
        INSERT INTO dbo.CHI_TIET_DON_THUOC (ID_DT, STT, TenThuoc, HamLuong, LieuDung, DuongDung, SoNgayDung)
        VALUES (@dt, @stt, @ten, @hl, @ld, @dd, @sn)`);
  }
}
