// Việc của quân y tiểu đoàn: M01 (xem, xác nhận), M05 (xem, thêm, sửa) trong tiểu đoàn mình.
import type { INestApplication } from '@nestjs/common';
import { login, must, startApp, taoYeuCau } from './helpers';

let app: INestApplication;
beforeAll(async () => {
  app = await startApp();
});
afterAll(async () => {
  await app.close();
});

describe('Bổ sung yêu cầu bị trả lại', () => {
  it('sửa mục được yêu cầu rồi gửi lại; mục để trống giữ nguyên', async () => {
    const idYc = await taoYeuCau(app);
    const quanY = await login(app, 'qytd1');
    const bacSi = await login(app, 'bacsi');
    // Đang chờ tiếp nhận thì chưa sửa được
    expect((await quanY.put(`/api/yeu-cau/${idYc}`).send({ nhietDo: 38 })).status).toBe(409);
    await must(
      bacSi
        .patch(`/api/yeu-cau/${idYc}/trang-thai`)
        .send({ trangThaiMoi: 'TRA_LAI', lyDo: 'Thiếu nhiệt độ' }),
    );
    expect(
      (await (await login(app, 'qytd2')).put(`/api/yeu-cau/${idYc}`).send({ nhietDo: 38 })).status,
    ).toBe(409);
    await must(quanY.put(`/api/yeu-cau/${idYc}`).send({ nhietDo: 38.2, mach: 90 }));
    const sau = await must(bacSi.get(`/api/yeu-cau/${idYc}`));
    expect(sau).toEqual(
      expect.objectContaining({
        TrangThai: 'DA_GUI',
        NhietDo: 38.2,
        Mach: 90,
        TrieuChung: 'Sốt nhẹ',
      }),
    );
    expect(sau.lichSu.at(-1)).toEqual(
      expect.objectContaining({ TrangThaiCu: 'TRA_LAI', TrangThaiMoi: 'DA_GUI' }),
    );
  });
});

describe('Học viên cần theo dõi', () => {
  it('gồm ca cần theo dõi và kết quả tuyến trên, chỉ của tiểu đoàn mình, không có chẩn đoán', async () => {
    const td1 = await must((await login(app, 'qytd1')).get('/api/yeu-cau/theo-doi'));
    const td2 = await must((await login(app, 'qytd2')).get('/api/yeu-cau/theo-doi'));
    expect(td1.length).toBeGreaterThan(0);
    const tuyenTren = td2.find((d: { Loai: string }) => d.Loai === 'TUYEN_TREN');
    expect(tuyenTren).toEqual(
      expect.objectContaining({
        HoTen: 'Ngô Đức Mạnh',
        LoiDan: expect.stringContaining('Cắt chỉ'),
      }),
    );
    expect(tuyenTren.NoiDung).toContain('Bệnh viện');
    expect(JSON.stringify(tuyenTren)).not.toContain('phẫu thuật nội soi');
    expect(td1.some((d: { HoTen: string }) => d.HoTen === 'Ngô Đức Mạnh')).toBe(false);
    expect((await (await login(app, 'bacsi')).get('/api/yeu-cau/theo-doi')).status).toBe(403);
  });
});

describe('Thứ tự yêu cầu của đơn vị', () => {
  it('quân y thấy yêu cầu mới nhất đứng đầu', async () => {
    const idYc = await taoYeuCau(app);
    const ds = await must((await login(app, 'qytd1')).get('/api/yeu-cau?size=5'));
    expect(ds[0].ID_YC).toBe(idYc);
  });
});

describe('Lịch sử khám của một học viên', () => {
  it('quân y chỉ thấy kết quả tóm tắt của người thuộc tiểu đoàn mình', async () => {
    const quanY = await login(app, 'qytd1');
    const ds = await must(quanY.get('/api/hoc-vien/3/ket-qua-tom-tat'));
    expect(ds.length).toBeGreaterThan(0);
    expect(Object.keys(ds[0]).sort()).toEqual([
      'CanChuyenTuyen',
      'CanTheoDoi',
      'ID_YC',
      'KetLuanChung',
      'LoiDan',
      'NgayTra',
    ]);
    // Học viên số 21 thuộc tiểu đoàn 2
    expect((await quanY.get('/api/hoc-vien/21/ket-qua-tom-tat')).status).toBe(404);
    expect((await quanY.get('/api/hoc-vien/3/tien-su')).status).toBe(403);
    // Tên đơn vị là dữ liệu danh mục, cần để đọc được danh sách
    expect((await quanY.get('/api/don-vi')).status).toBe(200);
    expect((await (await login(app, 'bacsi')).get('/api/don-vi')).status).toBe(200);
  });
});
