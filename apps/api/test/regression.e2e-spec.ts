// Mỗi test tái hiện một lỗi đã tìm thấy khi rà soát mã.
import request from 'supertest';
import type { INestApplication } from '@nestjs/common';
import { login, must, startApp, taoLuotKham, taoPhieu, taoYeuCau, uniq } from './helpers';

let app: INestApplication;
beforeAll(async () => {
  app = await startApp();
});
afterAll(async () => {
  await app.close();
});

describe('Danh sách yêu cầu khám', () => {
  it('quân y tiểu đoàn xem được danh sách của tiểu đoàn mình', async () => {
    const idYc = await taoYeuCau(app);
    const quanY = await login(app, 'qytd1');
    const res = await quanY.get('/api/yeu-cau?size=100');
    expect(res.status).toBe(200);
    expect(res.body.map((r: { ID_YC: number }) => r.ID_YC)).toContain(idYc);
    expect(res.body.every((r: { ID_TD: number; HoTen: string }) => r.ID_TD === 1 && r.HoTen)).toBe(
      true,
    );
  });
});

describe('Đầu vào sai phải trả 400, không phải 500', () => {
  it('kết luận phiếu dài hơn cột KetLuan (500 ký tự)', async () => {
    const idPk = await taoPhieu(app);
    const bacSi = await login(app, 'bacsi');
    const res = await bacSi
      .post(`/api/phieu-kham/${idPk}/gui-duyet`)
      .send({ loaiSucKhoe: 2, ketLuan: 'a'.repeat(501) });
    expect(res.status).toBe(400);
  });

  it('mạch vượt TINYINT', async () => {
    const quanY = await login(app, 'qytd1');
    const res = await quanY.post('/api/yeu-cau').send({ idHv: 1, trieuChung: 'Sốt', mach: 300 });
    expect(res.status).toBe(400);
  });

  it('tham số báo cáo không phải số', async () => {
    const chuNhiem = await login(app, 'chunhiem');
    expect((await chuNhiem.get('/api/bao-cao/loai-suc-khoe?idDk=abc')).status).toBe(400);
    expect((await chuNhiem.get('/api/bao-cao/nhom-benh?nam=abc')).status).toBe(400);
  });
});

describe('Chuỗi toàn khoảng trắng', () => {
  it('lý do trả lại yêu cầu', async () => {
    const idYc = await taoYeuCau(app);
    const bacSi = await login(app, 'bacsi');
    const res = await bacSi
      .patch(`/api/yeu-cau/${idYc}/trang-thai`)
      .send({ trangThaiMoi: 'TRA_LAI', lyDo: '   ' });
    expect(res.status).toBe(400);
  });

  it('triệu chứng của yêu cầu khám', async () => {
    const quanY = await login(app, 'qytd1');
    expect((await quanY.post('/api/yeu-cau').send({ idHv: 1, trieuChung: '   ' })).status).toBe(
      400,
    );
  });
});

describe('Liên kết hồ sơ phải cùng một học viên', () => {
  it('lượt khám gắn yêu cầu của học viên khác', async () => {
    const idYc = await taoYeuCau(app, 1);
    const bacSi = await login(app, 'bacsi');
    const res = await bacSi.post('/api/luot-kham').send({ idHv: 2, idYc, loaiKham: 'NGOAI_TRU' });
    expect(res.status).toBe(400);
  });

  it('đơn thuốc gắn lượt khám của học viên khác', async () => {
    const idLk = await taoLuotKham(app, 1);
    const bacSi = await login(app, 'bacsi');
    const res = await bacSi
      .post('/api/don-thuoc')
      .send({ idHv: 2, idLk, thuoc: [{ stt: 1, tenThuoc: 'A', soNgayDung: 1 }] });
    expect(res.status).toBe(400);
  });

  it('kết quả tóm tắt gắn lượt khám của học viên khác', async () => {
    const idYc = await taoYeuCau(app, 1);
    const idLkKhac = await taoLuotKham(app, 2);
    const bacSi = await login(app, 'bacsi');
    await must(
      bacSi.patch(`/api/yeu-cau/${idYc}/trang-thai`).send({ trangThaiMoi: 'DA_TIEP_NHAN' }),
    );
    await must(bacSi.patch(`/api/yeu-cau/${idYc}/trang-thai`).send({ trangThaiMoi: 'DANG_KHAM' }));
    const res = await bacSi
      .post(`/api/yeu-cau/${idYc}/ket-qua`)
      .send({ ketLuanChung: 'Ổn', canTheoDoi: false, canChuyenTuyen: false, idLk: idLkKhac });
    expect(res.status).toBe(400);
  });
});

describe('Phiếu đang chờ duyệt', () => {
  it('không được sửa kết quả chuyên khoa hay chỉ tiêu', async () => {
    const idPk = await taoPhieu(app);
    const bacSi = await login(app, 'bacsi');
    await must(bacSi.post(`/api/phieu-kham/${idPk}/gui-duyet`).send({ loaiSucKhoe: 2 }));
    const ck = await bacSi
      .put(`/api/phieu-kham/${idPk}/chuyen-khoa`)
      .send({ items: [{ maCk: 'MAT', diemSo: 6 }] });
    const ct = await bacSi
      .put(`/api/phieu-kham/${idPk}/chi-tieu`)
      .send({ items: [{ maCt: 'MACH', giaTri: '70' }] });
    expect(ck.status).toBe(409);
    expect(ct.status).toBe(409);
  });
});

describe('Nhật ký', () => {
  it('có tên đăng nhập của người thao tác', async () => {
    const idYc = await taoYeuCau(app);
    const admin = await login(app, 'admin');
    const res = await admin.get('/api/nhat-ky?size=20');
    const dong = res.body.find(
      (r: { HanhDong: string; KhoaDuLieu: string }) =>
        r.HanhDong === 'THEM_YEU_CAU' && r.KhoaDuLieu === String(idYc),
    );
    expect(dong?.TenDangNhap).toBe('qytd1');
  });
});

describe('Khóa tài khoản', () => {
  it('đếm đủ cả khi các lần nhập sai đến đồng thời', async () => {
    const admin = await login(app, 'admin');
    const user = `khoa_${uniq()}`;
    await must(
      admin
        .post('/api/tai-khoan')
        .send({ tenDangNhap: user, matKhau: 'Test@2026', hoTen: 'Khóa', vaiTro: 'VAN_THU' }),
    );
    const thu = (matKhau: string) =>
      request(app.getHttpServer()).post('/api/auth/login').send({ tenDangNhap: user, matKhau });
    await Promise.all(Array.from({ length: 5 }, () => thu('sai-mat-khau')));
    expect((await thu('Test@2026')).status).toBe(401);
  });
});

describe('Báo cáo không kèm tham số', () => {
  it('vẫn trả toàn bộ', async () => {
    const chuNhiem = await login(app, 'chunhiem');
    expect((await chuNhiem.get('/api/bao-cao/loai-suc-khoe')).status).toBe(200);
    expect((await chuNhiem.get('/api/bao-cao/nhom-benh')).status).toBe(200);
  });
});
