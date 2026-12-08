/* ============================================================================
   Dữ liệu nền cho QL_SucKhoe_HocVien: đơn vị, tài khoản, hồ sơ học viên, danh mục.
   Toàn bộ là dữ liệu giả lập. Chạy SAU db/qlsk_schema_sqlserver.sql trên CSDL rỗng.
   ID cấp theo thứ tự INSERT (IDENTITY từ 1), nên không đổi thứ tự.

   Mật khẩu của mọi tài khoản demo: Demo@2026
   ============================================================================ */

USE QL_SucKhoe_HocVien;
GO
SET NOCOUNT ON;
GO

IF EXISTS (SELECT 1 FROM dbo.DON_VI)
    THROW 51000, N'Seed chỉ chạy trên CSDL trống (bảng DON_VI đã có dữ liệu).', 1;
GO

SET XACT_ABORT ON;
BEGIN TRANSACTION;

/* 1. Đơn vị: ID 1–2 tiểu đoàn, 3–6 đại đội, 7–10 lớp */
INSERT INTO dbo.DON_VI (TenDV, CapDV, ID_DV_Cha) VALUES
    (N'Tiểu đoàn 1', 'TIEU_DOAN', NULL),
    (N'Tiểu đoàn 2', 'TIEU_DOAN', NULL),
    (N'Đại đội 1',   'DAI_DOI',   1),
    (N'Đại đội 2',   'DAI_DOI',   1),
    (N'Đại đội 3',   'DAI_DOI',   2),
    (N'Đại đội 4',   'DAI_DOI',   2),
    (N'Lớp CNTT1',   'LOP',       3),
    (N'Lớp ĐTVT1',   'LOP',       4),
    (N'Lớp CKĐL1',   'LOP',       5),
    (N'Lớp CTQS1',   'LOP',       6);

/* 2. Tài khoản: ID 1–6 đang dùng; ID 7 đã bị khóa do nhập sai mật khẩu */
DECLARE @hash VARCHAR(255) =
    '$argon2id$v=19$m=19456,t=2,p=1$R1BvIJuHDfE+8fNs3cN3Sw$uhNQ2X3HJp8+WieaqFoWB8rMw1MX/GSBUID3hxuTjZI';
DECLARE @lap DATETIME2 = DATEADD(day, -480, SYSDATETIME());

INSERT INTO dbo.NGUOI_DUNG
    (TenDangNhap, MatKhauHash, HoTen, ChucDanh, VaiTro, ID_TD, TrangThai, SoLanDangNhapSai, NgayTao)
VALUES
    ('vanthu',   @hash, N'Nguyễn Thị Thư',   N'Thiếu úy, văn thư Bệnh xá',          'VAN_THU',   NULL, 'HOAT_DONG', 0, @lap),
    ('bacsi',    @hash, N'Lê Quốc Bảo',      N'Đại úy, bác sĩ Bệnh xá',             'BAC_SI',    NULL, 'HOAT_DONG', 0, @lap),
    ('chunhiem', @hash, N'Phạm Đức Chính',   N'Trung tá, chủ nhiệm quân y',         'CHU_NHIEM', NULL, 'HOAT_DONG', 0, @lap),
    ('admin',    @hash, N'Trần Quang Tín',   N'Đại úy, cán bộ công nghệ thông tin', 'QUAN_TRI',  NULL, 'HOAT_DONG', 0, @lap),
    ('qytd1',    @hash, N'Hoàng Văn Yên',    N'Trung úy, quân y Tiểu đoàn 1',       'QUAN_Y_TD', 1,    'HOAT_DONG', 0, @lap),
    ('qytd2',    @hash, N'Vũ Thị Yến',       N'Trung úy, quân y Tiểu đoàn 2',       'QUAN_Y_TD', 2,    'HOAT_DONG', 0, @lap),
    ('qytd2cu',  @hash, N'Đỗ Mạnh Cường',    N'Quân y Tiểu đoàn 2 (đã chuyển công tác)', 'QUAN_Y_TD', 2, 'KHOA', 5, @lap);

/* 3. Học viên: ID 1–20 thuộc Tiểu đoàn 1, ID 21–40 thuộc Tiểu đoàn 2, mỗi lớp 10 người.
      CCCD: mã tỉnh (3) + giới tính (1) + năm sinh (2) + số thứ tự (6). */
INSERT INTO dbo.HOC_VIEN
    (HoTen, NgaySinh, GioiTinh, DanToc, CapBac, ID_DV, ID_TD, SoCCCD, SoBHYT, SDT, DiUng, NgayTao)
SELECT v.ten, v.sinh, v.gt, v.dt,
       CASE WHEN v.n BETWEEN 11 AND 20 OR v.n >= 31 THEN N'Hạ sĩ' ELSE N'Binh nhất' END,
       7 + (v.n - 1) / 10,
       CASE WHEN v.n <= 20 THEN 1 ELSE 2 END,
       v.tinh + CASE v.gt WHEN 'NAM' THEN '2' ELSE '3' END
              + RIGHT(CONVERT(VARCHAR(4), YEAR(v.sinh)), 2)
              + RIGHT('000000' + CAST(4100 + v.n * 137 AS VARCHAR(6)), 6),
       'QN4' + v.tinh + RIGHT('000000000' + CAST(720000 + v.n * 311 AS VARCHAR(9)), 9),
       v.sdt, v.diung,
       DATEADD(day, -450, SYSDATETIME())
FROM (VALUES
    (1,  N'Nguyễn Văn An',     CAST('2006-01-15' AS DATE), 'NAM', N'Kinh',  '001', '0961230418', N'Không'),
    (2,  N'Trần Minh Đức',     '2006-03-02', 'NAM', N'Kinh',  '036', '0983517246', N'Penicillin'),
    (3,  N'Lê Hoàng Long',     '2005-11-20', 'NAM', N'Kinh',  '038', '0912846530', N'Không'),
    (4,  N'Phạm Quang Huy',    '2006-07-08', 'NAM', N'Kinh',  '040', '0977304815', N'Không'),
    (5,  N'Hoàng Đình Nam',    '2005-09-12', 'NAM', N'Tày',   '020', '0356128904', N'Không'),
    (6,  N'Vũ Anh Tuấn',       '2006-02-25', 'NAM', N'Kinh',  '031', '0904672183', N'Hải sản'),
    (7,  N'Đặng Thế Vinh',     '2006-05-30', 'NAM', N'Kinh',  '027', '0868215377', N'Không'),
    (8,  N'Bùi Xuân Hòa',      '2005-12-03', 'NAM', N'Mường', '017', '0397540162', N'Không'),
    (9,  N'Đỗ Gia Bảo',        '2006-08-18', 'NAM', N'Kinh',  '001', '0919083746', N'Aspirin'),
    (10, N'Ngô Thanh Sơn',     '2006-04-07', 'NAM', N'Kinh',  '030', '0975126839', N'Không'),
    (11, N'Dương Văn Tài',     '2005-10-22', 'NAM', N'Kinh',  '024', '0362971408', N'Không'),
    (12, N'Lý Công Thành',     '2006-06-14', 'NAM', N'Nùng',  '020', '0988640127', N'Không'),
    (13, N'Phan Đăng Khoa',    '2006-01-29', 'NAM', N'Kinh',  '042', '0945317068', N'Không'),
    (14, N'Vương Quốc Anh',    '2005-08-05', 'NAM', N'Kinh',  '025', '0971804523', N'Không'),
    (15, N'Trịnh Bảo Long',    '2006-09-11', 'NAM', N'Kinh',  '038', '0335692714', N'Không'),
    (16, N'Cao Minh Quân',     '2006-03-19', 'NAM', N'Kinh',  '037', '0906248351', N'Không'),
    (17, N'Hồ Nhật Minh',      '2005-07-27', 'NAM', N'Kinh',  '040', '0982037965', N'Không'),
    (18, N'Đinh Văn Hải',      '2006-10-04', 'NAM', N'Mường', '017', '0369451820', N'Không'),
    (19, N'Tô Hữu Phúc',       '2006-12-01', 'NAM', N'Kinh',  '034', '0914763508', N'Không'),
    (20, N'Mai Tiến Dũng',     '2005-06-16', 'NAM', N'Kinh',  '036', '0865309247', N'Không'),
    (21, N'Nguyễn Thu Hà',     '2006-02-10', 'NU',  N'Kinh',  '001', '0963281450', N'Không'),
    (22, N'Trần Đức Thắng',    '2006-04-21', 'NAM', N'Kinh',  '035', '0979516203', N'Penicillin'),
    (23, N'Lê Văn Cường',      '2005-11-30', 'NAM', N'Kinh',  '038', '0398024716', N'Không'),
    (24, N'Phạm Thị Lan',      '2006-06-06', 'NU',  N'Kinh',  '031', '0918452073', N'Phấn hoa'),
    (25, N'Hoàng Gia Hưng',    '2005-09-09', 'NAM', N'Tày',   '019', '0974130586', N'Không'),
    (26, N'Vũ Văn Đạt',        '2006-01-17', 'NAM', N'Kinh',  '033', '0356907421', N'Không'),
    (27, N'Đặng Quang Minh',   '2006-05-12', 'NAM', N'Kinh',  '027', '0902584319', N'Không'),
    (28, N'Bùi Hoài Nam',      '2005-12-25', 'NAM', N'Mường', '017', '0987162045', N'Không'),
    (29, N'Đỗ Thanh Tùng',     '2006-08-08', 'NAM', N'Kinh',  '001', '0941730628', N'Không'),
    (30, N'Ngô Đức Mạnh',      '2006-03-28', 'NAM', N'Kinh',  '026', '0373825914', N'Không'),
    (31, N'Dương Quốc Việt',   '2005-10-10', 'NAM', N'Kinh',  '024', '0969014537', N'Không'),
    (32, N'Lý Thanh Tâm',      '2006-07-02', 'NAM', N'Thái',  '014', '0915368702', N'Không'),
    (33, N'Phan Văn Hiếu',     '2006-02-02', 'NAM', N'Kinh',  '044', '0332749180', N'Không'),
    (34, N'Vương Đình Kiên',   '2005-08-19', 'NAM', N'Kinh',  '022', '0985207463', N'Không'),
    (35, N'Trịnh Thị Hoa',     '2006-11-23', 'NU',  N'Kinh',  '038', '0976483021', N'Không'),
    (36, N'Cao Đăng Khải',     '2006-04-30', 'NAM', N'Kinh',  '030', '0862915374', N'Không'),
    (37, N'Hồ Văn Thiện',      '2005-07-14', 'NAM', N'Kinh',  '046', '0903671258', N'Không'),
    (38, N'Đinh Quang Vinh',   '2006-10-15', 'NAM', N'Kinh',  '037', '0394528016', N'Không'),
    (39, N'Tô Minh Châu',      '2006-12-20', 'NAM', N'Kinh',  '034', '0917840625', N'Không'),
    (40, N'Mai Văn Sáng',      '2005-06-06', 'NAM', N'Kinh',  '036', '0973056841', N'Không')
) AS v (n, ten, sinh, gt, dt, tinh, sdt, diung)
ORDER BY v.n;

/* 4. Danh mục chuyên khoa và chỉ tiêu.
      Chỉ tiêu định tính (thị lực dạng x/10, X-quang, siêu âm) không có đơn vị tính. */
INSERT INTO dbo.DANH_MUC_CHUYEN_KHOA (MaCK, TenCK, LoaiCK) VALUES
    ('MAT',   N'Mắt',              'LAM_SANG'),
    ('TMH',   N'Tai - Mũi - Họng', 'LAM_SANG'),
    ('NOI',   N'Nội khoa',         'LAM_SANG'),
    ('NGOAI', N'Ngoại khoa',       'LAM_SANG'),
    ('RHM',   N'Răng - Hàm - Mặt', 'LAM_SANG'),
    ('XN',    N'Xét nghiệm',       'CAN_LAM_SANG'),
    ('XQ',    N'X-quang',          'CAN_LAM_SANG'),
    ('SA',    N'Siêu âm',          'CAN_LAM_SANG');

INSERT INTO dbo.DANH_MUC_CHI_TIEU (MaCT, TenCT, DonViTinh) VALUES
    ('TL_PHAI_XA',  N'Thị lực mắt phải - nhìn xa',  NULL),
    ('TL_PHAI_GAN', N'Thị lực mắt phải - nhìn gần', NULL),
    ('TL_TRAI_XA',  N'Thị lực mắt trái - nhìn xa',  NULL),
    ('TL_TRAI_GAN', N'Thị lực mắt trái - nhìn gần', NULL),
    ('THINH_LUC',   N'Thính lực',                   N'dB'),
    ('HUYET_AP',    N'Huyết áp',                    N'mmHg'),
    ('MACH',        N'Mạch',                        N'lần/phút'),
    ('XQ_PHOI',     N'X-quang phổi',                NULL),
    ('SA_BUNG',     N'Siêu âm ổ bụng',              NULL);

/* 5. Chuyển trạng thái yêu cầu khám (thủ tục của schema đọc bảng này) */
INSERT INTO dbo.CHUYEN_TRANG_THAI_YC (TuTrangThai, DenTrangThai) VALUES
    ('DA_GUI',       'DA_TIEP_NHAN'),
    ('DA_GUI',       'DA_HUY'),
    ('DA_GUI',       'TRA_LAI'),
    ('TRA_LAI',      'DA_GUI'),
    ('TRA_LAI',      'DA_HUY'),
    ('DA_TIEP_NHAN', 'DANG_KHAM'),
    ('DA_TIEP_NHAN', 'TRA_LAI'),
    ('DANG_KHAM',    'DA_CO_KET_QUA');

COMMIT TRANSACTION;
GO
