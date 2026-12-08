// Việc của văn thư: gửi lịch một lần cho mỗi đợt, đếm học viên để phân trang.
import type { INestApplication } from '@nestjs/common';
import { login, must, startApp, taoDotKham } from './helpers';

let app: INestApplication;
beforeAll(async () => {
  app = await startApp();
});
afterAll(async () => {
  await app.close();
});

describe('Gửi lịch', () => {
  it('đợt đã gửi lịch thì không gửi thêm được', async () => {
    const idDk = await taoDotKham(app);
    const vanThu = await login(app, 'vanthu');
    const lich = (idTd: number) => ({
      lich: [{ idTd, ngayGioKham: '2027-02-02T01:00:00.000Z' }],
    });
    await must(vanThu.post(`/api/dot-kham/${idDk}/gui-lich`).send(lich(1)));
    const res = await vanThu.post(`/api/dot-kham/${idDk}/gui-lich`).send(lich(2));
    expect(res.status).toBe(409);
    expect(res.body.message).toBe('Chỉ gửi lịch được cho đợt còn ở trạng thái nháp');
  });
});

describe('Đếm học viên', () => {
  it('đếm theo từ khóa và theo phạm vi tiểu đoàn của người hỏi', async () => {
    const vanThu = await login(app, 'vanthu');
    const tatCa = (await must(vanThu.get('/api/hoc-vien/dem'))).tong;
    const loc = (await must(vanThu.get(`/api/hoc-vien/dem?q=${encodeURIComponent('Nguyễn')}`)))
      .tong;
    const mot = (await must((await login(app, 'qytd1')).get('/api/hoc-vien/dem'))).tong;
    expect(tatCa).toBeGreaterThanOrEqual(40);
    expect(loc).toBeGreaterThan(0);
    expect(loc).toBeLessThan(tatCa);
    expect(mot).toBeGreaterThanOrEqual(20);
    expect(mot).toBeLessThan(tatCa);
  });
});
