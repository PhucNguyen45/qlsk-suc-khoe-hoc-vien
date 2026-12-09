// Quản trị: quản lý cây đơn vị tiểu đoàn → đại đội → lớp.
import type { INestApplication } from '@nestjs/common';
import { login, must, PW, startApp, uniq } from './helpers';

let app: INestApplication;
beforeAll(async () => {
  app = await startApp();
});
afterAll(async () => {
  await app.close();
});

async function taoDonVi(body: object): Promise<number> {
  return (await must((await login(app, 'admin')).post('/api/don-vi').send(body))).idDv;
}

describe('Đơn vị', () => {
  it('tiểu đoàn mới dùng được trọn vẹn: đại đội, lớp, quân y, học viên', async () => {
    const duoi = uniq();
    const idTd = await taoDonVi({ tenDv: `Tiểu đoàn ${duoi}`, capDv: 'TIEU_DOAN' });
    const idDd = await taoDonVi({ tenDv: 'Đại đội 1', capDv: 'DAI_DOI', idCha: idTd });
    const idLop = await taoDonVi({ tenDv: 'Lớp 1', capDv: 'LOP', idCha: idDd });

    const tk = `qy${duoi}`;
    await must(
      (await login(app, 'admin')).post('/api/tai-khoan').send({
        tenDangNhap: tk,
        matKhau: PW,
        hoTen: 'Quân y mới',
        vaiTro: 'QUAN_Y_TD',
        idTd,
      }),
    );
    const { idHv } = await must(
      (await login(app, 'vanthu')).post('/api/hoc-vien').send({
        hoTen: 'Học viên đơn vị mới',
        ngaySinh: '2006-01-01',
        gioiTinh: 'NAM',
        idDv: idLop,
        idTd,
        soCCCD: duoi.padStart(12, '8').slice(-12),
      }),
    );
    const cuaMoi = await must((await login(app, tk)).get('/api/hoc-vien'));
    expect(cuaMoi.map((h: { ID_HV: number }) => h.ID_HV)).toEqual([idHv]);
    const cuaTd1 = await must((await login(app, 'qytd1')).get('/api/hoc-vien?size=100'));
    expect(cuaTd1.map((h: { ID_HV: number }) => h.ID_HV)).not.toContain(idHv);

    const nhatKy = await must((await login(app, 'admin')).get('/api/nhat-ky?size=10'));
    expect(nhatKy).toContainEqual(
      expect.objectContaining({
        HanhDong: 'THEM',
        BangDuLieu: 'DON_VI',
        KhoaDuLieu: String(idLop),
      }),
    );
  });

  it('đổi tên được', async () => {
    const admin = await login(app, 'admin');
    const idDv = await taoDonVi({ tenDv: `Tiểu đoàn ${uniq()}`, capDv: 'TIEU_DOAN' });
    const ten = `Tiểu đoàn ${uniq()}`;
    await must(admin.put(`/api/don-vi/${idDv}`).send({ tenDv: ten }));
    const ds = await must(admin.get('/api/don-vi'));
    expect(ds).toContainEqual(expect.objectContaining({ ID_DV: idDv, TenDV: ten }));
    expect((await admin.put('/api/don-vi/999999').send({ tenDv: ten })).status).toBe(404);
  });

  it('từ chối đặt sai cấp và trùng tên trong cùng đơn vị cha', async () => {
    const admin = await login(app, 'admin');
    const tao = (body: object) => admin.post('/api/don-vi').send(body);
    // Tiểu đoàn không có cha; đại đội thuộc tiểu đoàn; lớp thuộc đại đội
    expect((await tao({ tenDv: 'X', capDv: 'TIEU_DOAN', idCha: 1 })).status).toBe(400);
    expect((await tao({ tenDv: 'X', capDv: 'DAI_DOI' })).status).toBe(400);
    expect((await tao({ tenDv: 'X', capDv: 'LOP', idCha: 1 })).status).toBe(400);
    expect((await tao({ tenDv: 'X', capDv: 'DAI_DOI', idCha: 999999 })).status).toBe(400);
    expect((await tao({ tenDv: '   ', capDv: 'TIEU_DOAN' })).status).toBe(400);

    const trung = await tao({ tenDv: 'Tiểu đoàn 1', capDv: 'TIEU_DOAN' });
    expect(trung.status).toBe(409);
    expect(trung.body.message).toBe('Đã có đơn vị tên "Tiểu đoàn 1" ở cùng cấp này');
    expect((await admin.put('/api/don-vi/2').send({ tenDv: 'Tiểu đoàn 1' })).status).toBe(409);
    // Giữ nguyên tên của chính nó thì không coi là trùng
    expect((await admin.put('/api/don-vi/2').send({ tenDv: 'Tiểu đoàn 2' })).status).toBe(200);
  });

  it('chỉ quản trị được thêm, sửa', async () => {
    for (const ai of ['vanthu', 'bacsi', 'chunhiem', 'qytd1']) {
      const nguoi = await login(app, ai);
      const body = { tenDv: 'X', capDv: 'TIEU_DOAN' };
      expect((await nguoi.post('/api/don-vi').send(body)).status).toBe(403);
      expect((await nguoi.put('/api/don-vi/1').send({ tenDv: 'X' })).status).toBe(403);
    }
  });
});
