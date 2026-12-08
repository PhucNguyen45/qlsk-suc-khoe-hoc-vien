// Việc của chủ nhiệm quân y theo Bảng 4.4 của báo cáo.
import type { INestApplication } from '@nestjs/common';
import { dotDangKham, login, must, startApp } from './helpers';

let app: INestApplication;
beforeAll(async () => {
  app = await startApp();
});
afterAll(async () => {
  await app.close();
});

describe('Xem lượt khám (M06: xem)', () => {
  it('chủ nhiệm xem được sổ khám nhưng không ghi được', async () => {
    const cn = await login(app, 'chunhiem');
    expect((await must(cn.get('/api/luot-kham?size=5'))).length).toBeGreaterThan(0);
    const res = await cn.post('/api/luot-kham').send({ idHv: 1, loaiKham: 'NGOAI_TRU' });
    expect(res.status).toBe(403);
  });
});

describe('Duyệt báo cáo khám định kỳ (M13: xem, duyệt)', () => {
  it('chỉ duyệt đợt đã đóng, một lần; người duyệt hiện trên báo cáo và trong nhật ký', async () => {
    const cn = await login(app, 'chunhiem');
    const vanThu = await login(app, 'vanthu');
    const idDk = await dotDangKham(app);
    const duyet = () => cn.post(`/api/bao-cao/tong-hop/${idDk}/duyet`);
    expect((await duyet()).status).toBe(409);
    await must(vanThu.post(`/api/dot-kham/${idDk}/dong`));
    expect((await must(vanThu.get(`/api/bao-cao/tong-hop?idDk=${idDk}`))).duyet).toBeNull();
    expect((await vanThu.post(`/api/bao-cao/tong-hop/${idDk}/duyet`)).status).toBe(403);
    await must(duyet());
    const bc = await must(vanThu.get(`/api/bao-cao/tong-hop?idDk=${idDk}`));
    expect(bc.duyet).toEqual(
      expect.objectContaining({ HoTen: 'Phạm Đức Chính', ThoiDiem: expect.any(String) }),
    );
    expect((await duyet()).status).toBe(409);
    const nhatKy = await must((await login(app, 'admin')).get('/api/nhat-ky?size=5'));
    expect(nhatKy).toContainEqual(
      expect.objectContaining({ HanhDong: 'DUYET_BAO_CAO', KhoaDuLieu: String(idDk) }),
    );
  });
});
