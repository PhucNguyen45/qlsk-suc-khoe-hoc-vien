// Việc của bác sĩ theo Bảng 4.4 và quy trình mục 1.1.2 của báo cáo.
import type { INestApplication } from '@nestjs/common';
import {
  login,
  must,
  startApp,
  taoDotKham,
  taoLuotKham,
  taoPhieu,
  taoYeuCau,
  uniq,
} from './helpers';

let app: INestApplication;
beforeAll(async () => {
  app = await startApp();
});
afterAll(async () => {
  await app.close();
});

/** Học viên riêng cho mỗi test, để không đụng bệnh án đang mở của dữ liệu mẫu. */
async function hocVienMoi(): Promise<number> {
  const vanThu = await login(app, 'vanthu');
  const { idHv } = await must(
    vanThu.post('/api/hoc-vien').send({
      hoTen: `Học viên ${uniq()}`,
      ngaySinh: '2006-01-01',
      gioiTinh: 'NAM',
      idDv: 7,
      idTd: 1,
      soCCCD: uniq().padStart(12, '9').slice(-12),
    }),
  );
  return idHv;
}

describe('Tiền sử bệnh', () => {
  it('gom lượt khám, đơn thuốc, bệnh án, phiếu đã duyệt; mỗi lần xem ghi nhật ký', async () => {
    const bacSi = await login(app, 'bacsi');
    const ts = await must(bacSi.get('/api/hoc-vien/3/tien-su'));
    expect(ts.luotKham.length).toBeGreaterThan(0);
    // Test khác có thể thêm lượt khám chưa có chẩn đoán cho cùng học viên: không dựa vào dòng đầu
    expect(ts.luotKham).toContainEqual(
      expect.objectContaining({ ChanDoan: expect.any(String), ThoiDiem: expect.any(String) }),
    );
    expect(ts.luotKham.some((l: { Thuoc: string | null }) => l.Thuoc)).toBe(true);
    expect(ts.benhAn.length).toBeGreaterThan(0);
    expect(ts.phieu).toEqual(expect.objectContaining({ LoaiSucKhoe: expect.any(Number) }));
    const nhatKy = await must((await login(app, 'admin')).get('/api/nhat-ky?size=5'));
    expect(nhatKy).toContainEqual(
      expect.objectContaining({ HanhDong: 'XEM', BangDuLieu: 'TIEN_SU', KhoaDuLieu: '3' }),
    );
  });

  it('văn thư, quân y tiểu đoàn, quản trị không xem được', async () => {
    for (const ai of ['vanthu', 'qytd1', 'admin']) {
      expect((await (await login(app, ai)).get('/api/hoc-vien/3/tien-su')).status).toBe(403);
    }
  });
});

describe('Nhập viện và chuyển tuyến từ lượt khám', () => {
  it('lập bệnh án thì lượt khám mở đầu thành nội trú, tra lại được theo lượt khám', async () => {
    const bacSi = await login(app, 'bacsi');
    const idHv = await hocVienMoi();
    const idLk = await taoLuotKham(app, idHv);
    const { idBa } = await must(
      bacSi.post('/api/benh-an').send({ idHv, idLk, lyDoVaoVien: 'Sốt cao' }),
    );
    const [lk] = await must(bacSi.get(`/api/luot-kham?idLk=${idLk}`));
    expect(lk.LoaiKham).toBe('NOI_TRU');
    const ba = await must(bacSi.get(`/api/benh-an?idLk=${idLk}`));
    expect(ba.map((b: { ID_BA: number }) => b.ID_BA)).toEqual([idBa]);
  });

  it('bác sĩ lập, sửa và hủy được giấy còn chờ duyệt', async () => {
    const bacSi = await login(app, 'bacsi');
    const idHv = await hocVienMoi();
    const idLk = await taoLuotKham(app, idHv);
    const { idGct } = await must(
      bacSi.post('/api/chuyen-tuyen').send({ idHv, idLk, noiChuyenDen: 'Viện A', lyDoChuyen: 'x' }),
    );
    await must(
      bacSi.put(`/api/chuyen-tuyen/${idGct}`).send({ noiChuyenDen: 'Viện B', lyDoChuyen: 'x' }),
    );
    const giay = await must(bacSi.get(`/api/chuyen-tuyen?idLk=${idLk}`));
    expect(giay.map((g: { NoiChuyenDen: string }) => g.NoiChuyenDen)).toEqual(['Viện B']);
    await must(bacSi.post(`/api/chuyen-tuyen/${idGct}/huy`));
  });
});

describe('Giấy chuyển tuyến (MB08)', () => {
  it('trả chẩn đoán của lượt khám để in lên giấy', async () => {
    const bacSi = await login(app, 'bacsi');
    const idHv = await hocVienMoi();
    const { idLk } = await must(
      bacSi.post('/api/luot-kham').send({ idHv, loaiKham: 'NGOAI_TRU', chanDoan: 'Rách sụn chêm' }),
    );
    await must(
      bacSi.post('/api/chuyen-tuyen').send({ idHv, idLk, noiChuyenDen: 'Viện A', lyDoChuyen: 'x' }),
    );
    const [giay] = await must(bacSi.get(`/api/chuyen-tuyen?idLk=${idLk}`));
    expect(giay.ChanDoan).toBe('Rách sụn chêm');
  });
});

describe('Sổ khám bệnh (MB03)', () => {
  it('có đơn vị, sinh hiệu lúc đề nghị khám và số giấy chuyển tuyến', async () => {
    const bacSi = await login(app, 'bacsi');
    const [dong] = await must(bacSi.get('/api/luot-kham?size=1&idHv=30&sap=ThoiDiem&chieu=asc'));
    expect(dong).toEqual(
      expect.objectContaining({
        TenDonVi: expect.any(String),
        Mach: expect.any(Number),
        HuyetAp: expect.any(String),
        SoGiayChuyen: expect.any(Number),
      }),
    );
  });
});

describe('Phiếu khám định kỳ', () => {
  it('chỉ lập được trong đợt đang khám', async () => {
    const bacSi = await login(app, 'bacsi');
    const idDk = await taoDotKham(app);
    const res = await bacSi.post('/api/phieu-kham').send({ idHv: 1, idDk, ngayKham: '2027-02-01' });
    expect(res.status).toBe(409);
    expect(res.body.message).toBe('Chỉ lập phiếu được trong đợt đang khám');
  });
});

describe('In đơn thuốc (MB07)', () => {
  it('đơn trả đủ thông tin để in: người bệnh, đơn vị, chẩn đoán, nguồn kê', async () => {
    const bacSi = await login(app, 'bacsi');
    const idHv = await hocVienMoi();
    const { idLk } = await must(
      bacSi.post('/api/luot-kham').send({ idHv, loaiKham: 'NGOAI_TRU', chanDoan: 'Viêm họng cấp' }),
    );
    await must(
      bacSi.post('/api/don-thuoc').send({
        idHv,
        idLk,
        thuoc: [{ stt: 1, tenThuoc: 'Paracetamol', soNgayDung: 3 }],
      }),
    );
    const [don] = await must(bacSi.get(`/api/don-thuoc?idLk=${idLk}`));
    expect(don).toEqual(
      expect.objectContaining({
        HoTen: expect.stringContaining('Học viên'),
        TenDonVi: expect.any(String),
        ChanDoan: 'Viêm họng cấp',
        ID_LK: idLk,
        ID_BA: null,
      }),
    );
  });
});

describe('Bác sĩ chỉ xem tiền sử của người đang được khám, điều trị', () => {
  it('người không có việc gì đang mở thì bị từ chối; có yêu cầu mới thì xem được', async () => {
    const bacSi = await login(app, 'bacsi');
    const idHv = await hocVienMoi();
    const xem = () => bacSi.get(`/api/hoc-vien/${idHv}/tien-su`);
    const res = await xem();
    expect(res.status).toBe(403);
    expect(res.body.message).toBe('Chỉ xem được tiền sử của người đang được khám, điều trị');
    await must((await login(app, 'qytd1')).post('/api/yeu-cau').send({ idHv, trieuChung: 'Ho' }));
    expect((await xem()).status).toBe(200);
  });

  it('chủ nhiệm xem được mọi học viên, gồm cả giấy chuyển tuyến và các phiếu đã duyệt', async () => {
    const cn = await login(app, 'chunhiem');
    const idHv = await hocVienMoi();
    expect((await cn.get(`/api/hoc-vien/${idHv}/tien-su`)).status).toBe(200);
    const cu = await must(cn.get('/api/hoc-vien/30/tien-su'));
    expect(cu.giayChuyen.length).toBeGreaterThan(0);
    expect(cu.phieuCu.length).toBeGreaterThan(0);
  });
});

describe('Miền giá trị theo báo cáo (mục 8.4, từ điển dữ liệu)', () => {
  it('chiều cao 100–220, cân nặng 20–200, nhiệt độ 35–43', async () => {
    const bacSi = await login(app, 'bacsi');
    const phieu = (v: object) =>
      bacSi.post('/api/phieu-kham').send({ idHv: 1, idDk: 1, ngayKham: '2027-02-01', ...v });
    for (const v of [{ chieuCao: 99 }, { chieuCao: 221 }, { canNang: 19 }, { canNang: 201 }]) {
      expect((await phieu(v)).status).toBe(400);
    }
    const quanY = await login(app, 'qytd1');
    for (const nhietDo of [34.9, 43.1]) {
      const res = await quanY.post('/api/yeu-cau').send({ idHv: 1, trieuChung: 'Sốt', nhietDo });
      expect(res.status).toBe(400);
    }
  });
});

describe('Phiếu đã duyệt và lời dặn gửi tiểu đoàn', () => {
  it('bác sĩ không sửa được phiếu đã duyệt, chỉ chủ nhiệm sửa được khi nêu lý do', async () => {
    const bacSi = await login(app, 'bacsi');
    const chuNhiem = await login(app, 'chunhiem');
    const idPk = await taoPhieu(app);
    await must(bacSi.post(`/api/phieu-kham/${idPk}/gui-duyet`).send({ loaiSucKhoe: 1 }));
    await must(chuNhiem.post(`/api/phieu-kham/${idPk}/duyet`).send({ loaiSucKhoe: 1 }));
    const sua = { lyDo: 'Nhập nhầm', loaiSucKhoe: 2 };
    expect((await bacSi.patch(`/api/phieu-kham/${idPk}`).send(sua)).status).toBe(403);
    expect((await must(bacSi.get(`/api/phieu-kham/${idPk}`))).LoaiSucKhoe).toBe(1);
    await must(chuNhiem.patch(`/api/phieu-kham/${idPk}`).send(sua));
  });

  it('lời dặn bác sĩ gửi tới được quân y tiểu đoàn', async () => {
    const idYc = await taoYeuCau(app);
    const bacSi = await login(app, 'bacsi');
    for (const trangThaiMoi of ['DA_TIEP_NHAN', 'DANG_KHAM']) {
      await must(bacSi.patch(`/api/yeu-cau/${idYc}/trang-thai`).send({ trangThaiMoi }));
    }
    const loiDan = 'Nghỉ huấn luyện 3 ngày, uống thuốc đều';
    await must(
      bacSi
        .post(`/api/yeu-cau/${idYc}/ket-qua`)
        .send({ ketLuanChung: 'Cảm cúm', loiDan, canTheoDoi: false, canChuyenTuyen: false }),
    );
    const quanY = await login(app, 'qytd1');
    expect((await must(quanY.get(`/api/yeu-cau/${idYc}/ket-qua`))).LoiDan).toBe(loiDan);
  });
});
