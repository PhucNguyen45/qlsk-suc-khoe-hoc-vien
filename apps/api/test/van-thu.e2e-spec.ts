// Việc của văn thư.
import type { INestApplication } from '@nestjs/common';
import { dotDangKham, login, must, startApp, taoDotKham } from './helpers';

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

// Bảng 4.4 của báo cáo: văn thư M01 (X, T, S), M11 (X, T, S, In), M13 (X, In), M14 (X)
const GIO = (ngay: string) => `2027-02-${ngay}T01:00:00.000Z`;

async function dotDaGui() {
  const idDk = await taoDotKham(app);
  const vanThu = await login(app, 'vanthu');
  await must(
    vanThu.post(`/api/dot-kham/${idDk}/gui-lich`).send({
      lich: [{ idTd: 1, ngayGioKham: GIO('02') }],
    }),
  );
  return { idDk, vanThu };
}

describe('Quản lý đợt khám (M01)', () => {
  const dot = async (agent: Awaited<ReturnType<typeof login>>, idDk: number) =>
    (await must(agent.get('/api/dot-kham'))).find((d: { ID_DK: number }) => d.ID_DK === idDk);

  it('sửa được đợt nháp, đợt đã gửi lịch thì không', async () => {
    const idDk = await taoDotKham(app);
    const vanThu = await login(app, 'vanthu');
    const moi = {
      tenDot: 'Đợt đã đổi tên',
      loaiDot: 'DINH_KY',
      ngayBatDau: '2027-03-01',
      ngayKetThuc: '2027-03-05',
    };
    await must(vanThu.put(`/api/dot-kham/${idDk}`).send(moi));
    expect((await dot(vanThu, idDk)).TenDot).toBe('Đợt đã đổi tên');
    const gui = await dotDaGui();
    expect((await gui.vanThu.put(`/api/dot-kham/${gui.idDk}`).send(moi)).status).toBe(409);
  });

  it('chuyển đã gửi → đang khám → đã đóng, đúng thứ tự', async () => {
    const { idDk, vanThu } = await dotDaGui();
    expect((await vanThu.post(`/api/dot-kham/${idDk}/dong`)).status).toBe(409);
    await must(vanThu.post(`/api/dot-kham/${idDk}/bat-dau`));
    expect((await dot(vanThu, idDk)).TrangThai).toBe('DANG_KHAM');
    await must(vanThu.post(`/api/dot-kham/${idDk}/dong`));
    expect((await dot(vanThu, idDk)).TrangThai).toBe('DA_DONG');
  });

  it('theo dõi xác nhận từng tiểu đoàn; đổi giờ thì phải xác nhận lại', async () => {
    const { idDk, vanThu } = await dotDaGui();
    const lich = async () => (await must(vanThu.get(`/api/dot-kham/${idDk}/lich`)))[0];
    const { ID_LICH } = await lich();
    await must((await login(app, 'qytd1')).post(`/api/lich/${ID_LICH}/xac-nhan`));
    expect(await lich()).toEqual(
      expect.objectContaining({ TrangThaiXacNhan: 'DA_XAC_NHAN', TenTieuDoan: 'Tiểu đoàn 1' }),
    );
    expect(await dot(vanThu, idDk)).toEqual(expect.objectContaining({ SoLich: 1, SoXacNhan: 1 }));
    await must(vanThu.put(`/api/dot-kham/lich/${ID_LICH}`).send({ ngayGioKham: GIO('03') }));
    expect(await lich()).toEqual(
      expect.objectContaining({ TrangThaiXacNhan: 'CHO_XAC_NHAN', NgayGioKham: GIO('03') }),
    );
    // Danh sách học viên của tiểu đoàn để in thông báo lịch (MB01)
    const ds = await must(vanThu.get(`/api/dot-kham/lich/${ID_LICH}/danh-sach`));
    expect(ds.length).toBeGreaterThanOrEqual(20);
    expect(Object.keys(ds[0]).sort()).toEqual(['CapBac', 'HoTen', 'TenDonVi']);
  });
});

describe('Hồ sơ học viên', () => {
  it('xem hồ sơ chỉ thấy 4 số cuối CCCD và được ghi nhật ký', async () => {
    const vanThu = await login(app, 'vanthu');
    const hv = await must(vanThu.get('/api/hoc-vien/2'));
    expect(hv.SoCCCDChe).toMatch(/^\*{8}\d{4}$/);
    expect(hv).not.toHaveProperty('SoCCCD');
    const nhatKy = await must((await login(app, 'admin')).get('/api/nhat-ky?size=5'));
    expect(nhatKy).toContainEqual(
      expect.objectContaining({ HanhDong: 'XEM', BangDuLieu: 'HOC_VIEN', KhoaDuLieu: '2' }),
    );
  });

  it('văn thư sửa được hồ sơ, bỏ trống CCCD thì giữ số cũ; vai trò khác không sửa được', async () => {
    const vanThu = await login(app, 'vanthu');
    const cu = await must(vanThu.get('/api/hoc-vien/12'));
    const moi = {
      hoTen: cu.HoTen,
      ngaySinh: cu.NgaySinh.slice(0, 10),
      gioiTinh: cu.GioiTinh,
      capBac: 'Trung sĩ',
      idDv: cu.ID_DV,
      idTd: cu.ID_TD,
      soBHYT: cu.SoBHYT,
      sdt: '0900000001',
      diUng: 'Bụi',
    };
    await must(vanThu.put('/api/hoc-vien/12').send(moi));
    const sau = await must(vanThu.get('/api/hoc-vien/12'));
    expect(sau).toEqual(
      expect.objectContaining({ CapBac: 'Trung sĩ', DiUng: 'Bụi', SoCCCDChe: cu.SoCCCDChe }),
    );
    expect((await (await login(app, 'bacsi')).put('/api/hoc-vien/12').send(moi)).status).toBe(403);
  });
});

describe('Chuyển tuyến', () => {
  it('văn thư không còn quyền gì với giấy chuyển tuyến', async () => {
    const vanThu = await login(app, 'vanthu');
    for (const url of [
      '/api/chuyen-tuyen',
      '/api/chuyen-tuyen/1',
      '/api/chuyen-tuyen/nguon?idHv=1',
    ]) {
      expect((await vanThu.get(url)).status).toBe(403);
    }
    expect((await vanThu.post('/api/chuyen-tuyen').send({})).status).toBe(403);
    for (const viec of ['huy', 'da-chuyen', 'ket-qua']) {
      expect((await vanThu.post(`/api/chuyen-tuyen/1/${viec}`).send({})).status).toBe(403);
    }
  });
});

describe('Báo cáo (M13, M14)', () => {
  it('số liệu tổng hợp theo mẫu MB10 khớp nhau', async () => {
    const vanThu = await login(app, 'vanthu');
    const dots = await must(vanThu.get('/api/dot-kham'));
    const cu = dots.find((d: { TenDot: string }) => d.TenDot.includes('6 tháng đầu năm'));
    const bc = await must(vanThu.get(`/api/bao-cao/tong-hop?idDk=${cu.ID_DK}`));
    expect(bc.dot.TenDot).toBe(cu.TenDot);
    const tong = (k: string) => bc.donVi.reduce((s: number, r: never) => s + r[k], 0);
    expect(tong('TongQS')).toBeGreaterThanOrEqual(40);
    expect(tong('DaKham')).toBe(40);
    expect([1, 2, 3, 4, 5, 6].reduce((s, i) => s + tong(`Loai${i}`), 0)).toBe(40);
    expect(bc.donVi[0]).toEqual(
      expect.objectContaining({
        TenTieuDoan: 'Tiểu đoàn 1',
        TenDaiDoi: 'Đại đội 1',
        TenDonVi: expect.any(String),
      }),
    );
    for (const k of ['luotKham', 'benhAn', 'giayChuyen', 'ketQuaTuyenTren']) {
      expect(typeof bc[k]).toBe('number');
    }
    expect(Array.isArray(bc.nhomBenh)).toBe(true);
    const bs = await login(app, 'bacsi');
    expect((await bs.get(`/api/bao-cao/tong-hop?idDk=${cu.ID_DK}`)).status).toBe(403);
  });

  it('văn thư xem được ca đang điều trị nhưng không kèm họ tên', async () => {
    const res = await must((await login(app, 'vanthu')).get('/api/bao-cao/ca-dieu-tri'));
    expect(res.length).toBeGreaterThan(0);
    expect(res[0]).not.toHaveProperty('HoTen');
    expect(res[0]).not.toHaveProperty('ID_HV');
    const cn = await must((await login(app, 'chunhiem')).get('/api/bao-cao/ca-dieu-tri'));
    expect(cn[0].HoTen).toBeTruthy();
  });
});

describe('Thứ tự danh sách đợt khám', () => {
  it('đợt tạo gần nhất đứng đầu, dù ngày khám sớm hơn đợt khác', async () => {
    const vanThu = await login(app, 'vanthu');
    const { idDk } = await must(
      vanThu.post('/api/dot-kham').send({
        tenDot: 'Đợt lập sau nhưng khám sớm',
        loaiDot: 'DINH_KY',
        ngayBatDau: '2020-01-01',
        ngayKetThuc: '2020-01-02',
      }),
    );
    const ds = await must(vanThu.get('/api/dot-kham'));
    expect(ds[0].ID_DK).toBe(idDk);
  });
});

describe('Xóa đợt khám còn nháp', () => {
  it('văn thư xóa được đợt nháp, có ghi nhật ký', async () => {
    const idDk = await taoDotKham(app);
    const vanThu = await login(app, 'vanthu');
    await must(vanThu.delete(`/api/dot-kham/${idDk}`));
    const ds = await must(vanThu.get('/api/dot-kham'));
    expect(ds.map((d: { ID_DK: number }) => d.ID_DK)).not.toContain(idDk);
    const nhatKy = await must((await login(app, 'admin')).get('/api/nhat-ky?size=10'));
    expect(nhatKy).toContainEqual(
      expect.objectContaining({
        HanhDong: 'XOA',
        BangDuLieu: 'DOT_KHAM',
        KhoaDuLieu: String(idDk),
      }),
    );
  });

  it('đợt đã gửi lịch thì không xóa được; vai trò khác cũng không', async () => {
    const vanThu = await login(app, 'vanthu');
    const idDk = await dotDangKham(app);
    const res = await vanThu.delete(`/api/dot-kham/${idDk}`);
    expect(res.status).toBe(409);
    expect(res.body.message).toBe('Chỉ xóa được đợt còn ở trạng thái nháp');
    const nhap = await taoDotKham(app);
    for (const ai of ['chunhiem', 'bacsi', 'admin', 'qytd1']) {
      expect((await (await login(app, ai)).delete(`/api/dot-kham/${nhap}`)).status).toBe(403);
    }
  });
});
