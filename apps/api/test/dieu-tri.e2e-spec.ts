// Bệnh án, diễn biến, ra viện, chuyển tuyến, trả lại phiếu, in phiếu, nhật ký, cảnh báo.
import type { INestApplication } from '@nestjs/common';
import { login, must, startApp, taoLuotKham, taoPhieu, taoYeuCau, uniq } from './helpers';

let app: INestApplication;
beforeAll(async () => {
  app = await startApp();
});
afterAll(async () => {
  await app.close();
});

/** Học viên mới của tiểu đoàn 1, để mỗi test không đụng bệnh án của test khác. */
async function taoHocVien(): Promise<{ idHv: number; hoTen: string }> {
  const vanThu = await login(app, 'vanthu');
  const mau = await must(vanThu.get('/api/hoc-vien/1'));
  const hoTen = `Học viên thử ${uniq()}`;
  const { idHv } = await must(
    vanThu.post('/api/hoc-vien').send({
      hoTen,
      ngaySinh: '2004-05-01',
      gioiTinh: 'NAM',
      idDv: mau.ID_DV,
      idTd: mau.ID_TD,
      soCCCD: `9${uniq()}000`.slice(0, 12),
    }),
  );
  return { idHv, hoTen };
}

async function taoBenhAn(idHv?: number): Promise<{ idBa: number; idHv: number }> {
  const hv = idHv ?? (await taoHocVien()).idHv;
  const idLk = await taoLuotKham(app, hv);
  const bacSi = await login(app, 'bacsi');
  const { idBa } = await must(
    bacSi.post('/api/benh-an').send({
      idHv: hv,
      idLk,
      lyDoVaoVien: 'Sốt cao liên tục',
      nhomBenh: 'Hô hấp',
      chanDoanVaoVien: 'Viêm phổi',
    }),
  );
  return { idBa, idHv: hv };
}

async function taoGiay(): Promise<{ idGct: number; idBa: number; idHv: number }> {
  const { idBa, idHv } = await taoBenhAn();
  const bacSi = await login(app, 'bacsi');
  const { idGct } = await must(
    bacSi.post('/api/chuyen-tuyen').send({
      idHv,
      idBa,
      noiChuyenDen: 'Bệnh viện Quân y 103',
      lyDoChuyen: 'Vượt khả năng điều trị',
    }),
  );
  return { idGct, idBa, idHv };
}

describe('Bệnh án (M07)', () => {
  it('bác sĩ lập bệnh án, chủ nhiệm đọc được chi tiết', async () => {
    const { idBa } = await taoBenhAn();
    const res = await (await login(app, 'chunhiem')).get(`/api/benh-an/${idBa}`);
    expect(res.status).toBe(200);
    expect(res.body).toEqual(
      expect.objectContaining({
        TrangThai: 'DANG_DIEU_TRI',
        ChanDoanVaoVien: 'Viêm phổi',
        dienBien: [],
      }),
    );
  });

  it('mỗi học viên chỉ một bệnh án đang điều trị: 409 kèm thông báo rõ', async () => {
    const { idHv } = await taoBenhAn();
    const res = await (await login(app, 'bacsi')).post('/api/benh-an').send({
      idHv,
      lyDoVaoVien: 'Đau bụng',
    });
    expect(res.status).toBe(409);
    expect(res.body.message).toBe('Học viên đang có một bệnh án chưa kết thúc');
  });

  it('văn thư và quân y tiểu đoàn không đọc được bệnh án', async () => {
    const { idBa } = await taoBenhAn();
    for (const ten of ['vanthu', 'qytd1', 'admin']) {
      expect((await (await login(app, ten)).get(`/api/benh-an/${idBa}`)).status).toBe(403);
    }
  });

  it('bác sĩ cập nhật được chẩn đoán khi còn đang điều trị', async () => {
    const { idBa } = await taoBenhAn();
    const bacSi = await login(app, 'bacsi');
    await must(bacSi.put(`/api/benh-an/${idBa}`).send({ chanDoanVaoVien: 'Viêm phế quản' }));
    const res = await bacSi.get(`/api/benh-an/${idBa}`);
    expect(res.body.ChanDoanVaoVien).toBe('Viêm phế quản');
    expect(res.body.LyDoVaoVien).toBe('Sốt cao liên tục');
  });
});

describe('Diễn biến điều trị (M08) và đơn nội trú', () => {
  it('ghi diễn biến rồi đọc lại trong bệnh án', async () => {
    const { idBa } = await taoBenhAn();
    const bacSi = await login(app, 'bacsi');
    await must(
      bacSi
        .post(`/api/benh-an/${idBa}/dien-bien`)
        .send({ mach: 88, nhietDo: 38.5, huyetAp: '120/80', yLenh: 'Hạ sốt' }),
    );
    const res = await bacSi.get(`/api/benh-an/${idBa}`);
    expect(res.body.dienBien).toEqual([
      expect.objectContaining({ Mach: 88, NhietDo: 38.5, HuyetAp: '120/80', YLenh: 'Hạ sốt' }),
    ]);
  });

  it('diễn biến trống bị từ chối', async () => {
    const { idBa } = await taoBenhAn();
    const res = await (await login(app, 'bacsi')).post(`/api/benh-an/${idBa}/dien-bien`).send({});
    expect(res.status).toBe(400);
  });

  it('kê đơn nội trú theo bệnh án và đọc lại theo idBa', async () => {
    const { idBa, idHv } = await taoBenhAn();
    const bacSi = await login(app, 'bacsi');
    await must(
      bacSi.post('/api/don-thuoc').send({
        idHv,
        idBa,
        thuoc: [{ stt: 1, tenThuoc: 'Paracetamol', soNgayDung: 3 }],
      }),
    );
    const res = await (await login(app, 'chunhiem')).get(`/api/don-thuoc?idBa=${idBa}`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].thuoc[0].TenThuoc).toBe('Paracetamol');
  });
});

describe('Kết thúc điều trị (M10)', () => {
  it('ra viện xong thì khóa diễn biến và không kết thúc lại được', async () => {
    const { idBa } = await taoBenhAn();
    const bacSi = await login(app, 'bacsi');
    const body = { chanDoanRaVien: 'Khỏi viêm phổi', tinhTrangRaVien: 'Khỏi' };
    await must(bacSi.post(`/api/benh-an/${idBa}/ket-thuc`).send(body));
    const res = await bacSi.get(`/api/benh-an/${idBa}`);
    expect(res.body.TrangThai).toBe('DA_RA_VIEN');
    expect(res.body.NgayRaVien).toBeTruthy();
    expect((await bacSi.post(`/api/benh-an/${idBa}/ket-thuc`).send(body)).status).toBe(409);
    expect((await bacSi.post(`/api/benh-an/${idBa}/dien-bien`).send({ mach: 80 })).status).toBe(
      409,
    );
  });
});

describe('Ca đang điều trị (M14)', () => {
  it('liệt kê theo đơn vị và nhóm bệnh, bỏ ca đã ra viện, không lộ chẩn đoán', async () => {
    const dang = await taoBenhAn();
    const xong = await taoBenhAn();
    await must(
      (await login(app, 'bacsi'))
        .post(`/api/benh-an/${xong.idBa}/ket-thuc`)
        .send({ chanDoanRaVien: 'Khỏi', tinhTrangRaVien: 'Khỏi' }),
    );
    // Danh sách người bệnh chỉ dành cho chủ nhiệm (chức năng 4.2), văn thư bị từ chối
    const vanThu = await login(app, 'vanthu');
    expect((await vanThu.get('/api/bao-cao/ca-dieu-tri')).status).toBe(403);
    const res = await (await login(app, 'chunhiem')).get('/api/bao-cao/ca-dieu-tri');
    expect(res.status).toBe(200);
    const ids = res.body.map((r: { ID_BA: number }) => r.ID_BA);
    expect(ids).toContain(dang.idBa);
    expect(ids).not.toContain(xong.idBa);
    const dong = res.body.find((r: { ID_BA: number }) => r.ID_BA === dang.idBa);
    expect(dong).toEqual(expect.objectContaining({ NhomBenhChinh: 'Hô hấp', SoNgay: 0 }));
    expect(dong.TenTieuDoan).toBeTruthy();
    expect(dong).not.toHaveProperty('ChanDoanVaoVien');
  });
});

describe('Giấy chuyển tuyến (M11)', () => {
  it('lập, có số giấy, chủ nhiệm duyệt; người khác không duyệt được', async () => {
    const { idGct } = await taoGiay();
    const bacSi = await login(app, 'bacsi');
    expect((await bacSi.post(`/api/chuyen-tuyen/${idGct}/duyet`)).status).toBe(403);
    const chuNhiem = await login(app, 'chunhiem');
    await must(chuNhiem.post(`/api/chuyen-tuyen/${idGct}/duyet`));
    const res = await chuNhiem.get(`/api/chuyen-tuyen/${idGct}`);
    expect(res.body.TrangThai).toBe('DA_DUYET');
    expect(res.body.SoGiay).toMatch(/^CT-\d{4}-\d+$/);
    expect(res.body.TenNguoiDuyet).toBeTruthy();
    expect((await chuNhiem.post(`/api/chuyen-tuyen/${idGct}/duyet`)).status).toBe(409);
  });

  it('phải gắn với một lượt khám hoặc bệnh án của đúng học viên', async () => {
    const { idBa } = await taoBenhAn();
    const khac = await taoHocVien();
    const bacSi = await login(app, 'bacsi');
    const chung = { noiChuyenDen: 'BV 103', lyDoChuyen: 'Cần chụp MRI' };
    expect((await bacSi.post('/api/chuyen-tuyen').send({ ...chung, idHv: khac.idHv })).status).toBe(
      400,
    );
    expect(
      (await bacSi.post('/api/chuyen-tuyen').send({ ...chung, idHv: khac.idHv, idBa })).status,
    ).toBe(400);
  });

  it('văn thư lập được, bác sĩ đề nghị lấy từ bệnh án', async () => {
    const { idBa, idHv } = await taoBenhAn();
    const vanThu = await login(app, 'vanthu');
    const { idGct } = await must(
      vanThu
        .post('/api/chuyen-tuyen')
        .send({ idHv, idBa, noiChuyenDen: 'BV 103', lyDoChuyen: 'Phẫu thuật' }),
    );
    const res = await vanThu.get(`/api/chuyen-tuyen/${idGct}`);
    expect(res.body.TenBacSiDeNghi).toBeTruthy();
    expect(res.body.TenBacSiDeNghi).not.toBe(res.body.TenNguoiLap);
  });

  it('hủy được khi còn chờ duyệt', async () => {
    const { idGct } = await taoGiay();
    const bacSi = await login(app, 'bacsi');
    await must(bacSi.post(`/api/chuyen-tuyen/${idGct}/huy`));
    expect((await bacSi.get(`/api/chuyen-tuyen/${idGct}`)).body.TrangThai).toBe('HUY');
  });
});

describe('Kết quả chuyển tuyến (M12)', () => {
  it('đã duyệt → đã chuyển (đóng bệnh án) → có kết quả, ghi vào hồ sơ', async () => {
    const { idGct, idBa, idHv } = await taoGiay();
    const vanThu = await login(app, 'vanthu');
    expect((await vanThu.post(`/api/chuyen-tuyen/${idGct}/da-chuyen`)).status).toBe(409);
    await must((await login(app, 'chunhiem')).post(`/api/chuyen-tuyen/${idGct}/duyet`));
    await must(vanThu.post(`/api/chuyen-tuyen/${idGct}/da-chuyen`));

    const bacSi = await login(app, 'bacsi');
    expect((await bacSi.get(`/api/benh-an/${idBa}`)).body.TrangThai).toBe('DA_CHUYEN_TUYEN');

    await must(
      vanThu
        .post(`/api/chuyen-tuyen/${idGct}/ket-qua`)
        .send({ chanDoan: 'Đã mổ ruột thừa', loiDan: 'Tái khám sau 2 tuần' }),
    );
    const giay = (await vanThu.get(`/api/chuyen-tuyen/${idGct}`)).body;
    expect(giay.TrangThai).toBe('HOAN_THANH');
    expect(giay.KetQuaChanDoan).toBe('Đã mổ ruột thừa');
    expect(giay.KetQuaLoiDan).toContain('Tái khám sau 2 tuần');
    const luot = (await bacSi.get(`/api/luot-kham?idHv=${idHv}&size=50`)).body;
    expect(luot).toContainEqual(expect.objectContaining({ ChanDoan: 'Đã mổ ruột thừa' }));
  });
});

describe('Trả lại phiếu khám (M03)', () => {
  it('chủ nhiệm trả lại kèm lý do, bác sĩ thấy lý do và gửi lại được', async () => {
    const idPk = await taoPhieu(app);
    const bacSi = await login(app, 'bacsi');
    await must(bacSi.post(`/api/phieu-kham/${idPk}/gui-duyet`).send({ loaiSucKhoe: 2 }));
    const chuNhiem = await login(app, 'chunhiem');
    expect((await chuNhiem.post(`/api/phieu-kham/${idPk}/tra-lai`).send({})).status).toBe(400);
    await must(chuNhiem.post(`/api/phieu-kham/${idPk}/tra-lai`).send({ lyDo: 'Thiếu điểm mắt' }));
    const phieu = (await bacSi.get(`/api/phieu-kham/${idPk}`)).body;
    expect(phieu.TrangThai).toBe('TRA_LAI');
    expect(phieu.LyDoTraLai).toBe('Thiếu điểm mắt');
    await must(bacSi.post(`/api/phieu-kham/${idPk}/gui-duyet`).send({ loaiSucKhoe: 2 }));
  });
});

describe('In phiếu khám (M04)', () => {
  it('văn thư chỉ thấy và mở được phiếu đã duyệt', async () => {
    const idPk = await taoPhieu(app);
    const vanThu = await login(app, 'vanthu');
    expect((await vanThu.get(`/api/phieu-kham/${idPk}`)).status).toBe(403);
    await must(
      (await login(app, 'bacsi'))
        .post(`/api/phieu-kham/${idPk}/gui-duyet`)
        .send({ loaiSucKhoe: 1 }),
    );
    await must(
      (await login(app, 'chunhiem')).post(`/api/phieu-kham/${idPk}/duyet`).send({ loaiSucKhoe: 1 }),
    );
    const res = await vanThu.get(`/api/phieu-kham/${idPk}`);
    expect(res.status).toBe(200);
    expect(res.body).toEqual(expect.objectContaining({ HoTen: 'Nguyễn Văn An' }));
    expect(res.body.NgaySinh).toBeTruthy();
    expect(res.body.TenDonVi).toBeTruthy();
    const ds = await vanThu.get('/api/phieu-kham?trangThai=DANG_KHAM&size=100');
    expect(ds.status).toBe(200);
    expect(ds.body.every((p: { TrangThai: string }) => p.TrangThai === 'DA_DUYET')).toBe(true);
  });
});

describe('Nhật ký thao tác (M16)', () => {
  const nhatKyGanNhat = async () =>
    (await (await login(app, 'admin')).get('/api/nhat-ky?size=40')).body;

  it('ghi lượt xem hồ sơ và thao tác thêm', async () => {
    const { idBa } = await taoBenhAn();
    await must((await login(app, 'chunhiem')).get(`/api/benh-an/${idBa}`));
    const nk = await nhatKyGanNhat();
    expect(nk).toContainEqual(
      expect.objectContaining({
        HanhDong: 'XEM',
        BangDuLieu: 'BENH_AN',
        KhoaDuLieu: String(idBa),
        TenDangNhap: 'chunhiem',
      }),
    );
    expect(nk).toContainEqual(
      expect.objectContaining({
        HanhDong: 'THEM',
        BangDuLieu: 'BENH_AN',
        KhoaDuLieu: String(idBa),
        TenDangNhap: 'bacsi',
      }),
    );
  });

  it('không ghi khi thao tác bị từ chối', async () => {
    const { idBa } = await taoBenhAn();
    expect((await (await login(app, 'vanthu')).get(`/api/benh-an/${idBa}`)).status).toBe(403);
    expect(await nhatKyGanNhat()).not.toContainEqual(
      expect.objectContaining({ HanhDong: 'XEM', KhoaDuLieu: String(idBa) }),
    );
  });
});

describe('Cảnh báo hỗ trợ quyết định (Chương 7)', () => {
  it('trả đủ bốn nhóm; yêu cầu vừa lập chưa bị coi là quá hạn', async () => {
    const idYc = await taoYeuCau(app);
    const res = await (await login(app, 'chunhiem')).get('/api/canh-bao');
    expect(res.status).toBe(200);
    expect(Object.keys(res.body).sort()).toEqual(['chiSo', 'cumBenh', 'quaHan', 'tienDo']);
    expect(res.body.quaHan.map((r: { ID_YC: number }) => r.ID_YC)).not.toContain(idYc);
  });

  it('đánh dấu BMI ngoài ngưỡng và huyết áp cao từ phiếu mới nhất', async () => {
    const { idHv } = await taoHocVien();
    const idPk = await taoPhieu(app, idHv);
    const bacSi = await login(app, 'bacsi');
    await must(
      bacSi
        .put(`/api/phieu-kham/${idPk}`)
        .send({ ngayKham: '2027-02-01', chieuCao: 170, canNang: 95 }),
    );
    await must(
      bacSi
        .put(`/api/phieu-kham/${idPk}/chi-tieu`)
        .send({ items: [{ maCt: 'HUYET_AP', giaTri: '150/95' }] }),
    );
    const res = await bacSi.get('/api/canh-bao');
    expect(res.body.chiSo).toContainEqual(
      expect.objectContaining({ ID_HV: idHv, BMI: 32.9, HuyetAp: '150/95' }),
    );
  });

  it('báo cụm khi một tiểu đoàn có từ 5 lượt cùng nhóm bệnh trong 3 ngày', async () => {
    const nhom = `Cụm ${uniq()}`;
    const bacSi = await login(app, 'bacsi');
    for (let i = 0; i < 5; i++) {
      await must(
        bacSi.post('/api/luot-kham').send({ idHv: i + 1, loaiKham: 'NGOAI_TRU', nhomBenh: nhom }),
      );
    }
    const res = await bacSi.get('/api/canh-bao');
    expect(res.body.cumBenh).toContainEqual(expect.objectContaining({ NhomBenh: nhom, SoCa: 5 }));
  });
});
