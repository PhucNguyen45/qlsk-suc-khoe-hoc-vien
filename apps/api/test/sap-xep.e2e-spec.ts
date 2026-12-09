// Sắp xếp phía máy chủ cho các bảng phân trang.
import type { INestApplication } from '@nestjs/common';
import { login, must, startApp } from './helpers';

type Dong = Record<string, unknown>;

// Mỗi endpoint: ai gọi, và mọi cột bảng cho phép bấm sắp xếp
const BANG: [string, string, string[]][] = [
  [
    'vanthu',
    '/api/hoc-vien',
    ['ID_HV', 'HoTen', 'NgaySinh', 'GioiTinh', 'CapBac', 'DiUng', 'ID_DV', 'ID_TD'],
  ],
  ['qytd1', '/api/hoc-vien', ['ID_HV', 'HoTen', 'ID_DV', 'ID_TD']],
  [
    'bacsi',
    '/api/phieu-kham',
    ['ID_PK', 'HoTen', 'TenDot', 'NgayKham', 'LoaiSucKhoe', 'TrangThai'],
  ],
  ['bacsi', '/api/yeu-cau', ['ID_YC', 'HoTen', 'NgayTao', 'MucDo', 'TrangThai']],
  ['qytd1', '/api/yeu-cau', ['ID_YC', 'HoTen', 'NgayTao', 'MucDo', 'TrangThai']],
  [
    'bacsi',
    '/api/luot-kham',
    ['ThoiDiem', 'HoTen', 'LoaiKham', 'NhomBenh', 'ChanDoan', 'SoDonThuoc'],
  ],
  [
    'bacsi',
    '/api/benh-an',
    [
      'ID_BA',
      'HoTen',
      'TenTieuDoan',
      'NgayVaoVien',
      'NhomBenhChinh',
      'ChanDoanVaoVien',
      'TrangThai',
    ],
  ],
  [
    'bacsi',
    '/api/chuyen-tuyen',
    ['SoGiay', 'HoTen', 'NgayViet', 'NoiChuyenDen', 'LyDoChuyen', 'TrangThai'],
  ],
  [
    'admin',
    '/api/nhat-ky',
    ['ThoiDiem', 'TenDangNhap', 'HanhDong', 'BangDuLieu', 'KhoaDuLieu', 'LyDo'],
  ],
];

describe('Sắp xếp bảng phân trang', () => {
  let app: INestApplication;
  beforeAll(async () => {
    app = await startApp();
  });
  afterAll(async () => {
    await app.close();
  });

  it.each(BANG)('%s %s: mọi cột sắp được cả hai chiều', async (ai, url, cot) => {
    const agent = await login(app, ai);
    for (const c of cot) {
      for (const chieu of ['asc', 'desc']) {
        const res = await agent.get(url).query({ sap: c, chieu, size: 5 });
        expect({ c, chieu, status: res.status }).toEqual({ c, chieu, status: 200 });
      }
    }
  });

  it('sắp theo mã trên toàn bộ dữ liệu, không chỉ trang đang xem', async () => {
    const agent = await login(app, 'vanthu');
    const ma = async (chieu: string) =>
      (await must(agent.get('/api/hoc-vien').query({ sap: 'ID_HV', chieu, size: 3 }))).map(
        (h: { ID_HV: number }) => h.ID_HV,
      );
    const tang = await ma('asc');
    const giam = await ma('desc');
    expect(tang).toEqual([1, 2, 3]);
    expect(giam[0]).toBeGreaterThanOrEqual(40);
    expect(giam).toEqual([...giam].sort((a, b) => b - a));
  });

  it('cột lạ bị bỏ qua, chiều lạ bị từ chối', async () => {
    const agent = await login(app, 'qytd1');
    // Quân y tiểu đoàn không có cột ngày sinh: giữ thứ tự mặc định, không lỗi
    for (const sap of ['NgaySinh', 'SoCCCD', '1; DROP TABLE x', 'toString']) {
      expect((await agent.get('/api/hoc-vien').query({ sap })).status).toBe(200);
    }
    expect((await agent.get('/api/hoc-vien').query({ sap: 'HoTen', chieu: 'x' })).status).toBe(400);
  });
});

describe('Thứ tự mặc định: mới nhất đứng trước', () => {
  let app: INestApplication;
  beforeAll(async () => {
    app = await startApp();
  });
  afterAll(async () => {
    await app.close();
  });

  it.each([
    ['admin', '/api/tai-khoan', (r: Dong) => Number(r.ID_ND)],
    ['qytd1', '/api/lich/cua-toi', (r: Dong) => Date.parse(String(r.NgayGioKham))],
    ['chunhiem', '/api/bao-cao/nhom-benh', (r: Dong) => Number(r.Nam) * 100 + Number(r.Thang)],
    ['chunhiem', '/api/bao-cao/ca-dieu-tri', (r: Dong) => Date.parse(String(r.NgayVaoVien))],
  ])('%s %s', async (ai, duong, khoa) => {
    const ds: Dong[] = await must((await login(app, ai)).get(duong));
    const gia = ds.map(khoa);
    expect(new Set(gia).size).toBeGreaterThan(1);
    expect(gia).toEqual([...gia].sort((a, b) => b - a));
  });
});
