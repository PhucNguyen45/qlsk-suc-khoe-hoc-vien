// Kiểu dữ liệu lấy trực tiếp từ db/qlsk_schema_sqlserver.sql.
// Tên trường giữ nguyên như trong schema (ID_HV, HoTen, ...).

export type Role = 'VAN_THU' | 'BAC_SI' | 'CHU_NHIEM' | 'QUAN_TRI' | 'QUAN_Y_TD'; // NGUOI_DUNG.VaiTro

export type TrangThaiNguoiDung = 'HOAT_DONG' | 'KHOA'; // NGUOI_DUNG.TrangThai
export type CapDonVi = 'TIEU_DOAN' | 'DAI_DOI' | 'LOP'; // DON_VI.CapDV
export type GioiTinh = 'NAM' | 'NU'; // HOC_VIEN.GioiTinh
export type LoaiDot = 'DAU_VAO' | 'DINH_KY'; // DOT_KHAM.LoaiDot
export type TrangThaiDot = 'NHAP' | 'DA_GUI' | 'DANG_KHAM' | 'DA_DONG'; // DOT_KHAM.TrangThai
export type TrangThaiXacNhanLich = 'CHO_XAC_NHAN' | 'DA_XAC_NHAN'; // LICH_DOT_KHAM.TrangThaiXacNhan
export type MucDo = 'THUONG' | 'KHAN'; // YEU_CAU_KHAM.MucDo
export type TrangThaiYeuCau =
  'DA_GUI' | 'DA_TIEP_NHAN' | 'TRA_LAI' | 'DANG_KHAM' | 'DA_CO_KET_QUA' | 'DA_HUY'; // YEU_CAU_KHAM.TrangThai
export type TrangThaiPhieu = 'DANG_KHAM' | 'CHO_DUYET' | 'DA_DUYET' | 'TRA_LAI'; // PHIEU_KHAM.TrangThai
export type LoaiKham = 'NGOAI_TRU' | 'NOI_TRU'; // LUOT_KHAM.LoaiKham
export type LoaiChuyenKhoa = 'LAM_SANG' | 'CAN_LAM_SANG'; // DANH_MUC_CHUYEN_KHOA.LoaiCK
export type LoaiSucKhoe = 1 | 2 | 3 | 4 | 5 | 6; // PHIEU_KHAM.LoaiSucKhoe (CK 1–6)

// Dòng trong view v_TD_HocVien (quân y tiểu đoàn chỉ thấy các cột này)
export interface VTdHocVien {
  ID_HV: number;
  HoTen: string;
  ID_DV: number;
  ID_TD: number;
}

// Dòng trong view v_TD_YeuCau
export interface VTdYeuCau {
  ID_YC: number;
  ID_TD: number;
  ID_HV: number;
  HoTen: string;
  NgayTao: string; // DATETIME2, ISO 8601
  MucDo: MucDo;
  TrangThai: TrangThaiYeuCau;
  LyDoTraLai: string | null;
  LyDoHuy: string | null;
}

// Dòng trong view v_TD_LichDotKham
export interface VTdLichDotKham {
  ID_LICH: number;
  ID_TD: number;
  ID_DK: number;
  TenDot: string;
  LoaiDot: LoaiDot;
  NgayGioKham: string;
  TrangThaiXacNhan: TrangThaiXacNhanLich;
  ThoiHanXacNhan: string | null; // DATE
}

// Dòng trong view v_TD_KetQuaTomTat
export interface VTdKetQuaTomTat {
  ID_YC: number;
  ID_TD: number;
  HoTen: string;
  KetLuanChung: string;
  LoiDan: string | null;
  CanTheoDoi: boolean;
  CanChuyenTuyen: boolean;
  NgayTra: string;
}

export interface DonVi {
  ID_DV: number;
  TenDV: string;
  CapDV: CapDonVi;
  ID_DV_Cha: number | null;
}

// HOC_VIEN cho cán bộ bệnh xá; quân y tiểu đoàn chỉ nhận các cột của VTdHocVien
export interface HocVienRow extends VTdHocVien {
  NgaySinh?: string;
  GioiTinh?: GioiTinh;
  CapBac?: string | null;
  SoBHYT?: string | null;
  SDT?: string | null;
  DiUng?: string | null;
  /** Chỉ có ở chi tiết hồ sơ: 4 số cuối. */
  SoCCCDChe?: string;
}

export interface LichSuYeuCau {
  TrangThaiCu: TrangThaiYeuCau | null;
  TrangThaiMoi: TrangThaiYeuCau;
  ThoiDiem: string;
  ID_ND: number;
}

// GET /yeu-cau/:id. Các trường triệu chứng, sinh hiệu chỉ trả cho bác sĩ.
export interface YeuCauChiTiet extends VTdYeuCau {
  lichSu: LichSuYeuCau[];
  TrieuChung?: string;
  NgayBatDauTrieuChung?: string | null;
  NhietDo?: number | null;
  Mach?: number | null;
  HuyetAp?: string | null;
  TienSuBoSung?: string | null;
}

// Dòng trong view v_BaoCao_LoaiSucKhoe
export interface BaoCaoLoaiSucKhoe {
  ID_DK: number;
  TenDot: string;
  ID_TD: number;
  TenTieuDoan: string;
  LoaiSucKhoe: LoaiSucKhoe;
  SoHocVien: number;
}

// Dòng trong view v_BaoCao_NhomBenh
export interface BaoCaoNhomBenh {
  Nam: number;
  Thang: number;
  NhomBenh: string | null;
  LoaiKham: LoaiKham;
  SoLuotKham: number;
}

// Các bảng/cột dùng trực tiếp ở màn hình quản trị và văn thư
export interface DotKham {
  ID_DK: number;
  TenDot: string;
  LoaiDot: LoaiDot;
  NgayBatDau: string; // DATE
  NgayKetThuc: string; // DATE
  ThoiHanXacNhan: string | null; // DATE
  TrangThai: TrangThaiDot;
  SoLich: number;
  SoXacNhan: number;
}

// GET /dot-kham/:id/lich
export interface LichCuaDot {
  ID_LICH: number;
  ID_TD: number;
  TenTieuDoan: string;
  NgayGioKham: string;
  TrangThaiXacNhan: 'CHO_XAC_NHAN' | 'DA_XAC_NHAN';
  TenNguoiXacNhan: string | null;
}

// GET /bao-cao/tong-hop
export interface BaoCaoTongHop {
  dot: { TenDot: string; NgayBatDau: string; NgayKetThuc: string };
  donVi: (Record<`Loai${1 | 2 | 3 | 4 | 5 | 6}`, number> & {
    TenTieuDoan: string;
    TenDaiDoi: string | null;
    TenDonVi: string;
    TongQS: number;
    DaKham: number;
  })[];
  luotKham: number;
  benhAn: number;
  giayChuyen: number;
  ketQuaTuyenTren: number;
  nhomBenh: { NhomBenh: string; So: number }[];
  duyet: { HoTen: string; ThoiDiem: string } | null;
}

export interface PhieuKham {
  ID_PK: number;
  ID_HV: number;
  ID_DK: number;
  NgayKham: string; // DATE
  LoaiSucKhoe: LoaiSucKhoe | null;
  TrangThai: TrangThaiPhieu;
}

// GET /phieu-kham
export interface PhieuKhamRow extends PhieuKham {
  HoTen: string;
  TenDot: string;
}

export interface ChiTieuPhieu {
  MaCT: string;
  TenCT: string;
  DonViTinh: string | null;
  GiaTri: string | null;
}

export interface ChuyenKhoaPhieu {
  MaCK: string;
  TenCK: string;
  LoaiCK: LoaiChuyenKhoa;
  DiemSo: number | null;
  LyDo: string | null;
}

// GET /phieu-kham/:id
export interface PhieuKhamChiTiet extends PhieuKhamRow {
  SoCCCDChe: string;
  DiUng: string | null;
  ChieuCao: number | null;
  CanNang: number | null;
  KetLuan: string | null;
  NgayDuyet: string | null;
  TenBacSi: string | null;
  TenNguoiDuyet: string | null;
  NgaySinh: string;
  GioiTinh: GioiTinh;
  CapBac: string | null;
  TenDonVi: string;
  LyDoTraLai: string | null;
  chiTieu: ChiTieuPhieu[];
  chuyenKhoa: ChuyenKhoaPhieu[];
}

// GET /luot-kham
export interface LuotKham {
  TenDonVi?: string;
  NhietDo?: number | null;
  Mach?: number | null;
  HuyetAp?: string | null;
  SoGiayChuyen?: number;
  ID_LK: number;
  ID_HV: number;
  HoTen: string;
  DiUng: string | null;
  ID_YC: number | null;
  ThoiDiem: string;
  LoaiKham: LoaiKham;
  TrieuChung: string | null;
  NhomBenh: string | null;
  ChanDoan: string | null;
  TenBacSi: string | null;
  SoDonThuoc: number;
}

// GET /don-thuoc
export interface DonThuoc {
  ID_DT: number;
  ID_LK: number | null;
  ID_BA: number | null;
  HoTen: string;
  CapBac: string | null;
  DiUng: string | null;
  TenDonVi: string;
  ChanDoan: string | null;
  NgayKe: string;
  GhiChu: string | null;
  TenBacSi: string | null;
  thuoc: {
    STT: number;
    TenThuoc: string;
    HamLuong: string | null;
    LieuDung: string | null;
    DuongDung: string | null;
    SoNgayDung: number;
  }[];
}

export interface NguoiDung {
  ID_ND: number;
  TenDangNhap: string;
  HoTen: string;
  VaiTro: Role;
  ID_TD: number | null;
  TrangThai: TrangThaiNguoiDung;
  SoLanDangNhapSai: number;
}

export interface NhatKy {
  ID_NK: string; // BIGINT: driver trả về dạng chuỗi
  ThoiDiem: string; // DATETIME2
  ID_ND: number | null;
  TenDangNhap: string | null;
  HanhDong: string;
  BangDuLieu: string | null;
  KhoaDuLieu: string | null;
  LyDo: string | null;
}

export type TrangThaiBenhAn = 'DANG_DIEU_TRI' | 'DA_RA_VIEN' | 'DA_CHUYEN_TUYEN'; // BENH_AN.TrangThai
export type TrangThaiGiay = 'CHO_DUYET' | 'DA_DUYET' | 'DA_CHUYEN' | 'HOAN_THANH' | 'HUY'; // GIAY_CHUYEN_TUYEN.TrangThai

// GET /benh-an
export interface BenhAn {
  ID_BA: number;
  ID_HV: number;
  HoTen: string;
  DiUng: string | null;
  TenTieuDoan: string;
  NgayVaoVien: string;
  LyDoVaoVien: string | null;
  NhomBenhChinh: string | null;
  ChanDoanVaoVien: string | null;
  ChanDoanRaVien: string | null;
  TinhTrangRaVien: string | null;
  NgayRaVien: string | null;
  TrangThai: TrangThaiBenhAn;
  TenBacSi: string | null;
}

export interface DienBien {
  ID_DB: number;
  ThoiDiem: string;
  Mach: number | null;
  NhietDo: number | null;
  HuyetAp: string | null;
  YLenh: string | null;
  NhanXet: string | null;
  TenBacSi: string | null;
}

// GET /benh-an/:id
export interface BenhAnChiTiet extends BenhAn {
  dienBien: DienBien[];
}

// GET /chuyen-tuyen
export interface GiayChuyen {
  ID_GCT: number;
  ChanDoan?: string | null;
  SoGiay: string;
  ID_HV: number;
  HoTen: string;
  CapBac: string | null;
  NgaySinh: string;
  SoBHYT: string | null;
  SoCCCDChe: string;
  TenDonVi: string;
  ID_LK: number | null;
  ID_BA: number | null;
  NgayViet: string;
  NoiChuyenDen: string;
  LyDoChuyen: string;
  TinhTrangHienTai: string | null;
  PhuongTien: string | null;
  TrangThai: TrangThaiGiay;
  TenBacSiDeNghi: string | null;
  TenNguoiDuyet: string | null;
  TenNguoiLap: string | null;
  KetQuaChanDoan: string | null;
  KetQuaLoiDan: string | null;
}

// GET /chuyen-tuyen/nguon
export interface NguonChuyen {
  luotKham: { ID_LK: number; ThoiDiem: string }[];
  benhAn: { ID_BA: number; NgayVaoVien: string; TrangThai: TrangThaiBenhAn }[];
}

// GET /bao-cao/ca-dieu-tri
export interface CaDieuTri {
  ID_BA: number;
  HoTen: string;
  TenTieuDoan: string;
  NhomBenhChinh: string | null;
  NgayVaoVien: string;
  SoNgay: number;
}

// GET /canh-bao
export interface CanhBao {
  quaHan: {
    ID_YC: number;
    HoTen: string;
    TenTieuDoan: string;
    MucDo: MucDo;
    NgayTao: string;
    SoGio: number;
  }[];
  chiSo: {
    ID_HV: number;
    HoTen: string;
    TenTieuDoan: string;
    ID_PK: number;
    BMI: number | null;
    HuyetAp: string | null;
  }[];
  cumBenh: { TenTieuDoan: string; NhomBenh: string; SoCa: number }[];
  tienDo: {
    ID_DK: number;
    TenDot: string;
    ID_TD: number;
    TenTieuDoan: string;
    DuKien: number;
    DaKham: number;
    KeHoach: number;
    ThucTe: number;
    Cham: boolean;
  }[];
}

// GET /hoc-vien/:id/tien-su
export interface TienSuBenh {
  luotKham: {
    ID_LK: number;
    ThoiDiem: string;
    ChanDoan: string | null;
    Thuoc: string | null;
  }[];
  benhAn: {
    ID_BA: number;
    NgayVaoVien: string;
    ChanDoanVaoVien: string | null;
    ChanDoanRaVien: string | null;
    TrangThai: TrangThaiBenhAn;
  }[];
  phieu: { NgayKham: string; LoaiSucKhoe: number; KetLuan: string | null } | null;
  phieuCu: { ID_PK: number; NgayKham: string; LoaiSucKhoe: number; KetLuan: string | null }[];
  giayChuyen: {
    SoGiay: string;
    NgayViet: string;
    NoiChuyenDen: string;
    LyDoChuyen: string;
    TrangThai: TrangThaiGiay;
  }[];
}

// GET /yeu-cau/theo-doi
export interface HocVienTheoDoi {
  Loai: 'THEO_DOI' | 'TUYEN_TREN';
  HoTen: string;
  NoiDung: string;
  LoiDan: string | null;
  Ngay: string;
}
