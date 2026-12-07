/* ============================================================================
   QL_SucKhoe_HocVien - CSDL quản lý sức khỏe học viên, bệnh xá Khu A

   Yêu cầu: SQL Server 2016 SP1 trở lên (CREATE OR ALTER, THROW, SESSION_CONTEXT, RLS).
   Cách chạy: chạy trên một database trống để seed đúng ID.
   Dữ liệu mẫu là dữ liệu giả lập, không dùng dữ liệu thật.
   Mật khẩu: cột MatKhauHash chỉ lưu chuỗi băm do ứng dụng tạo (bcrypt hoặc Argon2).
   ============================================================================ */

USE master;
GO
IF DB_ID(N'QL_SucKhoe_HocVien') IS NULL
    CREATE DATABASE QL_SucKhoe_HocVien;
GO
USE QL_SucKhoe_HocVien;
GO
SET NOCOUNT ON;
GO

/* ============================================================================
   PHẦN 1. ĐƠN VỊ VÀ NGƯỜI DÙNG
   ============================================================================ */

-- Đơn vị theo cấp: tiểu đoàn > đại đội > lớp (thay cho bảng ĐƠN VỊ gộp cũ)
CREATE TABLE DON_VI (
    ID_DV     INT IDENTITY(1,1) CONSTRAINT PK_DON_VI PRIMARY KEY,
    TenDV     NVARCHAR(100) NOT NULL,
    CapDV     VARCHAR(10)   NOT NULL CONSTRAINT CK_DON_VI_Cap
                  CHECK (CapDV IN ('TIEU_DOAN', 'DAI_DOI', 'LOP')),
    ID_DV_Cha INT NULL CONSTRAINT FK_DON_VI_Cha REFERENCES DON_VI (ID_DV),
    CONSTRAINT CK_DON_VI_Cha CHECK (
        (CapDV = 'TIEU_DOAN' AND ID_DV_Cha IS NULL)
        OR (CapDV <> 'TIEU_DOAN' AND ID_DV_Cha IS NOT NULL))
);
GO

-- Người dùng hệ thống, gồm cả cán bộ bệnh xá và quân y tiểu đoàn.
CREATE TABLE NGUOI_DUNG (
    ID_ND            INT IDENTITY(1,1) CONSTRAINT PK_NGUOI_DUNG PRIMARY KEY,
    TenDangNhap      VARCHAR(50)   NOT NULL CONSTRAINT UQ_NGUOI_DUNG_TK UNIQUE,
    MatKhauHash      VARCHAR(255)  NOT NULL,
    HoTen            NVARCHAR(100) NOT NULL,
    ChucDanh         NVARCHAR(100) NULL,
    VaiTro           VARCHAR(20)   NOT NULL CONSTRAINT CK_NGUOI_DUNG_VaiTro
                         CHECK (VaiTro IN ('VAN_THU', 'BAC_SI', 'CHU_NHIEM', 'QUAN_TRI', 'QUAN_Y_TD')),
    ID_TD            INT NULL CONSTRAINT FK_NGUOI_DUNG_TD REFERENCES DON_VI (ID_DV),
    TrangThai        VARCHAR(10)   NOT NULL CONSTRAINT DF_NGUOI_DUNG_TT DEFAULT 'HOAT_DONG'
                         CONSTRAINT CK_NGUOI_DUNG_TT CHECK (TrangThai IN ('HOAT_DONG', 'KHOA')),
    SoLanDangNhapSai TINYINT NOT NULL CONSTRAINT DF_NGUOI_DUNG_Sai DEFAULT 0,
    NgayTao          DATETIME2 NOT NULL CONSTRAINT DF_NGUOI_DUNG_Ngay DEFAULT SYSDATETIME(),
    CONSTRAINT CK_NGUOI_DUNG_QYTD CHECK (
        (VaiTro = 'QUAN_Y_TD' AND ID_TD IS NOT NULL)
        OR (VaiTro <> 'QUAN_Y_TD' AND ID_TD IS NULL))
);
GO

/* ============================================================================
   PHẦN 2. HỒ SƠ HỌC VIÊN
   ============================================================================ */

CREATE TABLE HOC_VIEN (
    ID_HV        INT IDENTITY(1,1) CONSTRAINT PK_HOC_VIEN PRIMARY KEY,
    HoTen        NVARCHAR(100) NOT NULL,
    NgaySinh     DATE          NOT NULL,
    GioiTinh     VARCHAR(3)    NOT NULL CONSTRAINT CK_HOC_VIEN_GT CHECK (GioiTinh IN ('NAM', 'NU')),
    DanToc       NVARCHAR(30)  NULL,
    CapBac       NVARCHAR(30)  NULL,
    ID_DV        INT NOT NULL CONSTRAINT FK_HOC_VIEN_DV REFERENCES DON_VI (ID_DV),   -- lớp / đại đội
    ID_TD        INT NOT NULL CONSTRAINT FK_HOC_VIEN_TD REFERENCES DON_VI (ID_DV),   -- tiểu đoàn (phục vụ phân quyền)
    SoCCCD       CHAR(12)      NOT NULL CONSTRAINT UQ_HOC_VIEN_CCCD UNIQUE,
    SoBHYT       VARCHAR(15)   NULL,
    SDT          VARCHAR(15)   NULL,
    DiUng		 NVARCHAR(200) CONSTRAINT DF_DI_UNG DEFAULT N'Không',
    NgayTao      DATETIME2 NOT NULL CONSTRAINT DF_HOC_VIEN_Ngay DEFAULT SYSDATETIME()
);
GO


/* ============================================================================
   PHẦN 3. ĐỢT KHÁM VÀ LỊCH KHÁM THEO TIỂU ĐOÀN
   Bệnh xá lập đợt và gửi lịch; quân y tiểu đoàn chỉ xác nhận lịch.
   ============================================================================ */

CREATE TABLE DOT_KHAM (
    ID_DK            INT IDENTITY(1,1) CONSTRAINT PK_DOT_KHAM PRIMARY KEY,
    TenDot           NVARCHAR(150) NOT NULL,
    LoaiDot          VARCHAR(10)   NOT NULL CONSTRAINT CK_DOT_KHAM_Loai CHECK (LoaiDot IN ('DAU_VAO', 'DINH_KY')),
    NgayBatDau       DATE          NOT NULL,
    NgayKetThuc      DATE          NOT NULL,
    ThoiHanXacNhan   DATE          NULL,
    TrangThai        VARCHAR(15)   NOT NULL CONSTRAINT DF_DOT_KHAM_TT DEFAULT 'NHAP'
                         CONSTRAINT CK_DOT_KHAM_TT CHECK (TrangThai IN ('NHAP', 'DA_GUI', 'DANG_KHAM', 'DA_DONG')),
    ID_NguoiTao      INT NOT NULL CONSTRAINT FK_DOT_KHAM_NguoiTao REFERENCES dbo.NGUOI_DUNG (ID_ND),
    CONSTRAINT CK_DOT_KHAM_Ngay CHECK (NgayKetThuc >= NgayBatDau)
);
GO

CREATE TABLE LICH_DOT_KHAM (
    ID_LICH            INT IDENTITY(1,1) CONSTRAINT PK_LICH_DOT_KHAM PRIMARY KEY,
    ID_DK              INT NOT NULL CONSTRAINT FK_LICH_DK REFERENCES DOT_KHAM (ID_DK),
    ID_TD              INT NOT NULL CONSTRAINT FK_LICH_TD REFERENCES DON_VI (ID_DV),
    NgayGioKham        DATETIME2 NOT NULL,
    TrangThaiXacNhan   VARCHAR(15) NOT NULL CONSTRAINT DF_LICH_TT DEFAULT 'CHO_XAC_NHAN'
                           CONSTRAINT CK_LICH_TT CHECK (TrangThaiXacNhan IN ('CHO_XAC_NHAN', 'DA_XAC_NHAN')),
    NgayGui            DATETIME2 NULL,
    NgayXacNhan        DATETIME2 NULL,
    ID_NguoiXacNhan    INT NULL CONSTRAINT FK_LICH_NguoiXN REFERENCES NGUOI_DUNG (ID_ND),
    CONSTRAINT UQ_LICH_DOT_TD UNIQUE (ID_DK, ID_TD),
    CONSTRAINT CK_LICH_XN CHECK (TrangThaiXacNhan = 'CHO_XAC_NHAN'
        OR (NgayXacNhan IS NOT NULL AND ID_NguoiXacNhan IS NOT NULL))
);
GO

/* ============================================================================
   PHẦN 4. KHÁM ĐỊNH KỲ / ĐẦU VÀO: PHIẾU KHÁM VÀ CHỈ TIÊU KHÁM
   ============================================================================ */

CREATE TABLE DANH_MUC_CHUYEN_KHOA (
    MaCK    VARCHAR(10)  CONSTRAINT PK_DANH_MUC_CK PRIMARY KEY,
    TenCK   NVARCHAR(100) NOT NULL,
    LoaiCK	VARCHAR(20) CONSTRAINT CK_DANH_MUC_CK_Loai CHECK (LoaiCK IN ('LAM_SANG', 'CAN_LAM_SANG'))
);
GO

CREATE TABLE DANH_MUC_CHI_TIEU (
    MaCT    VARCHAR(20)  CONSTRAINT PK_DANH_MUC_CT PRIMARY KEY,
    TenCT   NVARCHAR(150) NOT NULL,
    DonViTinh   NVARCHAR(30)  NULL
);
GO

CREATE TABLE PHIEU_KHAM (
    ID_PK          INT IDENTITY(1,1) CONSTRAINT PK_PHIEU_KHAM PRIMARY KEY,
    ID_HV          INT NOT NULL CONSTRAINT FK_PHIEU_HV REFERENCES HOC_VIEN (ID_HV),
    ID_DK          INT NOT NULL CONSTRAINT FK_PHIEU_DK REFERENCES DOT_KHAM (ID_DK),
    NgayKham       DATE NOT NULL,
    ChieuCao       DECIMAL(5,1) NULL,
    CanNang        DECIMAL(5,1) NULL,
    LoaiSucKhoe    TINYINT NULL CONSTRAINT CK_PHIEU_Loai CHECK (LoaiSucKhoe BETWEEN 1 AND 6),   -- kết luận chính thức
    KetLuan        NVARCHAR(500) NULL,
    ID_BS_KetLuan  INT NULL CONSTRAINT FK_PHIEU_BS REFERENCES NGUOI_DUNG (ID_ND),
    ID_CN_Duyet    INT NULL CONSTRAINT FK_PHIEU_CN REFERENCES NGUOI_DUNG (ID_ND),
    NgayDuyet      DATETIME2 NULL,
    TrangThai      VARCHAR(15) NOT NULL CONSTRAINT DF_PHIEU_TT DEFAULT 'DANG_KHAM'
                       CONSTRAINT CK_PHIEU_TT CHECK (TrangThai IN ('DANG_KHAM', 'CHO_DUYET', 'DA_DUYET', 'TRA_LAI')),
    CONSTRAINT UQ_PHIEU_HV_DK UNIQUE (ID_HV, ID_DK),
    CONSTRAINT CK_PHIEU_DaDuyet CHECK (TrangThai <> 'DA_DUYET'
        OR (LoaiSucKhoe IS NOT NULL AND ID_CN_Duyet IS NOT NULL AND NgayDuyet IS NOT NULL))
);
GO

-- Kết quả theo từng chuyên khoa: có điểm và lý do
CREATE TABLE KET_QUA_CHUYEN_KHOA (
    ID_PK    INT NOT NULL CONSTRAINT FK_KQCK_PK REFERENCES PHIEU_KHAM (ID_PK),
    MaCK     VARCHAR(10) NOT NULL CONSTRAINT FK_KQCK_CK REFERENCES DANH_MUC_CHUYEN_KHOA (MaCK),
    DiemSo   TINYINT NULL CONSTRAINT CK_KETQUA_Diem CHECK (DiemSo BETWEEN 1 AND 6),        -- điểm theo thang trong Phụ lục I
    LyDo     NVARCHAR(500) NULL,
    ID_BS    INT NOT NULL CONSTRAINT FK_KQCK_BS REFERENCES NGUOI_DUNG (ID_ND),
    CONSTRAINT PK_KET_QUA_CK PRIMARY KEY (ID_PK, MaCK)
);
GO

-- Chỉ tiêu đo lường và cận lâm sàng (thị lực 4 giá trị, thính lực, XQ, siêu âm...)
CREATE TABLE CHI_TIEU_KHAM (
    ID_PK   INT NOT NULL CONSTRAINT FK_CTK_PK REFERENCES PHIEU_KHAM (ID_PK),
    MaCT	VARCHAR(20) NOT NULL CONSTRAINT FK_DM_CT REFERENCES DANH_MUC_CHI_TIEU (MaCT),
    GiaTri  NVARCHAR(200) NULL,
    CONSTRAINT PK_CHI_TIEU_KHAM PRIMARY KEY (ID_PK, MaCT)
);
GO

/* ============================================================================
   PHẦN 5. YÊU CẦU KHÁM BỆNH DO QUÂN Y TIỂU ĐOÀN LẬP
   ============================================================================ */

CREATE TABLE YEU_CAU_KHAM (
    ID_YC                   INT IDENTITY(1,1) CONSTRAINT PK_YEU_CAU_KHAM PRIMARY KEY,
    ID_HV                   INT NOT NULL CONSTRAINT FK_YC_HV REFERENCES HOC_VIEN (ID_HV),
    ID_TD                   INT NOT NULL CONSTRAINT FK_YC_TD REFERENCES DON_VI (ID_DV),
    ID_NguoiLap             INT NOT NULL CONSTRAINT FK_YC_NguoiLap REFERENCES NGUOI_DUNG (ID_ND),
    NgayTao                 DATETIME2 NOT NULL CONSTRAINT DF_YC_Ngay DEFAULT SYSDATETIME(),
    NgayBatDauTrieuChung    DATE NULL,
    TrieuChung              NVARCHAR(500) NOT NULL,
    NhietDo                 DECIMAL(4,1) NULL,
    Mach                    TINYINT NULL,
    HuyetAp                 VARCHAR(10) NULL,
    TienSuBoSung            NVARCHAR(500) NULL,
    MucDo                   VARCHAR(10) NOT NULL CONSTRAINT DF_YC_MucDo DEFAULT 'THUONG'
                                CONSTRAINT CK_YC_MucDo CHECK (MucDo IN ('THUONG', 'KHAN')),
    TrangThai               VARCHAR(15) NOT NULL CONSTRAINT DF_YC_TT DEFAULT 'DA_GUI'
                                CONSTRAINT CK_YC_TT CHECK (TrangThai IN
                                    ('DA_GUI', 'DA_TIEP_NHAN', 'TRA_LAI', 'DANG_KHAM', 'DA_CO_KET_QUA', 'DA_HUY')),
    LyDoTraLai              NVARCHAR(500) NULL,
    LyDoHuy                 NVARCHAR(500) NULL,
    ID_NguoiTiepNhan        INT NULL CONSTRAINT FK_YC_NguoiTN REFERENCES NGUOI_DUNG (ID_ND),
    CONSTRAINT CK_YC_LyDoTraLai CHECK (TrangThai <> 'TRA_LAI' OR LyDoTraLai IS NOT NULL),
    CONSTRAINT CK_YC_LyDoHuy    CHECK (TrangThai <> 'DA_HUY' OR LyDoHuy IS NOT NULL),
    CONSTRAINT CK_YC_TiepNhan   CHECK (TrangThai IN ('DA_GUI', 'DA_HUY') OR ID_NguoiTiepNhan IS NOT NULL)
);
GO

-- Các chuyển trạng thái hợp lệ (ứng dụng và thủ tục đều kiểm tra qua bảng này)
CREATE TABLE CHUYEN_TRANG_THAI_YC (
    TuTrangThai   VARCHAR(15) NOT NULL,
    DenTrangThai  VARCHAR(15) NOT NULL,
    CONSTRAINT PK_CHUYEN_TT PRIMARY KEY (TuTrangThai, DenTrangThai)
);
GO

-- Lịch sử trạng thái để tiểu đoàn theo dõi và để kiểm tra sau này
CREATE TABLE LICH_SU_YEU_CAU (
    ID_LS         BIGINT IDENTITY(1,1) CONSTRAINT PK_LICH_SU_YC PRIMARY KEY,
    ID_YC         INT NOT NULL CONSTRAINT FK_LSYC_YC REFERENCES YEU_CAU_KHAM (ID_YC),
    TrangThaiCu   VARCHAR(15) NULL,
    TrangThaiMoi  VARCHAR(15) NOT NULL,
    ThoiDiem      DATETIME2 NOT NULL CONSTRAINT DF_LSYC_Ngay DEFAULT SYSDATETIME(),
    ID_ND         INT NOT NULL CONSTRAINT FK_LSYC_ND REFERENCES NGUOI_DUNG (ID_ND)
);
GO

/* ============================================================================
   PHẦN 6. KHÁM BỆNH, BỆNH ÁN, ĐƠN THUỐC
   ============================================================================ */

-- Lượt khám (ngoại trú hoặc phát sinh khi nội trú). Có thể gắn với yêu cầu của tiểu đoàn.
CREATE TABLE LUOT_KHAM (
    ID_LK         INT IDENTITY(1,1) CONSTRAINT PK_LUOT_KHAM PRIMARY KEY,
    ID_HV         INT NOT NULL CONSTRAINT FK_LK_HV REFERENCES HOC_VIEN (ID_HV),
    ID_YC         INT NULL CONSTRAINT FK_LK_YC REFERENCES YEU_CAU_KHAM (ID_YC),
    ID_BS         INT NOT NULL CONSTRAINT FK_LK_BS REFERENCES NGUOI_DUNG (ID_ND),
    ThoiDiem      DATETIME2 NOT NULL CONSTRAINT DF_LK_Ngay DEFAULT SYSDATETIME(),
    LoaiKham      VARCHAR(10) NOT NULL CONSTRAINT CK_LK_Loai CHECK (LoaiKham IN ('NGOAI_TRU', 'NOI_TRU')),
    TrieuChung    NVARCHAR(500) NULL,
    NhomBenh  	  NVARCHAR(150) NULL,
    ChanDoan      NVARCHAR(500) NULL
);
GO
CREATE UNIQUE INDEX UX_LUOT_KHAM_YC ON dbo.LUOT_KHAM (ID_YC) WHERE ID_YC IS NOT NULL;
GO

-- Tóm tắt trả cho tiểu đoàn: tách riêng để phạm vi chia sẻ được kiểm soát
CREATE TABLE KET_QUA_TOM_TAT (
    ID_YC                  INT CONSTRAINT PK_KET_QUA_TT PRIMARY KEY
                               CONSTRAINT FK_KQTT_YC REFERENCES dbo.YEU_CAU_KHAM (ID_YC),
    KetLuanChung           NVARCHAR(500) NOT NULL,
    LoiDan                 NVARCHAR(500) NULL,
    CanTheoDoi             BIT NOT NULL CONSTRAINT DF_KQTT_TD DEFAULT 0,
    CanChuyenTuyen         BIT NOT NULL CONSTRAINT DF_KQTT_CT DEFAULT 0,
    ID_LK                  INT NULL CONSTRAINT FK_KQTT_LK REFERENCES LUOT_KHAM (ID_LK),
    ID_NguoiTra            INT NOT NULL CONSTRAINT FK_KQTT_ND REFERENCES NGUOI_DUNG (ID_ND),
    NgayTra                DATETIME2 NOT NULL CONSTRAINT DF_KQTT_Ngay DEFAULT SYSDATETIME()
);
GO

-- Bệnh án nội trú. Mỗi học viên chỉ có một bệnh án đang điều trị (xem chỉ mục bên dưới).
CREATE TABLE BENH_AN (
    ID_BA              INT IDENTITY(1,1) CONSTRAINT PK_BENH_AN PRIMARY KEY,
    ID_HV              INT NOT NULL CONSTRAINT FK_BA_HV REFERENCES HOC_VIEN (ID_HV),
    ID_LK_MoDau        INT NULL CONSTRAINT FK_BA_LK REFERENCES LUOT_KHAM (ID_LK),
    NgayVaoVien        DATETIME2 NOT NULL,
    LyDoVaoVien        NVARCHAR(500) NULL,
    NhomBenhChinh      NVARCHAR(150) NULL,
    ChanDoanVaoVien    NVARCHAR(500) NULL,
    ChanDoanRaVien     NVARCHAR(500) NULL,
    TinhTrangRaVien    NVARCHAR(200) NULL,
    NgayRaVien         DATETIME2 NULL,
    TrangThai          VARCHAR(20) NOT NULL CONSTRAINT DF_BA_TT DEFAULT 'DANG_DIEU_TRI'
                           CONSTRAINT CK_BA_TT CHECK (TrangThai IN ('DANG_DIEU_TRI', 'DA_RA_VIEN', 'DA_CHUYEN_TUYEN')),
    ID_BS_Mo           INT NOT NULL CONSTRAINT FK_BA_BS REFERENCES NGUOI_DUNG (ID_ND),
    CONSTRAINT CK_BA_RaVien CHECK (TrangThai = 'DANG_DIEU_TRI' OR NgayRaVien IS NOT NULL)
);
GO
CREATE UNIQUE INDEX UX_BA_DANG_DIEU_TRI ON BENH_AN (ID_HV) WHERE TrangThai = 'DANG_DIEU_TRI';
GO

-- Diễn biến hằng ngày: khóa đại diện (ID_DB) nên một bệnh án có nhiều ngày theo dõi
CREATE TABLE DIEN_BIEN_DIEU_TRI (
    ID_DB      INT IDENTITY(1,1) CONSTRAINT PK_DIEN_BIEN PRIMARY KEY,
    ID_BA      INT NOT NULL CONSTRAINT FK_DB_BA REFERENCES BENH_AN (ID_BA),
    ThoiDiem   DATETIME2 NOT NULL,
    Mach       TINYINT NULL,
    NhietDo    DECIMAL(4,1) NULL,
    HuyetAp    VARCHAR(10) NULL,
    YLenh      NVARCHAR(500) NULL,
    NhanXet    NVARCHAR(500) NULL,
    ID_BS      INT NOT NULL CONSTRAINT FK_DB_BS REFERENCES NGUOI_DUNG (ID_ND)
);
GO
CREATE INDEX IX_DIEN_BIEN_BA ON dbo.DIEN_BIEN_DIEU_TRI (ID_BA, ThoiDiem);
GO

-- Đơn thuốc: không có kho nên không có danh mục thuốc, tên thuốc ghi dạng văn bản
CREATE TABLE DON_THUOC (
    ID_DT           INT IDENTITY(1,1) CONSTRAINT PK_DON_THUOC PRIMARY KEY,
    ID_HV           INT NOT NULL CONSTRAINT FK_DT_HV REFERENCES HOC_VIEN (ID_HV),
    ID_LK           INT NULL CONSTRAINT FK_DT_LK REFERENCES LUOT_KHAM (ID_LK),
    ID_BA           INT NULL CONSTRAINT FK_DT_BA REFERENCES BENH_AN (ID_BA),
    ID_BS           INT NOT NULL CONSTRAINT FK_DT_BS REFERENCES NGUOI_DUNG (ID_ND),
    NgayKe          DATETIME2 NOT NULL CONSTRAINT DF_DT_Ngay DEFAULT SYSDATETIME(),
    GhiChu          NVARCHAR(500) NULL,
    -- Đơn thuốc thuộc đúng một loại: ngoại trú (ID_LK) hoặc nội trú (ID_BA)
    CONSTRAINT CK_DT_NgoaiNoiTru CHECK (
        (ID_LK IS NOT NULL AND ID_BA IS NULL) OR (ID_LK IS NULL AND ID_BA IS NOT NULL))
);
GO

-- Khóa (ID_DT, STT): một đơn có nhiều dòng thuốc (sửa lỗi khóa cũ)
CREATE TABLE CHI_TIET_DON_THUOC (
    ID_DT       INT NOT NULL CONSTRAINT FK_CTDT_DT REFERENCES DON_THUOC (ID_DT),
    STT         TINYINT NOT NULL,
    TenThuoc    NVARCHAR(200) NOT NULL,
    HamLuong    NVARCHAR(50) NULL,
    LieuDung    NVARCHAR(100) NULL,
    DuongDung   NVARCHAR(50) NULL,
    SoNgayDung  TINYINT NOT NULL CONSTRAINT CK_CTDT_Ngay CHECK (SoNgayDung > 0),
    CONSTRAINT PK_CHI_TIET_DT PRIMARY KEY (ID_DT, STT)
);
GO

/* ============================================================================
   PHẦN 7. CHUYỂN TUYẾN, NHẬT KÝ
   ============================================================================ */

CREATE TABLE GIAY_CHUYEN_TUYEN (
    ID_GCT          INT IDENTITY(1,1) CONSTRAINT PK_GIAY_CHUYEN PRIMARY KEY,
    SoGiay          VARCHAR(30) NOT NULL CONSTRAINT UQ_GIAY_SoGiay UNIQUE,
    ID_HV           INT NOT NULL CONSTRAINT FK_GCT_HV REFERENCES HOC_VIEN (ID_HV),
    ID_LK           INT NULL CONSTRAINT FK_GCT_LK REFERENCES LUOT_KHAM (ID_LK),
    ID_BA           INT NULL CONSTRAINT FK_GCT_BA REFERENCES BENH_AN (ID_BA),
    NgayViet        DATE NOT NULL,
    NoiChuyenDen    NVARCHAR(100) NOT NULL,
    LyDoChuyen      NVARCHAR(500) NOT NULL,
    TinhTrangHienTai NVARCHAR(500) NULL,
    PhuongTien      NVARCHAR(100) NULL,
    ID_BS_DeNghi    INT NOT NULL CONSTRAINT FK_GCT_BS REFERENCES NGUOI_DUNG (ID_ND),
    ID_CN_Duyet     INT NULL CONSTRAINT FK_GCT_CN REFERENCES NGUOI_DUNG (ID_ND),
    ID_NguoiLap     INT NOT NULL CONSTRAINT FK_GCT_NguoiLap REFERENCES NGUOI_DUNG (ID_ND),
    TrangThai       VARCHAR(15) NOT NULL CONSTRAINT DF_GCT_TT DEFAULT 'CHO_DUYET'
                        CONSTRAINT CK_GCT_TT CHECK (TrangThai IN ('CHO_DUYET', 'DA_DUYET', 'DA_CHUYEN', 'HOAN_THANH', 'HUY')),
    CONSTRAINT CK_GCT_Nguon CHECK (ID_LK IS NOT NULL OR ID_BA IS NOT NULL),
    CONSTRAINT CK_GCT_DaDuyet CHECK (TrangThai IN ('CHO_DUYET', 'HUY') OR ID_CN_Duyet IS NOT NULL)
);
GO


-- Nhật ký: chỉ ghi thêm, không sửa, không xóa (có trigger chặn ở phần 4)
CREATE TABLE NHAT_KY (
    ID_NK        BIGINT IDENTITY(1,1) CONSTRAINT PK_NHAT_KY PRIMARY KEY,
    ThoiDiem     DATETIME2 NOT NULL CONSTRAINT DF_NK_Ngay DEFAULT SYSDATETIME(),
    ID_ND        INT NULL,
    TenDangNhap  VARCHAR(50) NULL,
    HanhDong     NVARCHAR(40) NOT NULL,
    BangDuLieu   NVARCHAR(50) NULL,
    KhoaDuLieu   NVARCHAR(50) NULL,
    LyDo         NVARCHAR(500) NULL,
    ChiTiet      NVARCHAR(1000) NULL
);
GO
CREATE INDEX IX_NHAT_KY_ND ON dbo.NHAT_KY (ID_ND, ThoiDiem);
GO

/* ============================================================================
   PHẦN 8. CHỈ MỤC
   ============================================================================ */
CREATE INDEX IX_YEU_CAU_TD_TT ON YEU_CAU_KHAM (ID_TD, TrangThai) INCLUDE (ID_HV, MucDo);
CREATE INDEX IX_YEU_CAU_HV    ON YEU_CAU_KHAM (ID_HV, NgayTao);
CREATE INDEX IX_LUOT_KHAM_HV  ON LUOT_KHAM (ID_HV, ThoiDiem);
CREATE INDEX IX_LUOT_KHAM_NB  ON LUOT_KHAM (NhomBenh, ThoiDiem);
CREATE INDEX IX_LICH_TD       ON LICH_DOT_KHAM (ID_TD);
GO

/* ============================================================================
   PHẦN 9. TRIGGER
   ============================================================================ */

-- Nhật ký chỉ ghi thêm: chặn sửa và xóa
CREATE OR ALTER TRIGGER trg_NhatKy_ChanSuaXoa ON NHAT_KY
AFTER UPDATE, DELETE
AS
BEGIN
    SET NOCOUNT ON;
    THROW 50090, N'Nhật ký hệ thống chỉ được ghi thêm, không được sửa hoặc xóa.', 1;
END;
GO

-- Phiếu đã duyệt bị khóa: chỉ sửa được khi có lý do, và mọi lần sửa đều ghi nhật ký
CREATE OR ALTER TRIGGER trg_PhieuKham_KhoaSauDuyet ON PHIEU_KHAM
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (SELECT 1 FROM deleted WHERE TrangThai = 'DA_DUYET')
    BEGIN
        IF SESSION_CONTEXT(N'LY_DO_SUA') IS NULL
            THROW 50040, N'Phiếu khám đã duyệt, không được sửa nếu không có lý do.', 1;

        INSERT INTO NHAT_KY (ID_ND, HanhDong, BangDuLieu, KhoaDuLieu, LyDo)
        SELECT CAST(SESSION_CONTEXT(N'ID_ND') AS INT), N'SUA_PHIEU_DA_DUYET',
               N'PHIEU_KHAM', CAST(i.ID_PK AS NVARCHAR(50)),
               CAST(SESSION_CONTEXT(N'LY_DO_SUA') AS NVARCHAR(500))
        FROM inserted AS i
        JOIN deleted AS d ON d.ID_PK = i.ID_PK
        WHERE d.TrangThai = 'DA_DUYET';
    END
END;
GO

/* ============================================================================
   PHẦN 10. VIEW
   Tiểu đoàn chỉ dùng các view này. Không có CCCD, không có chẩn đoán chi tiết.
   ============================================================================ */

CREATE OR ALTER VIEW v_TD_HocVien AS
    SELECT ID_HV, HoTen, ID_DV, ID_TD
    FROM HOC_VIEN;
GO

CREATE OR ALTER VIEW v_TD_LichDotKham AS
    SELECT l.ID_LICH, l.ID_TD, dk.ID_DK, dk.TenDot, dk.LoaiDot,
           l.NgayGioKham, l.TrangThaiXacNhan, dk.ThoiHanXacNhan
    FROM LICH_DOT_KHAM AS l
    JOIN DOT_KHAM AS dk ON dk.ID_DK = l.ID_DK
    WHERE dk.TrangThai <> 'NHAP';
GO

CREATE OR ALTER VIEW dbo.v_TD_YeuCau AS
    SELECT yc.ID_YC, yc.ID_TD, yc.ID_HV, hv.HoTen,
           yc.NgayTao, yc.MucDo, yc.TrangThai, yc.LyDoTraLai, yc.LyDoHuy
    FROM dbo.YEU_CAU_KHAM AS yc
    JOIN dbo.HOC_VIEN AS hv ON hv.ID_HV = yc.ID_HV;
GO

CREATE OR ALTER VIEW v_TD_KetQuaTomTat AS
    SELECT k.ID_YC, yc.ID_TD, hv.HoTen,
           k.KetLuanChung, k.LoiDan,
           k.CanTheoDoi, k.CanChuyenTuyen, k.NgayTra
    FROM KET_QUA_TOM_TAT AS k
    JOIN YEU_CAU_KHAM AS yc ON yc.ID_YC = k.ID_YC
    JOIN HOC_VIEN AS hv ON hv.ID_HV = yc.ID_HV;
GO

-- Báo cáo: số học viên theo loại sức khỏe, theo đợt và tiểu đoàn
CREATE OR ALTER VIEW v_BaoCao_LoaiSucKhoe AS
    SELECT pk.ID_DK, dk.TenDot, hv.ID_TD, td.TenDV AS TenTieuDoan,
           pk.LoaiSucKhoe, COUNT(*) AS SoHocVien
    FROM PHIEU_KHAM AS pk
    JOIN DOT_KHAM AS dk ON dk.ID_DK = pk.ID_DK
    JOIN HOC_VIEN AS hv ON hv.ID_HV = pk.ID_HV
    JOIN DON_VI AS td ON td.ID_DV = hv.ID_TD
    WHERE pk.TrangThai = 'DA_DUYET'
    GROUP BY pk.ID_DK, dk.TenDot, hv.ID_TD, td.TenDV, pk.LoaiSucKhoe;
GO

-- Báo cáo: lượt khám theo nhóm bệnh, theo tháng và loại khám
CREATE OR ALTER VIEW v_BaoCao_NhomBenh AS
    SELECT YEAR(lk.ThoiDiem) AS Nam, MONTH(lk.ThoiDiem) AS Thang,
           lk.NhomBenh, lk.LoaiKham, COUNT(*) AS SoLuotKham
    FROM dbo.LUOT_KHAM AS lk
    GROUP BY YEAR(lk.ThoiDiem), MONTH(lk.ThoiDiem), lk.NhomBenh, lk.LoaiKham;
GO

/* ============================================================================
   PHẦN 11. THỦ TỤC NGHIỆP VỤ
   Mọi thay đổi trạng thái đi qua thủ tục để kiểm tra vai trò, chuyển trạng thái
   hợp lệ, và ghi lịch sử, nhật ký trong cùng một giao dịch.
   ============================================================================ */

-- Quân y tiểu đoàn lập yêu cầu khám cho học viên thuộc tiểu đoàn mình
CREATE OR ALTER PROCEDURE dbo.usp_TaoYeuCauKham
    @ID_NguoiLap          INT,
    @ID_HV                INT,
    @TrieuChung           NVARCHAR(500),
    @MucDo                VARCHAR(10) = 'THUONG',
    @NgayBatDauTrieuChung DATE = NULL,
    @NhietDo              DECIMAL(4,1) = NULL,
    @Mach                 TINYINT = NULL,
    @HuyetAp              VARCHAR(10) = NULL,
    @TienSuBoSung         NVARCHAR(500) = NULL,
    @ID_YC                INT OUTPUT
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @VaiTro VARCHAR(20), @ID_TD_NguoiLap INT, @ID_TD_HV INT;

    SELECT @VaiTro = VaiTro, @ID_TD_NguoiLap = ID_TD
    FROM dbo.NGUOI_DUNG WHERE ID_ND = @ID_NguoiLap AND TrangThai = 'HOAT_DONG';

    IF @VaiTro IS NULL OR @VaiTro <> 'QUAN_Y_TD'
        THROW 50020, N'Chỉ quân y tiểu đoàn mới được lập yêu cầu khám.', 1;

    SELECT @ID_TD_HV = ID_TD
    FROM dbo.HOC_VIEN WHERE ID_HV = @ID_HV;

    IF @ID_TD_HV IS NULL OR @ID_TD_HV <> @ID_TD_NguoiLap
        THROW 50021, N'Học viên không thuộc tiểu đoàn của bạn.', 1;
    BEGIN TRY
        BEGIN TRANSACTION;
        INSERT INTO dbo.YEU_CAU_KHAM
            (ID_HV, ID_TD, ID_NguoiLap, NgayBatDauTrieuChung, TrieuChung,
             NhietDo, Mach, HuyetAp, TienSuBoSung, MucDo)
        VALUES
            (@ID_HV, @ID_TD_NguoiLap, @ID_NguoiLap, @NgayBatDauTrieuChung, @TrieuChung,
             @NhietDo, @Mach, @HuyetAp, @TienSuBoSung, @MucDo);
        SET @ID_YC = SCOPE_IDENTITY();

        INSERT INTO dbo.LICH_SU_YEU_CAU (ID_YC, TrangThaiCu, TrangThaiMoi, ID_ND)
        VALUES (@ID_YC, NULL, 'DA_GUI', @ID_NguoiLap);

        INSERT INTO dbo.NHAT_KY (ID_ND, HanhDong, BangDuLieu, KhoaDuLieu)
        VALUES (@ID_NguoiLap, N'THEM_YEU_CAU', N'YEU_CAU_KHAM', CAST(@ID_YC AS NVARCHAR(50)));
        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END;
GO

-- Đổi trạng thái yêu cầu khám theo bảng chuyển trạng thái và theo vai trò
CREATE OR ALTER PROCEDURE dbo.usp_CapNhatTrangThaiYeuCau
    @ID_YC        INT,
    @TrangThaiMoi VARCHAR(15),
    @ID_ND        INT,
    @LyDo         NVARCHAR(500) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @VaiTro VARCHAR(20), @TrangThaiCu VARCHAR(15);

    SELECT @VaiTro = VaiTro FROM dbo.NGUOI_DUNG WHERE ID_ND = @ID_ND AND TrangThai = 'HOAT_DONG';
    IF @VaiTro IS NULL
        THROW 50036, N'Người dùng không hợp lệ hoặc đã bị khóa.', 1;

    -- Với quân y tiểu đoàn, RLS chỉ cho thấy yêu cầu của đơn vị mình
    SELECT @TrangThaiCu = TrangThai FROM dbo.YEU_CAU_KHAM WHERE ID_YC = @ID_YC;
    IF @TrangThaiCu IS NULL
        THROW 50030, N'Không tìm thấy yêu cầu khám hoặc bạn không có quyền truy cập.', 1;

    IF @VaiTro = 'QUAN_Y_TD' AND @TrangThaiMoi NOT IN ('DA_GUI', 'DA_HUY')
        THROW 50032, N'Quân y tiểu đoàn chỉ được gửi lại hoặc hủy yêu cầu.', 1;
    IF @VaiTro = 'BAC_SI' AND @TrangThaiMoi NOT IN ('DA_TIEP_NHAN', 'TRA_LAI', 'DANG_KHAM', 'DA_CO_KET_QUA')
        THROW 50033, N'Bác sĩ không được đặt yêu cầu sang trạng thái này.', 1;
    IF @VaiTro NOT IN ('QUAN_Y_TD', 'BAC_SI')
        THROW 50034, N'Vai trò này không được cập nhật yêu cầu khám.', 1;

    IF NOT EXISTS (SELECT 1 FROM dbo.CHUYEN_TRANG_THAI_YC
                   WHERE TuTrangThai = @TrangThaiCu AND DenTrangThai = @TrangThaiMoi)
        THROW 50031, N'Chuyển trạng thái không hợp lệ.', 1;

    BEGIN TRY
        BEGIN TRANSACTION;
        UPDATE dbo.YEU_CAU_KHAM
        SET TrangThai = @TrangThaiMoi,
            LyDoTraLai = CASE WHEN @TrangThaiMoi = 'TRA_LAI' THEN @LyDo ELSE LyDoTraLai END,
            LyDoHuy    = CASE WHEN @TrangThaiMoi = 'DA_HUY' THEN @LyDo ELSE LyDoHuy END,
            ID_NguoiTiepNhan = CASE WHEN @VaiTro = 'BAC_SI' THEN @ID_ND ELSE ID_NguoiTiepNhan END
        WHERE ID_YC = @ID_YC;

        INSERT INTO dbo.LICH_SU_YEU_CAU (ID_YC, TrangThaiCu, TrangThaiMoi, ID_ND)
        VALUES (@ID_YC, @TrangThaiCu, @TrangThaiMoi, @ID_ND);

        INSERT INTO dbo.NHAT_KY (ID_ND, HanhDong, BangDuLieu, KhoaDuLieu, LyDo)
        VALUES (@ID_ND, N'CAP_NHAT_YEU_CAU', N'YEU_CAU_KHAM', CAST(@ID_YC AS NVARCHAR(50)), @LyDo);
        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END;
GO

-- Bác sĩ trả kết quả tóm tắt cho tiểu đoàn và đưa yêu cầu sang "đã có kết quả"
CREATE OR ALTER PROCEDURE dbo.usp_TraKetQuaTomTat
    @ID_YC               INT,
    @ID_BS               INT,
    @KetLuanChung        NVARCHAR(500),
    @LoiDan              NVARCHAR(500) = NULL,
    @CanTheoDoi          BIT = 0,
    @CanChuyenTuyen      BIT = 0,
    @ID_LK               INT = NULL
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @VaiTro VARCHAR(20);
    SELECT @VaiTro = VaiTro FROM dbo.NGUOI_DUNG WHERE ID_ND = @ID_BS AND TrangThai = 'HOAT_DONG';
    IF @VaiTro IS NULL OR @VaiTro <> 'BAC_SI'
        THROW 50040, N'Chỉ bác sĩ mới được trả kết quả tóm tắt.', 1;
    IF NOT EXISTS (SELECT 1 FROM dbo.YEU_CAU_KHAM WHERE ID_YC = @ID_YC AND TrangThai = 'DANG_KHAM')
        THROW 50041, N'Yêu cầu không ở trạng thái đang khám.', 1;

    BEGIN TRY
        BEGIN TRANSACTION;
        INSERT INTO dbo.KET_QUA_TOM_TAT
            (ID_YC, KetLuanChung, LoiDan, CanTheoDoi, CanChuyenTuyen, ID_LK, ID_NguoiTra)
        VALUES
            (@ID_YC, @KetLuanChung, @LoiDan, @CanTheoDoi, @CanChuyenTuyen, @ID_LK, @ID_BS);

        EXEC dbo.usp_CapNhatTrangThaiYeuCau @ID_YC, 'DA_CO_KET_QUA', @ID_BS;
        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END;
GO

-- Quân y tiểu đoàn xác nhận lịch khám đợt của đơn vị mình (chỉ xác nhận, không đề nghị đổi lịch)
CREATE OR ALTER PROCEDURE dbo.usp_XacNhanLichDot
    @ID_LICH INT,
    @ID_ND   INT
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @VaiTro VARCHAR(20), @ID_TD_User INT, @ID_TD_Lich INT, @TT VARCHAR(15);

    SELECT @VaiTro = VaiTro, @ID_TD_User = ID_TD
    FROM dbo.NGUOI_DUNG WHERE ID_ND = @ID_ND AND TrangThai = 'HOAT_DONG';
    SELECT @ID_TD_Lich = ID_TD, @TT = TrangThaiXacNhan
    FROM dbo.LICH_DOT_KHAM WHERE ID_LICH = @ID_LICH;

    IF @VaiTro IS NULL OR @VaiTro <> 'QUAN_Y_TD' OR @ID_TD_Lich IS NULL OR @ID_TD_Lich <> @ID_TD_User
        THROW 50050, N'Bạn không có quyền xác nhận lịch này.', 1;
    IF @TT <> 'CHO_XAC_NHAN'
        THROW 50051, N'Lịch này đã được xác nhận.', 1;

    BEGIN TRY
        BEGIN TRANSACTION;
        UPDATE dbo.LICH_DOT_KHAM
        SET TrangThaiXacNhan = 'DA_XAC_NHAN', NgayXacNhan = SYSDATETIME(), ID_NguoiXacNhan = @ID_ND
        WHERE ID_LICH = @ID_LICH;

        INSERT INTO dbo.NHAT_KY (ID_ND, HanhDong, BangDuLieu, KhoaDuLieu)
        VALUES (@ID_ND, N'XAC_NHAN_LICH', N'LICH_DOT_KHAM', CAST(@ID_LICH AS NVARCHAR(50)));
        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END;
GO

-- Chủ nhiệm quân y duyệt phiếu khám đang chờ duyệt
CREATE OR ALTER PROCEDURE dbo.usp_DuyetPhieuKham
    @ID_PK        INT,
    @ID_CN        INT,
    @LoaiSucKhoe  TINYINT,
    @KetLuan      NVARCHAR(1000) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @VaiTro VARCHAR(20), @TT VARCHAR(15);

    SELECT @VaiTro = VaiTro FROM dbo.NGUOI_DUNG WHERE ID_ND = @ID_CN AND TrangThai = 'HOAT_DONG';
    SELECT @TT = TrangThai FROM dbo.PHIEU_KHAM WHERE ID_PK = @ID_PK;

    IF @VaiTro IS NULL OR @VaiTro <> 'CHU_NHIEM'
        THROW 50060, N'Chỉ chủ nhiệm quân y mới được duyệt phiếu khám.', 1;
    IF @TT IS NULL OR @TT <> 'CHO_DUYET'
        THROW 50061, N'Phiếu không ở trạng thái chờ duyệt.', 1;

    BEGIN TRY
        BEGIN TRANSACTION;
        UPDATE dbo.PHIEU_KHAM
        SET TrangThai = 'DA_DUYET',
            LoaiSucKhoe = @LoaiSucKhoe,
            KetLuan = COALESCE(@KetLuan, KetLuan),
            ID_CN_Duyet = @ID_CN,
            NgayDuyet = SYSDATETIME()
        WHERE ID_PK = @ID_PK;

        INSERT INTO dbo.NHAT_KY (ID_ND, HanhDong, BangDuLieu, KhoaDuLieu)
        VALUES (@ID_CN, N'DUYET_PHIEU', N'PHIEU_KHAM', CAST(@ID_PK AS NVARCHAR(50)));
        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END;
GO

/* ============================================================================
   PHẦN 12. PHÂN QUYỀN THEO TIỂU ĐOÀN (ROW-LEVEL SECURITY)
   Ứng dụng đặt ngữ cảnh sau khi đăng nhập, ví dụ:
     EXEC sp_set_session_context N'ID_ND', 5, @read_only = 1;
     EXEC sp_set_session_context N'VAI_TRO', N'QUAN_Y_TD', @read_only = 1;
     EXEC sp_set_session_context N'ID_TD', 1, @read_only = 1;
   Quân y tiểu đoàn chỉ thấy dữ liệu có ID_TD trùng với tiểu đoàn của mình.
   Người dùng db_owner (ví dụ tài khoản quản trị CSDL) không bị lọc bởi RLS.
   ============================================================================ */

CREATE SCHEMA Security AUTHORIZATION dbo;
GO

CREATE OR ALTER FUNCTION Security.fn_LocTheoTieuDoan (@ID_TD INT)
RETURNS TABLE WITH SCHEMABINDING
AS
RETURN
    SELECT 1 AS fn_ketqua
    WHERE CAST(SESSION_CONTEXT(N'VAI_TRO') AS VARCHAR(20)) IN ('VAN_THU', 'BAC_SI', 'CHU_NHIEM')
       OR (CAST(SESSION_CONTEXT(N'VAI_TRO') AS VARCHAR(20)) = 'QUAN_Y_TD'
           AND @ID_TD = CAST(SESSION_CONTEXT(N'ID_TD') AS INT));
GO

CREATE SECURITY POLICY Security.ChinhSachLocTieuDoan
ADD FILTER PREDICATE Security.fn_LocTheoTieuDoan(ID_TD) ON dbo.HOC_VIEN,
ADD FILTER PREDICATE Security.fn_LocTheoTieuDoan(ID_TD) ON dbo.YEU_CAU_KHAM,
ADD FILTER PREDICATE Security.fn_LocTheoTieuDoan(ID_TD) ON dbo.LICH_DOT_KHAM,
ADD BLOCK PREDICATE  Security.fn_LocTheoTieuDoan(ID_TD) ON dbo.YEU_CAU_KHAM AFTER INSERT,
ADD BLOCK PREDICATE  Security.fn_LocTheoTieuDoan(ID_TD) ON dbo.YEU_CAU_KHAM AFTER UPDATE,
ADD BLOCK PREDICATE  Security.fn_LocTheoTieuDoan(ID_TD) ON dbo.LICH_DOT_KHAM AFTER UPDATE
WITH (STATE = ON);
GO

/* ============================================================================
   PHẦN 13. VAI TRÒ CƠ SỞ DỮ LIỆU
   Lưu ý: quyền theo vai trò DB chỉ có hiệu lực đầy đủ khi ứng dụng kết nối bằng
   login riêng cho từng vai trò. Nếu ứng dụng dùng một tài khoản dịch vụ, việc
   kiểm soát dựa vào RLS, SESSION_CONTEXT và các thủ tục ở trên.
   ============================================================================ */

CREATE ROLE r_quan_y_td;
CREATE ROLE r_van_thu;
CREATE ROLE r_bac_si;
CREATE ROLE r_chu_nhiem;
CREATE ROLE r_quan_tri;
GO

-- Quân y tiểu đoàn: chỉ view, không truy cập bảng gốc
GRANT SELECT ON dbo.v_TD_HocVien        TO r_quan_y_td;
GRANT SELECT ON dbo.v_TD_LichDotKham    TO r_quan_y_td;
GRANT SELECT ON dbo.v_TD_YeuCau         TO r_quan_y_td;
GRANT SELECT ON dbo.v_TD_KetQuaTomTat   TO r_quan_y_td;
GRANT EXECUTE ON dbo.usp_TaoYeuCauKham            TO r_quan_y_td;
GRANT EXECUTE ON dbo.usp_CapNhatTrangThaiYeuCau   TO r_quan_y_td;
GRANT EXECUTE ON dbo.usp_XacNhanLichDot           TO r_quan_y_td;

-- Văn thư: hồ sơ, đợt khám, lịch, chuyển tuyến, báo cáo
GRANT SELECT, INSERT, UPDATE ON dbo.HOC_VIEN          TO r_van_thu;
GRANT SELECT, INSERT, UPDATE ON dbo.DOT_KHAM          TO r_van_thu;
GRANT SELECT, INSERT, UPDATE ON dbo.LICH_DOT_KHAM     TO r_van_thu;
GRANT SELECT, INSERT, UPDATE ON dbo.GIAY_CHUYEN_TUYEN TO r_van_thu;
GRANT SELECT ON dbo.v_BaoCao_LoaiSucKhoe              TO r_van_thu;
GRANT SELECT ON dbo.v_BaoCao_NhomBenh                 TO r_van_thu;

-- Bác sĩ: khám, bệnh án, đơn thuốc, yêu cầu khám
GRANT SELECT, INSERT, UPDATE ON dbo.PHIEU_KHAM            TO r_bac_si;
GRANT SELECT, INSERT, UPDATE ON dbo.KET_QUA_CHUYEN_KHOA   TO r_bac_si;
GRANT SELECT, INSERT, UPDATE ON dbo.CHI_TIEU_KHAM         TO r_bac_si;
GRANT SELECT, INSERT, UPDATE ON dbo.YEU_CAU_KHAM          TO r_bac_si;
GRANT SELECT, INSERT, UPDATE ON dbo.KET_QUA_TOM_TAT       TO r_bac_si;
GRANT SELECT, INSERT, UPDATE ON dbo.LUOT_KHAM             TO r_bac_si;
GRANT SELECT, INSERT, UPDATE ON dbo.BENH_AN               TO r_bac_si;
GRANT SELECT, INSERT, UPDATE ON dbo.DIEN_BIEN_DIEU_TRI    TO r_bac_si;
GRANT SELECT, INSERT, UPDATE ON dbo.DON_THUOC             TO r_bac_si;
GRANT SELECT, INSERT, UPDATE ON dbo.CHI_TIET_DON_THUOC    TO r_bac_si;
GRANT EXECUTE ON dbo.usp_CapNhatTrangThaiYeuCau           TO r_bac_si;
GRANT EXECUTE ON dbo.usp_TraKetQuaTomTat                  TO r_bac_si;

-- Chủ nhiệm quân y: xem toàn bộ hồ sơ y tế, duyệt phiếu, duyệt chuyển tuyến và báo cáo
GRANT SELECT ON dbo.PHIEU_KHAM            TO r_chu_nhiem;
GRANT SELECT ON dbo.KET_QUA_CHUYEN_KHOA   TO r_chu_nhiem;
GRANT SELECT ON dbo.CHI_TIEU_KHAM         TO r_chu_nhiem;
GRANT SELECT ON dbo.BENH_AN               TO r_chu_nhiem;
GRANT SELECT ON dbo.LUOT_KHAM             TO r_chu_nhiem;
GRANT SELECT ON dbo.DON_THUOC             TO r_chu_nhiem;
GRANT SELECT ON dbo.GIAY_CHUYEN_TUYEN     TO r_chu_nhiem;
GRANT UPDATE ON dbo.GIAY_CHUYEN_TUYEN     TO r_chu_nhiem;
GRANT EXECUTE ON dbo.usp_DuyetPhieuKham   TO r_chu_nhiem;
GRANT SELECT ON dbo.v_BaoCao_LoaiSucKhoe  TO r_chu_nhiem;
GRANT SELECT ON dbo.v_BaoCao_NhomBenh     TO r_chu_nhiem;

-- Quản trị CNTT: tài khoản, đơn vị, nhật ký. Không có quyền xem dữ liệu y tế.
GRANT SELECT, INSERT, UPDATE ON dbo.NGUOI_DUNG TO r_quan_tri;
GRANT SELECT, INSERT, UPDATE ON dbo.DON_VI     TO r_quan_tri;
GRANT SELECT ON dbo.NHAT_KY                    TO r_quan_tri;
GO


