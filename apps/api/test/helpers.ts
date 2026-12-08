// Tiện ích dùng chung cho test e2e. Mỗi test tự tạo dữ liệu của mình, chỉ dựa vào seed.
import request from 'supertest';
import type { INestApplication } from '@nestjs/common';
import { createApp } from '../src/main';

export const PW = 'Demo@2026';

export async function startApp(): Promise<INestApplication> {
  const app = await createApp();
  await app.init();
  return app;
}

let seq = 0;
export const uniq = (): string => `${Date.now().toString().slice(-8)}${seq++}`;

/** Đăng nhập bằng agent để giữ cookie qlsk_token theo từng người dùng. */
export async function login(app: INestApplication, user: string, matKhau = PW) {
  const agent = request.agent(app.getHttpServer());
  const res = await agent.post('/api/auth/login').send({ tenDangNhap: user, matKhau });
  if (res.status !== 200) throw new Error(`Đăng nhập ${user} thất bại: ${res.status}`);
  return agent;
}

/** POST phải thành công; trả body. Dùng cho bước chuẩn bị dữ liệu. */
export async function must(req: request.Test): Promise<any> {
  const res = await req;
  if (res.status >= 300)
    throw new Error(`${req.method} ${req.url} → ${res.status} ${JSON.stringify(res.body)}`);
  return res.body;
}

export async function taoDotKham(app: INestApplication): Promise<number> {
  const vanThu = await login(app, 'vanthu');
  const body = await must(
    vanThu.post('/api/dot-kham').send({
      tenDot: `Đợt test ${uniq()}`,
      loaiDot: 'DINH_KY',
      ngayBatDau: '2027-02-01',
      ngayKetThuc: '2027-02-05',
    }),
  );
  return body.idDk;
}

/** Đợt đã gửi lịch và đã bắt đầu khám: chỉ đợt này mới lập được phiếu. */
export async function dotDangKham(app: INestApplication): Promise<number> {
  const idDk = await taoDotKham(app);
  const vanThu = await login(app, 'vanthu');
  await must(
    vanThu
      .post(`/api/dot-kham/${idDk}/gui-lich`)
      .send({ lich: [{ idTd: 1, ngayGioKham: '2027-02-02T01:00:00.000Z' }] }),
  );
  await must(vanThu.post(`/api/dot-kham/${idDk}/bat-dau`));
  return idDk;
}

/** Phiếu của một học viên trong một đợt mới, trạng thái DANG_KHAM. */
export async function taoPhieu(app: INestApplication, idHv = 1): Promise<number> {
  const idDk = await dotDangKham(app);
  const bacSi = await login(app, 'bacsi');
  const body = await must(
    bacSi.post('/api/phieu-kham').send({ idHv, idDk, ngayKham: '2027-02-01' }),
  );
  return body.idPk;
}

export async function taoYeuCau(app: INestApplication, idHv = 1): Promise<number> {
  const quanY = await login(app, 'qytd1');
  const body = await must(quanY.post('/api/yeu-cau').send({ idHv, trieuChung: 'Sốt nhẹ' }));
  return body.idYc;
}

export async function taoLuotKham(app: INestApplication, idHv: number): Promise<number> {
  const bacSi = await login(app, 'bacsi');
  const body = await must(bacSi.post('/api/luot-kham').send({ idHv, loaiKham: 'NGOAI_TRU' }));
  return body.idLk;
}
