// Kiểm thử e2e trên CSDL Docker thật (QL_SucKhoe_HocVien). Chạy: npm test
import request from 'supertest';
import type { INestApplication } from '@nestjs/common';
import { PW, login as loginAs, must, startApp, taoDotKham, taoPhieu, uniq } from './helpers';

let app: INestApplication;
const login = (user: string) => loginAs(app, user);

beforeAll(async () => {
  app = await startApp();
});

afterAll(async () => {
  await app.close();
});

describe('Đăng nhập và phiên', () => {
  it('đăng nhập đúng: trả user và đặt cookie httpOnly', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ tenDangNhap: 'vanthu', matKhau: PW });
    expect(res.status).toBe(200);
    expect(res.body.user.vaiTro).toBe('VAN_THU');
    expect(res.headers['set-cookie'][0]).toMatch(/qlsk_token=.*HttpOnly/i);
  });

  it('sai mật khẩu: 401', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ tenDangNhap: 'vanthu', matKhau: 'sai' });
    expect(res.status).toBe(401);
  });

  it('không có cookie: mọi API riêng tư trả 401', async () => {
    const res = await request(app.getHttpServer()).get('/api/hoc-vien');
    expect(res.status).toBe(401);
  });

  it('/auth/me trả đúng dạng frontend dùng', async () => {
    const agent = await login('qytd1');
    const res = await agent.get('/api/auth/me');
    expect(res.status).toBe(200);
    expect(res.body).toEqual(expect.objectContaining({ vaiTro: 'QUAN_Y_TD', idTd: 1 }));
  });
});

describe('Phân quyền theo vai trò (lớp backend)', () => {
  it('văn thư không xem được tài khoản: 403', async () => {
    const agent = await login('vanthu');
    expect((await agent.get('/api/tai-khoan')).status).toBe(403);
  });

  it('bác sĩ không xem được báo cáo: 403', async () => {
    const agent = await login('bacsi');
    expect((await agent.get('/api/bao-cao/nhom-benh?nam=2026&thang=12')).status).toBe(403);
  });

  it('bác sĩ không tạo được học viên: 403', async () => {
    const agent = await login('bacsi');
    const res = await agent.post('/api/hoc-vien').send({});
    expect(res.status).toBe(403);
  });
});

describe('Phạm vi tiểu đoàn (lớp CSDL qua SESSION_CONTEXT)', () => {
  it('quân y TD1 chỉ thấy học viên TD1 qua danh sách', async () => {
    const agent = await login('qytd1');
    const res = await agent.get('/api/hoc-vien');
    expect(res.status).toBe(200);
    expect(res.body.length).toBeGreaterThan(0);
    expect(res.body.every((r: { ID_TD: number }) => r.ID_TD === 1)).toBe(true);
  });

  it('quân y TD1 xem học viên TD2: 404', async () => {
    const agent = await login('qytd1');
    expect((await agent.get('/api/hoc-vien/21')).status).toBe(404);
  });

  it('quân y TD1 không thấy lịch của TD2', async () => {
    const agent = await login('qytd1');
    const res = await agent.get('/api/lich/cua-toi');
    expect(res.status).toBe(200);
    expect(res.body.every((r: { ID_TD: number }) => r.ID_TD === 1)).toBe(true);
  });
});

describe('Validation và ánh xạ lỗi CSDL', () => {
  it('CCCD không đủ 12 số: 400', async () => {
    const agent = await login('vanthu');
    const res = await agent.post('/api/hoc-vien').send({
      hoTen: 'X',
      soCCCD: '12ab',
      gioiTinh: 'NAM',
      ngaySinh: '2000-01-01',
      capBac: 'Trung úy',
      idDv: 1,
      idTd: 1,
    });
    expect(res.status).toBe(400);
  });

  it('đợt khám kết thúc trước khi bắt đầu: 400', async () => {
    const agent = await login('vanthu');
    const res = await agent.post('/api/dot-kham').send({
      tenDot: 'Sai ngày',
      loaiDot: 'DINH_KY',
      ngayBatDau: '2027-01-10',
      ngayKetThuc: '2027-01-05',
    });
    expect(res.status).toBe(400);
  });

  it('đơn thuốc vừa có idLk vừa có idBa: 400', async () => {
    const agent = await login('bacsi');
    const res = await agent.post('/api/don-thuoc').send({
      idHv: 1,
      idLk: 1,
      idBa: 1,
      thuoc: [{ stt: 1, tenThuoc: 'A', soNgayDung: 1 }],
    });
    expect(res.status).toBe(400);
  });
});

describe('Lịch đợt khám', () => {
  it('xác nhận lịch lần hai: 409', async () => {
    const idDk = await taoDotKham(app);
    const vanThu = await login('vanthu');
    await must(
      vanThu
        .post(`/api/dot-kham/${idDk}/gui-lich`)
        .send({ lich: [{ idTd: 1, ngayGioKham: '2027-02-02T01:00:00.000Z' }] }),
    );
    const quanY = await login('qytd1');
    const lich = (await quanY.get('/api/lich/cua-toi')).body as Array<{
      ID_LICH: number;
      ID_DK: number;
    }>;
    const moi = lich.find((l) => l.ID_DK === idDk)!;
    expect((await quanY.post(`/api/lich/${moi.ID_LICH}/xac-nhan`)).status).toBe(201);
    expect((await quanY.post(`/api/lich/${moi.ID_LICH}/xac-nhan`)).status).toBe(409);
  });
});

describe('Phiếu khám đã duyệt', () => {
  let idPk: number;

  beforeAll(async () => {
    idPk = await taoPhieu(app);
    const bacSi = await login('bacsi');
    await must(bacSi.post(`/api/phieu-kham/${idPk}/gui-duyet`).send({ loaiSucKhoe: 1 }));
    const chuNhiem = await login('chunhiem');
    await must(chuNhiem.post(`/api/phieu-kham/${idPk}/duyet`).send({ loaiSucKhoe: 1 }));
  });

  it('sửa phiếu đã duyệt với lý do toàn khoảng trắng: 400', async () => {
    const chuNhiem = await login('chunhiem');
    const res = await chuNhiem
      .patch(`/api/phieu-kham/${idPk}`)
      .send({ lyDo: '   ', loaiSucKhoe: 2 });
    expect(res.status).toBe(400);
  });

  it('sửa phiếu đã duyệt có lý do: 200 và ghi nhật ký', async () => {
    const lyDo = `Kiểm thử ${uniq()}`;
    const chuNhiem = await login('chunhiem');
    expect(
      (await chuNhiem.patch(`/api/phieu-kham/${idPk}`).send({ lyDo, loaiSucKhoe: 2 })).status,
    ).toBe(200);
    const admin = await login('admin');
    const nk = await admin.get('/api/nhat-ky?page=1&size=5');
    expect(nk.body).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ HanhDong: 'SUA_PHIEU_DA_DUYET', LyDo: lyDo }),
      ]),
    );
  });
});

describe('Quản trị tài khoản', () => {
  it('tạo quân y tiểu đoàn thiếu idTd: 400', async () => {
    const agent = await login('admin');
    const res = await agent.post('/api/tai-khoan').send({
      tenDangNhap: `qy_${uniq()}`,
      matKhau: 'Test@2026',
      hoTen: 'Test',
      vaiTro: 'QUAN_Y_TD',
    });
    expect(res.status).toBe(400);
  });

  it('tạo tài khoản văn thư rồi khóa: 201 và 200', async () => {
    const agent = await login('admin');
    const user = `vt_${uniq()}`;
    const created = await agent.post('/api/tai-khoan').send({
      tenDangNhap: user,
      matKhau: 'Test@2026',
      hoTen: 'Văn thư test',
      vaiTro: 'VAN_THU',
    });
    expect(created.status).toBe(201);
    const khoa = await agent
      .patch(`/api/tai-khoan/${created.body.idNd}`)
      .send({ trangThai: 'KHOA' });
    expect(khoa.status).toBe(200);
    // Tài khoản đã khóa không đăng nhập được
    const denied = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ tenDangNhap: user, matKhau: 'Test@2026' });
    expect(denied.status).toBe(401);
  });
});
