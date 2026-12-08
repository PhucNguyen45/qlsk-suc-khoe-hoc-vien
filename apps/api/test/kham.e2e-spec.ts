// Phần đọc và cập nhật phục vụ màn hình khám của bác sĩ và duyệt của chủ nhiệm.
import type { INestApplication } from '@nestjs/common';
import type { ConnectionPool } from 'mssql';
import { DB_POOL } from '../src/db/db.module';
import { dotDangKham, login, must, startApp, taoLuotKham, taoPhieu, taoYeuCau } from './helpers';

let app: INestApplication;
beforeAll(async () => {
  app = await startApp();
});
afterAll(async () => {
  await app.close();
});

describe('Phiếu khám', () => {
  it('bác sĩ liệt kê theo trạng thái, có tên học viên và đợt', async () => {
    const idPk = await taoPhieu(app);
    const bacSi = await login(app, 'bacsi');
    const res = await bacSi.get('/api/phieu-kham?trangThai=DANG_KHAM&size=100');
    expect(res.status).toBe(200);
    const dong = res.body.find((p: { ID_PK: number }) => p.ID_PK === idPk);
    expect(dong).toEqual(
      expect.objectContaining({ HoTen: 'Nguyễn Văn An', TrangThai: 'DANG_KHAM' }),
    );
    expect(dong.TenDot).toBeTruthy();
  });

  it('chi tiết có đủ danh mục chỉ tiêu, chuyên khoa kèm giá trị đã ghi', async () => {
    const idPk = await taoPhieu(app);
    const bacSi = await login(app, 'bacsi');
    await must(
      bacSi
        .put(`/api/phieu-kham/${idPk}/chi-tieu`)
        .send({ items: [{ maCt: 'MACH', giaTri: '72' }] }),
    );
    await must(
      bacSi
        .put(`/api/phieu-kham/${idPk}/chuyen-khoa`)
        .send({ items: [{ maCk: 'MAT', diemSo: 2, lyDo: 'Cận nhẹ' }] }),
    );
    const res = await bacSi.get(`/api/phieu-kham/${idPk}`);
    expect(res.status).toBe(200);
    expect(res.body.chiTieu).toHaveLength(9);
    expect(res.body.chuyenKhoa).toHaveLength(8);
    expect(res.body.chiTieu).toContainEqual(
      expect.objectContaining({ MaCT: 'MACH', GiaTri: '72' }),
    );
    expect(res.body.chuyenKhoa).toContainEqual(
      expect.objectContaining({ MaCK: 'MAT', DiemSo: 2, LyDo: 'Cận nhẹ' }),
    );
  });

  it('chủ nhiệm xem được chi tiết, văn thư thì không', async () => {
    const idPk = await taoPhieu(app);
    expect((await (await login(app, 'chunhiem')).get(`/api/phieu-kham/${idPk}`)).status).toBe(200);
    expect((await (await login(app, 'vanthu')).get(`/api/phieu-kham/${idPk}`)).status).toBe(403);
  });

  it('sửa thể lực khi đang khám, không sửa được khi đã gửi duyệt', async () => {
    const idPk = await taoPhieu(app);
    const bacSi = await login(app, 'bacsi');
    const body = { ngayKham: '2027-02-02', chieuCao: 171.5, canNang: 63 };
    expect((await bacSi.put(`/api/phieu-kham/${idPk}`).send(body)).status).toBe(200);
    const res = await bacSi.get(`/api/phieu-kham/${idPk}`);
    expect(res.body).toEqual(expect.objectContaining({ ChieuCao: 171.5, CanNang: 63 }));
    await must(bacSi.post(`/api/phieu-kham/${idPk}/gui-duyet`).send({ loaiSucKhoe: 2 }));
    expect((await bacSi.put(`/api/phieu-kham/${idPk}`).send(body)).status).toBe(409);
  });

  it('lập trùng phiếu trong một đợt: 409 kèm thông báo rõ', async () => {
    const idDk = await dotDangKham(app);
    const bacSi = await login(app, 'bacsi');
    await must(bacSi.post('/api/phieu-kham').send({ idHv: 1, idDk, ngayKham: '2027-02-01' }));
    const res = await bacSi.post('/api/phieu-kham').send({ idHv: 1, idDk, ngayKham: '2027-02-01' });
    expect(res.status).toBe(409);
    expect(res.body.message).toBe('Học viên đã có phiếu khám trong đợt này');
  });

  it('bác sĩ đọc được danh sách đợt khám để lập phiếu', async () => {
    expect((await (await login(app, 'bacsi')).get('/api/dot-kham')).status).toBe(200);
  });
});

describe('Lượt khám và đơn thuốc', () => {
  it('lọc lượt khám theo yêu cầu, kèm tên học viên và số đơn thuốc', async () => {
    const idYc = await taoYeuCau(app);
    const bacSi = await login(app, 'bacsi');
    const { idLk } = await must(
      bacSi
        .post('/api/luot-kham')
        .send({ idHv: 1, idYc, loaiKham: 'NGOAI_TRU', chanDoan: 'Viêm họng' }),
    );
    await must(
      bacSi.post('/api/don-thuoc').send({
        idHv: 1,
        idLk,
        thuoc: [{ stt: 1, tenThuoc: 'Paracetamol', soNgayDung: 3 }],
      }),
    );
    const res = await bacSi.get(`/api/luot-kham?idYc=${idYc}`);
    expect(res.status).toBe(200);
    expect(res.body).toEqual([
      expect.objectContaining({
        ID_LK: idLk,
        HoTen: 'Nguyễn Văn An',
        ChanDoan: 'Viêm họng',
        SoDonThuoc: 1,
      }),
    ]);

    const don = await bacSi.get(`/api/don-thuoc?idLk=${idLk}`);
    expect(don.status).toBe(200);
    expect(don.body[0].thuoc).toEqual([
      expect.objectContaining({ TenThuoc: 'Paracetamol', SoNgayDung: 3 }),
    ]);
  });

  it('đơn thuốc phải lọc theo lượt khám hoặc học viên', async () => {
    const bacSi = await login(app, 'bacsi');
    expect((await bacSi.get('/api/don-thuoc')).status).toBe(400);
    const idLk = await taoLuotKham(app, 2);
    expect((await bacSi.get(`/api/don-thuoc?idHv=2`)).status).toBe(200);
    expect(idLk).toBeGreaterThan(0);
  });

  it('trả kết quả tự gắn lượt khám của yêu cầu', async () => {
    const idYc = await taoYeuCau(app);
    const bacSi = await login(app, 'bacsi');
    await must(
      bacSi.patch(`/api/yeu-cau/${idYc}/trang-thai`).send({ trangThaiMoi: 'DA_TIEP_NHAN' }),
    );
    await must(bacSi.patch(`/api/yeu-cau/${idYc}/trang-thai`).send({ trangThaiMoi: 'DANG_KHAM' }));
    const { idLk } = await must(
      bacSi.post('/api/luot-kham').send({ idHv: 1, idYc, loaiKham: 'NGOAI_TRU' }),
    );
    await must(
      bacSi
        .post(`/api/yeu-cau/${idYc}/ket-qua`)
        .send({ ketLuanChung: 'Ổn', canTheoDoi: false, canChuyenTuyen: false }),
    );
    const pool = app.get<ConnectionPool>(DB_POOL);
    const r = await pool
      .request()
      .query(`SELECT ID_LK FROM dbo.KET_QUA_TOM_TAT WHERE ID_YC = ${Number(idYc)}`);
    expect(r.recordset[0].ID_LK).toBe(idLk);
  });
});
