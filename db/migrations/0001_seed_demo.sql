/* ============================================================================
   Dữ liệu seed cho QL_SucKhoe_HocVien (dữ liệu giả lập, không phải dữ liệu thật).
   Chạy SAU db/qlsk_schema_sqlserver.sql, trên database vừa tạo (rỗng).
   ID được cấp theo thứ tự INSERT (IDENTITY bắt đầu từ 1), nên không đổi thứ tự.

   Mật khẩu của mọi tài khoản demo: Demo@2026
   ============================================================================ */

USE QL_SucKhoe_HocVien;
GO
SET NOCOUNT ON;
GO

IF EXISTS (SELECT 1 FROM dbo.DON_VI)
    THROW 51000, N'Seed chỉ chạy trên CSDL trống (bảng DON_VI đã có dữ liệu).', 1;
GO

/* ----------------------------------------------------------------------------
   1. DON_VI: ID 1–2 tiểu đoàn, 3–6 đại đội, 7–10 lớp
   ---------------------------------------------------------------------------- */
INSERT INTO dbo.DON_VI (TenDV, CapDV, ID_DV_Cha) VALUES
    (N'Tiểu đoàn 1', 'TIEU_DOAN', NULL),   -- ID 1
    (N'Tiểu đoàn 2', 'TIEU_DOAN', NULL),   -- ID 2
    (N'Đại đội 1',   'DAI_DOI',   1),      -- ID 3
    (N'Đại đội 2',   'DAI_DOI',   1),      -- ID 4
    (N'Đại đội 3',   'DAI_DOI',   2),      -- ID 5
    (N'Đại đội 4',   'DAI_DOI',   2),      -- ID 6
    (N'Lớp 1',       'LOP',       3),      -- ID 7
    (N'Lớp 2',       'LOP',       4),      -- ID 8
    (N'Lớp 3',       'LOP',       5),      -- ID 9
    (N'Lớp 4',       'LOP',       6);      -- ID 10
GO

/* ----------------------------------------------------------------------------
   2. NGUOI_DUNG: ID 1–4 cán bộ bệnh xá/quản trị, 5–6 quân y tiểu đoàn
   ---------------------------------------------------------------------------- */
DECLARE @HashDemo VARCHAR(255) =
    '$argon2id$v=19$m=19456,t=2,p=1$R1BvIJuHDfE+8fNs3cN3Sw$uhNQ2X3HJp8+WieaqFoWB8rMw1MX/GSBUID3hxuTjZI';

INSERT INTO dbo.NGUOI_DUNG (TenDangNhap, MatKhauHash, HoTen, ChucDanh, VaiTro, ID_TD) VALUES
    ('vanthu',   @HashDemo, N'Nguyễn Thị Thư',  N'Văn thư bệnh xá',     'VAN_THU',    NULL),  -- ID 1
    ('bacsi',    @HashDemo, N'Lê Quốc Bảo',     N'Bác sĩ bệnh xá',      'BAC_SI',     NULL),  -- ID 2
    ('chunhiem', @HashDemo, N'Phạm Đức Chính',  N'Chủ nhiệm quân y',    'CHU_NHIEM',  NULL),  -- ID 3
    ('admin',    @HashDemo, N'Quản trị hệ thống', N'Quản trị CNTT',    'QUAN_TRI',   NULL),  -- ID 4
    ('qytd1',    @HashDemo, N'Hoàng Văn Y',     N'Quân y Tiểu đoàn 1',  'QUAN_Y_TD',  1),     -- ID 5
    ('qytd2',    @HashDemo, N'Vũ Thị Y',        N'Quân y Tiểu đoàn 2',  'QUAN_Y_TD',  2);     -- ID 6
GO

/* ----------------------------------------------------------------------------
   3. HOC_VIEN: 40 học viên, ID 1–20 thuộc TD1 (ID_TD = 1), ID 21–40 thuộc TD2 (ID_TD = 2)
      Lớp: 1–10 → lớp 1 (ID_DV 7); 11–20 → lớp 2 (8); 21–30 → lớp 3 (9); 31–40 → lớp 4 (10)
      CCCD: 12 chữ số, bắt đầu bằng 0 để kiểm tra việc giữ số 0 đầu.
   ---------------------------------------------------------------------------- */
INSERT INTO dbo.HOC_VIEN (HoTen, NgaySinh, GioiTinh, CapBac, ID_DV, ID_TD, SoCCCD) VALUES
    (N'Nguyễn Văn An',      '2006-01-15', 'NAM', N'Học viên', 7, 1, '001090000001'),
    (N'Trần Minh Đức',      '2006-03-02', 'NAM', N'Học viên', 7, 1, '001090000002'),
    (N'Lê Hoàng Long',      '2005-11-20', 'NAM', N'Học viên', 7, 1, '001090000003'),
    (N'Phạm Quang Huy',     '2006-07-08', 'NAM', N'Học viên', 7, 1, '001090000004'),
    (N'Hoàng Đình Nam',     '2005-09-12', 'NAM', N'Học viên', 7, 1, '001090000005'),
    (N'Vũ Anh Tuấn',        '2006-02-25', 'NAM', N'Học viên', 7, 1, '001090000006'),
    (N'Đặng Thế Vinh',      '2006-05-30', 'NAM', N'Học viên', 7, 1, '001090000007'),
    (N'Bùi Xuân Hòa',       '2005-12-03', 'NAM', N'Học viên', 7, 1, '001090000008'),
    (N'Đỗ Gia Bảo',         '2006-08-18', 'NAM', N'Học viên', 7, 1, '001090000009'),
    (N'Ngô Thanh Sơn',      '2006-04-07', 'NAM', N'Học viên', 7, 1, '001090000010'),
    (N'Dương Văn Tài',      '2005-10-22', 'NAM', N'Học viên', 8, 1, '001090000011'),
    (N'Lý Công Thành',      '2006-06-14', 'NAM', N'Học viên', 8, 1, '001090000012'),
    (N'Phan Đăng Khoa',     '2006-01-29', 'NAM', N'Học viên', 8, 1, '001090000013'),
    (N'Vương Quốc Anh',     '2005-08-05', 'NAM', N'Học viên', 8, 1, '001090000014'),
    (N'Trịnh Bảo Long',     '2006-09-11', 'NAM', N'Học viên', 8, 1, '001090000015'),
    (N'Cao Minh Quân',      '2006-03-19', 'NAM', N'Học viên', 8, 1, '001090000016'),
    (N'Hồ Nhật Minh',       '2005-07-27', 'NAM', N'Học viên', 8, 1, '001090000017'),
    (N'Đinh Văn Hải',       '2006-10-04', 'NAM', N'Học viên', 8, 1, '001090000018'),
    (N'Tô Hữu Phúc',        '2006-12-01', 'NAM', N'Học viên', 8, 1, '001090000019'),
    (N'Mai Tiến Dũng',      '2005-06-16', 'NAM', N'Học viên', 8, 1, '001090000020'),
    (N'Nguyễn Thu Hà',      '2006-02-10', 'NU',  N'Học viên', 9, 2, '002090000021'),
    (N'Trần Đức Thắng',     '2006-04-21', 'NAM', N'Học viên', 9, 2, '002090000022'),
    (N'Lê Văn Cường',       '2005-11-30', 'NAM', N'Học viên', 9, 2, '002090000023'),
    (N'Phạm Thị Lan',       '2006-06-06', 'NU',  N'Học viên', 9, 2, '002090000024'),
    (N'Hoàng Gia Hưng',     '2005-09-09', 'NAM', N'Học viên', 9, 2, '002090000025'),
    (N'Vũ Văn Đạt',         '2006-01-17', 'NAM', N'Học viên', 9, 2, '002090000026'),
    (N'Đặng Quang Minh',    '2006-05-12', 'NAM', N'Học viên', 9, 2, '002090000027'),
    (N'Bùi Hoài Nam',       '2005-12-25', 'NAM', N'Học viên', 9, 2, '002090000028'),
    (N'Đỗ Thanh Tùng',      '2006-08-08', 'NAM', N'Học viên', 9, 2, '002090000029'),
    (N'Ngô Đức Mạnh',       '2006-03-28', 'NAM', N'Học viên', 9, 2, '002090000030'),
    (N'Dương Quốc Việt',    '2005-10-10', 'NAM', N'Học viên', 10, 2, '002090000031'),
    (N'Lý Thanh Tâm',       '2006-07-02', 'NAM', N'Học viên', 10, 2, '002090000032'),
    (N'Phan Văn Hiếu',      '2006-02-02', 'NAM', N'Học viên', 10, 2, '002090000033'),
    (N'Vương Đình Kiên',    '2005-08-19', 'NAM', N'Học viên', 10, 2, '002090000034'),
    (N'Trịnh Thị Hoa',      '2006-11-23', 'NU',  N'Học viên', 10, 2, '002090000035'),
    (N'Cao Đăng Khải',      '2006-04-30', 'NAM', N'Học viên', 10, 2, '002090000036'),
    (N'Hồ Văn Thiện',       '2005-07-14', 'NAM', N'Học viên', 10, 2, '002090000037'),
    (N'Đinh Quang Vinh',    '2006-10-15', 'NAM', N'Học viên', 10, 2, '002090000038'),
    (N'Tô Minh Châu',       '2006-12-20', 'NAM', N'Học viên', 10, 2, '002090000039'),
    (N'Mai Văn Sáng',       '2005-06-06', 'NAM', N'Học viên', 10, 2, '002090000040');
GO

/* ----------------------------------------------------------------------------
   4. Danh mục chuyên khoa và chỉ tiêu
   Mã và tên là lựa chọn của nhóm để demo (Phụ lục I của báo cáo không có trong repo).
   ---------------------------------------------------------------------------- */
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
GO

/* ----------------------------------------------------------------------------
   5. Bảng chuyển trạng thái yêu cầu khám.
   Thủ tục usp_CapNhatTrangThaiYeuCau báo lỗi 50031 nếu thiếu cặp chuyển, nên bắt buộc phải có.
   ---------------------------------------------------------------------------- */
INSERT INTO dbo.CHUYEN_TRANG_THAI_YC (TuTrangThai, DenTrangThai) VALUES
    ('DA_GUI',       'DA_TIEP_NHAN'),
    ('DA_GUI',       'DA_HUY'),
    ('DA_GUI',       'TRA_LAI'),
    ('TRA_LAI',      'DA_GUI'),
    ('TRA_LAI',      'DA_HUY'),
    ('DA_TIEP_NHAN', 'DANG_KHAM'),
    ('DA_TIEP_NHAN', 'TRA_LAI'),
    ('DANG_KHAM',    'DA_CO_KET_QUA');
GO

/* ----------------------------------------------------------------------------
   6. Đợt khám định kỳ mẫu, do văn thư (ID 1) lập, đã gửi lịch cho TD1 và TD2
   ---------------------------------------------------------------------------- */
INSERT INTO dbo.DOT_KHAM (TenDot, LoaiDot, NgayBatDau, NgayKetThuc, ThoiHanXacNhan, TrangThai, ID_NguoiTao)
VALUES (N'Khám định kỳ đợt 1 năm 2026', 'DINH_KY', '2026-12-10', '2026-12-31', '2026-12-20', 'DA_GUI', 1);
GO

-- Thời điểm lưu theo UTC như dữ liệu do hệ thống ghi: 01:00 là 08:00 giờ Việt Nam
INSERT INTO dbo.LICH_DOT_KHAM (ID_DK, ID_TD, NgayGioKham, TrangThaiXacNhan, NgayGui) VALUES
    (1, 1, '2026-12-15 01:00', 'CHO_XAC_NHAN', '2026-12-07 02:00'),  -- TD1
    (1, 2, '2026-12-16 01:00', 'CHO_XAC_NHAN', '2026-12-07 02:00');  -- TD2
GO

/* ----------------------------------------------------------------------------
   Kiểm tra nhanh sau khi chạy
   ---------------------------------------------------------------------------- */
SELECT N'DON_VI' AS Bang, COUNT(*) AS SoDong FROM dbo.DON_VI
UNION ALL SELECT N'NGUOI_DUNG', COUNT(*) FROM dbo.NGUOI_DUNG
UNION ALL SELECT N'HOC_VIEN', COUNT(*) FROM dbo.HOC_VIEN
UNION ALL SELECT N'DANH_MUC_CHUYEN_KHOA', COUNT(*) FROM dbo.DANH_MUC_CHUYEN_KHOA
UNION ALL SELECT N'DANH_MUC_CHI_TIEU', COUNT(*) FROM dbo.DANH_MUC_CHI_TIEU
UNION ALL SELECT N'CHUYEN_TRANG_THAI_YC', COUNT(*) FROM dbo.CHUYEN_TRANG_THAI_YC
UNION ALL SELECT N'DOT_KHAM', COUNT(*) FROM dbo.DOT_KHAM
UNION ALL SELECT N'LICH_DOT_KHAM', COUNT(*) FROM dbo.LICH_DOT_KHAM;
GO
