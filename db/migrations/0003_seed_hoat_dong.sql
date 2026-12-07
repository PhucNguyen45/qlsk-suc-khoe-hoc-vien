/* ============================================================================
   Dữ liệu giả lập cho các thao tác: đợt khám, lịch, yêu cầu khám ở đủ trạng thái,
   lượt khám, đơn thuốc, phiếu khám chờ duyệt và đã duyệt. Chạy sau 0001, 0002.

   - Chỉ thêm và bổ sung hồ sơ 40 học viên mẫu; không xóa dữ liệu đang có.
   - Yêu cầu, xác nhận lịch, duyệt phiếu đi qua thủ tục của schema nên có lịch sử, nhật ký.
   - Mốc thời gian tính lùi từ lúc chạy. DATETIME2 theo UTC (01:00 là 08:00 giờ Việt Nam).
   - Cả file là một giao dịch: lỗi giữa chừng thì không để lại dữ liệu dở dang.
   RLS lọc cả sa nên phải đặt SESSION_CONTEXT trước khi đọc, ghi các bảng theo tiểu đoàn.
   ============================================================================ */
USE QL_SucKhoe_HocVien;
GO
SET NOCOUNT ON;
SET XACT_ABORT ON;

BEGIN TRANSACTION;

DECLARE @now DATETIME2 = SYSDATETIME();
DECLARE @today DATE = CAST(SYSDATETIME() AS DATE);
DECLARE @vt INT = (SELECT ID_ND FROM dbo.NGUOI_DUNG WHERE TenDangNhap = 'vanthu');
DECLARE @bs INT = (SELECT ID_ND FROM dbo.NGUOI_DUNG WHERE TenDangNhap = 'bacsi');
DECLARE @cn INT = (SELECT ID_ND FROM dbo.NGUOI_DUNG WHERE TenDangNhap = 'chunhiem');
DECLARE @qy1 INT = (SELECT ID_ND FROM dbo.NGUOI_DUNG WHERE TenDangNhap = 'qytd1');
DECLARE @qy2 INT = (SELECT ID_ND FROM dbo.NGUOI_DUNG WHERE TenDangNhap = 'qytd2');
DECLARE @td1 INT = (SELECT ID_DV FROM dbo.DON_VI WHERE TenDV = N'Tiểu đoàn 1');
DECLARE @td2 INT = (SELECT ID_DV FROM dbo.DON_VI WHERE TenDV = N'Tiểu đoàn 2');

EXEC sp_set_session_context N'ID_ND', @vt;
EXEC sp_set_session_context N'VAI_TRO', N'VAN_THU';

/* Số thứ tự 1–40 của học viên mẫu (hai số cuối CCCD): 1–20 thuộc TĐ1, 21–40 thuộc TĐ2 */
DECLARE @hv TABLE (n INT PRIMARY KEY, id INT NOT NULL);
INSERT INTO @hv (n, id)
SELECT CAST(RIGHT(SoCCCD, 2) AS INT), ID_HV FROM dbo.HOC_VIEN WHERE SoCCCD LIKE '00[12]0900000__';
IF (SELECT COUNT(*) FROM @hv) <> 40
    THROW 51001, N'Không đủ 40 học viên mẫu của 0001_seed_demo.', 1;

/* ----------------------------------------------------------------------------
   1. Hồ sơ: số BHYT, điện thoại, dị ứng (để thấy cảnh báo khi khám, kê đơn)
   ---------------------------------------------------------------------------- */
UPDATE h SET
    SoBHYT = ISNULL(h.SoBHYT, 'QN4' + RIGHT('000000000000' + CAST(500000 + m.n AS VARCHAR(12)), 12)),
    SDT = ISNULL(h.SDT, '09' + RIGHT('00000000' + CAST(61230000 + m.n * 37 AS VARCHAR(8)), 8))
FROM dbo.HOC_VIEN AS h JOIN @hv AS m ON m.id = h.ID_HV;

UPDATE h SET DiUng = d.ten
FROM dbo.HOC_VIEN AS h
JOIN @hv AS m ON m.id = h.ID_HV
JOIN (VALUES (2, N'Penicillin'), (6, N'Hải sản'), (9, N'Aspirin'),
             (22, N'Penicillin'), (24, N'Phấn hoa')) AS d (n, ten) ON d.n = m.n;

/* ----------------------------------------------------------------------------
   2. Đợt khám: đã đóng, đang khám, đã gửi lịch (chờ xác nhận), nháp
   ---------------------------------------------------------------------------- */
DECLARE @dkCu INT, @dkNay INT, @dkMat INT, @dkNhap INT;

INSERT INTO dbo.DOT_KHAM (TenDot, LoaiDot, NgayBatDau, NgayKetThuc, ThoiHanXacNhan, TrangThai, ID_NguoiTao)
VALUES (N'Khám định kỳ 6 tháng đầu năm 2026', 'DINH_KY', DATEADD(day, -180, @today),
        DATEADD(day, -170, @today), DATEADD(day, -185, @today), 'DA_DONG', @vt);
SET @dkCu = SCOPE_IDENTITY();

INSERT INTO dbo.DOT_KHAM (TenDot, LoaiDot, NgayBatDau, NgayKetThuc, ThoiHanXacNhan, TrangThai, ID_NguoiTao)
VALUES (N'Khám định kỳ đợt 2 năm 2026', 'DINH_KY', DATEADD(day, -3, @today),
        DATEADD(day, 14, @today), DATEADD(day, -5, @today), 'DANG_KHAM', @vt);
SET @dkNay = SCOPE_IDENTITY();

INSERT INTO dbo.DOT_KHAM (TenDot, LoaiDot, NgayBatDau, NgayKetThuc, ThoiHanXacNhan, TrangThai, ID_NguoiTao)
VALUES (N'Khám chuyên đề mắt đầu năm 2027', 'DINH_KY', DATEADD(day, 20, @today),
        DATEADD(day, 25, @today), DATEADD(day, 10, @today), 'DA_GUI', @vt);
SET @dkMat = SCOPE_IDENTITY();

INSERT INTO dbo.DOT_KHAM (TenDot, LoaiDot, NgayBatDau, NgayKetThuc, ThoiHanXacNhan, TrangThai, ID_NguoiTao)
VALUES (N'Khám sức khỏe tân học viên 2027', 'DAU_VAO', DATEADD(day, 45, @today),
        DATEADD(day, 50, @today), DATEADD(day, 35, @today), 'NHAP', @vt);
SET @dkNhap = SCOPE_IDENTITY();

/* Lịch lúc 08:00 giờ Việt Nam */
INSERT INTO dbo.LICH_DOT_KHAM (ID_DK, ID_TD, NgayGioKham, NgayGui)
VALUES
    (@dkNay, @td1, DATEADD(hour, 1, CAST(DATEADD(day, -2, @today) AS DATETIME2)), DATEADD(day, -10, @now)),
    (@dkNay, @td2, DATEADD(hour, 1, CAST(DATEADD(day, -1, @today) AS DATETIME2)), DATEADD(day, -10, @now)),
    (@dkMat, @td1, DATEADD(hour, 1, CAST(DATEADD(day, 20, @today) AS DATETIME2)), DATEADD(day, -1, @now)),
    (@dkMat, @td2, DATEADD(hour, 1, CAST(DATEADD(day, 21, @today) AS DATETIME2)), DATEADD(day, -1, @now));

/* Lịch đợt đang khám đã được hai tiểu đoàn xác nhận; lịch khám mắt còn chờ */
DECLARE @lich1 INT = (SELECT ID_LICH FROM dbo.LICH_DOT_KHAM WHERE ID_DK = @dkNay AND ID_TD = @td1);
DECLARE @lich2 INT = (SELECT ID_LICH FROM dbo.LICH_DOT_KHAM WHERE ID_DK = @dkNay AND ID_TD = @td2);
EXEC dbo.usp_XacNhanLichDot @ID_LICH = @lich1, @ID_ND = @qy1;
EXEC dbo.usp_XacNhanLichDot @ID_LICH = @lich2, @ID_ND = @qy2;

/* ----------------------------------------------------------------------------
   3. Phiếu khám: đợt cũ đã duyệt (cho báo cáo), đợt này chờ duyệt và đang khám
   ---------------------------------------------------------------------------- */
-- n: học viên; loai: loại sức khỏe (bằng điểm kém nhất); yeu: chuyên khoa kém nhất
DECLARE @ds TABLE (dk INT, n INT, loai TINYINT, yeu VARCHAR(10), cao DECIMAL(5,1), nang DECIMAL(5,1),
                   tt VARCHAR(15));
INSERT INTO @ds (dk, n, loai, yeu, cao, nang, tt)
SELECT @dkCu, v.n, v.loai, v.yeu, v.cao, v.nang, 'CHO_DUYET'
FROM (VALUES
    (1, 1, 'NOI', 171, 63),    (2, 2, 'MAT', 168, 60),    (3, 1, 'NOI', 175, 68),
    (4, 2, 'RHM', 170, 65),    (5, 3, 'MAT', 166, 55),    (6, 2, 'TMH', 172, 70),
    (7, 1, 'NOI', 169, 61),    (8, 2, 'MAT', 174, 66),    (9, 3, 'NGOAI', 165, 72),
    (10, 1, 'NOI', 178, 69),   (11, 2, 'RHM', 170, 62),   (12, 4, 'MAT', 163, 50),
    (21, 2, 'MAT', 160, 52),   (22, 1, 'NOI', 173, 67),   (23, 3, 'NOI', 167, 74),
    (24, 2, 'TMH', 158, 49),   (25, 1, 'NOI', 176, 71),   (26, 2, 'MAT', 171, 64),
    (27, 3, 'NGOAI', 169, 76), (28, 1, 'NOI', 172, 65),   (29, 2, 'RHM', 168, 59),
    (30, 4, 'NOI', 164, 80),   (31, 1, 'NOI', 175, 66),   (32, 2, 'MAT', 170, 61)
) AS v (n, loai, yeu, cao, nang);

INSERT INTO @ds (dk, n, loai, yeu, cao, nang, tt) VALUES
    (@dkNay, 11, 2, 'RHM', 170.5, 63, 'CHO_DUYET'),
    (@dkNay, 12, 3, 'MAT', 163, 51, 'CHO_DUYET'),
    (@dkNay, 13, 1, 'NOI', 174, 67, 'CHO_DUYET'),
    (@dkNay, 31, 2, 'TMH', 175, 68, 'CHO_DUYET'),
    (@dkNay, 15, 2, 'MAT', 169, 60, 'DANG_KHAM'),
    (@dkNay, 16, NULL, NULL, 172, 66, 'DANG_KHAM'),
    (@dkNay, 33, NULL, NULL, NULL, NULL, 'DANG_KHAM');

INSERT INTO dbo.PHIEU_KHAM (ID_HV, ID_DK, NgayKham, ChieuCao, CanNang, LoaiSucKhoe, KetLuan,
                            ID_BS_KetLuan, TrangThai)
SELECT m.id, d.dk,
       CASE WHEN d.dk = @dkCu THEN DATEADD(day, -175, @today) ELSE DATEADD(day, -2, @today) END,
       d.cao, d.nang,
       CASE WHEN d.tt = 'CHO_DUYET' THEN d.loai END,
       CASE WHEN d.tt = 'CHO_DUYET' THEN
           CASE WHEN d.loai <= 2 THEN N'Đủ sức khỏe học tập, huấn luyện'
                WHEN d.loai = 3 THEN N'Đủ sức khỏe học tập, cần theo dõi thêm'
                ELSE N'Hạn chế huấn luyện cường độ cao, hẹn khám lại' END END,
       CASE WHEN d.tt = 'CHO_DUYET' THEN @bs END,
       d.tt
FROM @ds AS d JOIN @hv AS m ON m.n = d.n;

/* Điểm chuyên khoa: chuyên khoa "yeu" bằng loại, còn lại 1 (hoặc 2 khi loại từ 3) */
INSERT INTO dbo.KET_QUA_CHUYEN_KHOA (ID_PK, MaCK, DiemSo, LyDo, ID_BS)
SELECT p.ID_PK, c.MaCK,
       CASE WHEN c.MaCK = d.yeu THEN d.loai WHEN d.loai >= 3 AND c.MaCK = 'NOI' THEN 2 ELSE 1 END,
       CASE WHEN c.MaCK = d.yeu AND d.loai >= 2 THEN
           CASE d.yeu WHEN 'MAT' THEN N'Cận thị' WHEN 'RHM' THEN N'Sâu răng'
                      WHEN 'TMH' THEN N'Viêm họng mạn' WHEN 'NGOAI' THEN N'Bàn chân bẹt'
                      ELSE N'Huyết áp cần theo dõi' END END,
       @bs
FROM @ds AS d
JOIN @hv AS m ON m.n = d.n
JOIN dbo.PHIEU_KHAM AS p ON p.ID_HV = m.id AND p.ID_DK = d.dk
JOIN dbo.DANH_MUC_CHUYEN_KHOA AS c
  -- phiếu đang khám dở của học viên số 15 mới có hai chuyên khoa
  ON d.tt = 'CHO_DUYET' OR (d.n = 15 AND c.MaCK IN ('MAT', 'NOI'));

INSERT INTO dbo.CHI_TIEU_KHAM (ID_PK, MaCT, GiaTri)
SELECT p.ID_PK, v.ma, v.gt
FROM @ds AS d
JOIN @hv AS m ON m.n = d.n
JOIN dbo.PHIEU_KHAM AS p ON p.ID_HV = m.id AND p.ID_DK = d.dk
CROSS APPLY (VALUES
    ('TL_PHAI_XA', CASE WHEN d.yeu = 'MAT' AND d.loai >= 3 THEN N'5/10' ELSE N'10/10' END),
    ('TL_TRAI_XA', CASE WHEN d.yeu = 'MAT' AND d.loai >= 2 THEN N'7/10' ELSE N'10/10' END),
    ('TL_PHAI_GAN', N'10/10'), ('TL_TRAI_GAN', N'10/10'),
    ('THINH_LUC', N'20'), ('HUYET_AP', N'120/80'), ('MACH', N'72'),
    ('XQ_PHOI', N'Không thấy tổn thương'), ('SA_BUNG', N'Bình thường')
) AS v (ma, gt)
WHERE d.tt = 'CHO_DUYET' OR (d.n = 15 AND v.ma IN ('MACH', 'HUYET_AP'));

/* Chủ nhiệm duyệt các phiếu đợt cũ */
EXEC sp_set_session_context N'ID_ND', @cn;
EXEC sp_set_session_context N'VAI_TRO', N'CHU_NHIEM';
DECLARE @pk INT = 0, @loai TINYINT;
WHILE 1 = 1
BEGIN
    SELECT TOP 1 @pk = ID_PK, @loai = LoaiSucKhoe
    FROM dbo.PHIEU_KHAM WHERE ID_DK = @dkCu AND ID_PK > @pk ORDER BY ID_PK;
    IF @@ROWCOUNT = 0 BREAK;
    EXEC dbo.usp_DuyetPhieuKham @ID_PK = @pk, @ID_CN = @cn, @LoaiSucKhoe = @loai;
END;

/* ----------------------------------------------------------------------------
   4. Lượt khám và đơn thuốc trong sáu tháng gần đây (cho báo cáo nhóm bệnh)
   ---------------------------------------------------------------------------- */
EXEC sp_set_session_context N'ID_ND', @bs;
EXEC sp_set_session_context N'VAI_TRO', N'BAC_SI';

DECLARE @luot TABLE (n INT, ngayTruoc INT, loai VARCHAR(10), nhom NVARCHAR(150),
                     trieuChung NVARCHAR(500), chanDoan NVARCHAR(500));
INSERT INTO @luot (n, ngayTruoc, loai, nhom, trieuChung, chanDoan)
SELECT v.n, v.ngay, 'NGOAI_TRU', k.nhom, k.tc, k.cd
FROM (VALUES
    (1, 170, 'HH'), (3, 163, 'HH'), (21, 158, 'TH'), (5, 150, 'CXK'), (26, 141, 'DL'),
    (7, 132, 'HH'), (28, 125, 'CT'), (9, 118, 'RHM'), (10, 109, 'HH'), (31, 101, 'TH'),
    (12, 95, 'MAT'), (33, 88, 'CXK'), (13, 80, 'HH'), (22, 74, 'DL'), (15, 66, 'CT'),
    (35, 59, 'HH'), (17, 52, 'TH'), (37, 45, 'CXK'), (18, 39, 'HH'), (2, 33, 'RHM'),
    (39, 27, 'HH'), (19, 21, 'CT'), (4, 16, 'DL'), (40, 12, 'HH'), (6, 9, 'TH'),
    (20, 6, 'CXK'), (8, 4, 'HH'), (23, 2, 'HH')
) AS v (n, ngay, ma)
JOIN (VALUES
    ('HH', N'Hô hấp', N'Ho, đau họng', N'Viêm họng cấp'),
    ('TH', N'Tiêu hóa', N'Đau bụng, đầy hơi', N'Rối loạn tiêu hóa'),
    ('CXK', N'Cơ xương khớp', N'Đau lưng sau huấn luyện', N'Căng cơ thắt lưng'),
    ('DL', N'Da liễu', N'Ngứa, nổi mẩn', N'Viêm da dị ứng'),
    ('CT', N'Chấn thương', N'Sưng đau cổ chân', N'Bong gân cổ chân độ 1'),
    ('RHM', N'Răng hàm mặt', N'Đau răng', N'Viêm tủy răng'),
    ('MAT', N'Mắt', N'Đỏ mắt, cộm', N'Viêm kết mạc')
) AS k (ma, nhom, tc, cd) ON k.ma = v.ma;

DECLARE @moi TABLE (idLk INT, idHv INT, nhom NVARCHAR(150), thoiDiem DATETIME2);
INSERT INTO dbo.LUOT_KHAM (ID_HV, ID_BS, ThoiDiem, LoaiKham, TrieuChung, NhomBenh, ChanDoan)
OUTPUT inserted.ID_LK, inserted.ID_HV, inserted.NhomBenh, inserted.ThoiDiem INTO @moi
SELECT m.id, @bs, DATEADD(day, -l.ngayTruoc, @now), l.loai, l.trieuChung, l.nhom, l.chanDoan
FROM @luot AS l JOIN @hv AS m ON m.n = l.n;

DECLARE @thuoc TABLE (nhom NVARCHAR(150), stt TINYINT, ten NVARCHAR(200), hl NVARCHAR(50),
                      lieu NVARCHAR(100), duong NVARCHAR(50), ngay TINYINT);
INSERT INTO @thuoc VALUES
    (N'Hô hấp', 1, N'Paracetamol', N'500mg', N'1 viên x 3 lần/ngày', N'Uống', 3),
    (N'Hô hấp', 2, N'Alpha chymotrypsin', N'4,2mg', N'2 viên x 2 lần/ngày', N'Ngậm', 5),
    (N'Tiêu hóa', 1, N'Omeprazol', N'20mg', N'1 viên trước ăn sáng', N'Uống', 7),
    (N'Cơ xương khớp', 1, N'Ibuprofen', N'400mg', N'1 viên x 2 lần/ngày sau ăn', N'Uống', 5),
    (N'Cơ xương khớp', 2, N'Eperison', N'50mg', N'1 viên x 3 lần/ngày', N'Uống', 5),
    (N'Da liễu', 1, N'Cetirizin', N'10mg', N'1 viên buổi tối', N'Uống', 7),
    (N'Chấn thương', 1, N'Diclofenac gel', N'1%', N'Bôi 3 lần/ngày', N'Bôi ngoài', 7),
    (N'Mắt', 1, N'Natri clorid', N'0,9%', N'Nhỏ 4 lần/ngày', N'Nhỏ mắt', 7);

DECLARE @don TABLE (idDt INT, idLk INT);
INSERT INTO dbo.DON_THUOC (ID_HV, ID_LK, ID_BS, NgayKe, GhiChu)
OUTPUT inserted.ID_DT, inserted.ID_LK INTO @don
SELECT m.idHv, m.idLk, @bs, m.thoiDiem, N'Uống đủ liều, tái khám nếu không đỡ'
FROM @moi AS m WHERE EXISTS (SELECT 1 FROM @thuoc AS t WHERE t.nhom = m.nhom);

INSERT INTO dbo.CHI_TIET_DON_THUOC (ID_DT, STT, TenThuoc, HamLuong, LieuDung, DuongDung, SoNgayDung)
SELECT d.idDt, t.stt, t.ten, t.hl, t.lieu, t.duong, t.ngay
FROM @don AS d JOIN @moi AS m ON m.idLk = d.idLk JOIN @thuoc AS t ON t.nhom = m.nhom;

/* ----------------------------------------------------------------------------
   5. Yêu cầu khám ở đủ các trạng thái
      den: trạng thái cuối; gio: lập cách đây bao nhiêu giờ
   ---------------------------------------------------------------------------- */
DECLARE @yeuCau TABLE (stt INT IDENTITY(1,1), n INT, den VARCHAR(15), gio INT, mucDo VARCHAR(10),
                       trieuChung NVARCHAR(500), nhiet DECIMAL(4,1), mach TINYINT, ha VARCHAR(10),
                       lyDo NVARCHAR(500));
INSERT INTO @yeuCau (n, den, gio, mucDo, trieuChung, nhiet, mach, ha, lyDo) VALUES
    (2,  'DA_GUI',        2,  'KHAN',   N'Sốt cao, đau đầu dữ dội từ sáng', 39.2, 105, '125/80', NULL),
    (3,  'DA_GUI',        5,  'THUONG', N'Đau họng, ho khan 3 ngày', 37.4, 82, '118/75', NULL),
    (21, 'DA_GUI',        1,  'KHAN',   N'Chóng mặt, choáng khi tập thể lực', 36.8, 112, '95/60', NULL),
    (24, 'DA_GUI',        7,  'THUONG', N'Đau bụng âm ỉ, buồn nôn', 37.0, 80, '110/70', NULL),
    (4,  'DA_TIEP_NHAN',  20, 'THUONG', N'Đau vùng thượng vị sau ăn', 36.7, 76, '115/75', NULL),
    (25, 'DA_TIEP_NHAN',  22, 'THUONG', N'Đau gối phải khi chạy', 36.6, 70, '120/80', NULL),
    (5,  'DANG_KHAM',     26, 'THUONG', N'Trẹo cổ chân khi huấn luyện, sưng đau', 36.8, 84, '120/80', NULL),
    (6,  'DANG_KHAM',     30, 'THUONG', N'Nổi mẩn ngứa toàn thân sau bữa tối', 36.9, 88, '118/78', NULL),
    (7,  'DA_CO_KET_QUA', 50, 'THUONG', N'Ho, sổ mũi, đau rát họng', 37.8, 90, '117/76', NULL),
    (22, 'DA_CO_KET_QUA', 74, 'KHAN',   N'Sốt, đau mỏi người', 38.9, 102, '110/70', NULL),
    (8,  'TRA_LAI',       28, 'THUONG', N'Mệt mỏi, ăn kém', NULL, NULL, NULL,
         N'Chưa ghi nhiệt độ và thời gian xuất hiện triệu chứng, đề nghị bổ sung'),
    (23, 'TRA_LAI',       32, 'THUONG', N'Đau đầu', NULL, NULL, NULL,
         N'Đề nghị đo huyết áp trước khi chuyển lên'),
    (9,  'DA_HUY',        96, 'THUONG', N'Đau răng hàm dưới', 36.7, 75, '120/80',
         N'Học viên đã đỡ, đơn vị đề nghị không khám');

DECLARE @i INT = 1, @tong INT = (SELECT COUNT(*) FROM @yeuCau);
DECLARE @n INT, @den VARCHAR(15), @gio INT, @mucDo VARCHAR(10), @tc NVARCHAR(500),
        @nhiet DECIMAL(4,1), @mach TINYINT, @ha VARCHAR(10), @lyDo NVARCHAR(500);
DECLARE @idHv INT, @qy INT, @td INT, @yc INT, @lk INT;

WHILE @i <= @tong
BEGIN
    SELECT @n = n, @den = den, @gio = gio, @mucDo = mucDo, @tc = trieuChung, @nhiet = nhiet,
           @mach = mach, @ha = ha, @lyDo = lyDo
    FROM @yeuCau WHERE stt = @i;
    SELECT @idHv = id FROM @hv WHERE n = @n;
    SET @qy = CASE WHEN @n <= 20 THEN @qy1 ELSE @qy2 END;
    SET @td = CASE WHEN @n <= 20 THEN @td1 ELSE @td2 END;

    -- Quân y tiểu đoàn lập yêu cầu
    EXEC sp_set_session_context N'ID_ND', @qy;
    EXEC sp_set_session_context N'VAI_TRO', N'QUAN_Y_TD';
    EXEC sp_set_session_context N'ID_TD', @td;
    EXEC dbo.usp_TaoYeuCauKham @ID_NguoiLap = @qy, @ID_HV = @idHv, @TrieuChung = @tc, @MucDo = @mucDo,
         @NhietDo = @nhiet, @Mach = @mach, @HuyetAp = @ha, @ID_YC = @yc OUTPUT;
    IF @den = 'DA_HUY'
        EXEC dbo.usp_CapNhatTrangThaiYeuCau @ID_YC = @yc, @TrangThaiMoi = 'DA_HUY', @ID_ND = @qy, @LyDo = @lyDo;

    -- Bác sĩ xử lý
    EXEC sp_set_session_context N'ID_ND', @bs;
    EXEC sp_set_session_context N'VAI_TRO', N'BAC_SI';
    EXEC sp_set_session_context N'ID_TD', NULL;
    IF @den = 'TRA_LAI'
        EXEC dbo.usp_CapNhatTrangThaiYeuCau @ID_YC = @yc, @TrangThaiMoi = 'TRA_LAI', @ID_ND = @bs, @LyDo = @lyDo;
    IF @den IN ('DA_TIEP_NHAN', 'DANG_KHAM', 'DA_CO_KET_QUA')
        EXEC dbo.usp_CapNhatTrangThaiYeuCau @ID_YC = @yc, @TrangThaiMoi = 'DA_TIEP_NHAN', @ID_ND = @bs;
    IF @den IN ('DANG_KHAM', 'DA_CO_KET_QUA')
        EXEC dbo.usp_CapNhatTrangThaiYeuCau @ID_YC = @yc, @TrangThaiMoi = 'DANG_KHAM', @ID_ND = @bs;

    -- Học viên số 5 đang khám nhưng chưa ghi lượt khám; số 6 đã ghi, chờ trả kết quả
    IF @n = 6 OR @den = 'DA_CO_KET_QUA'
    BEGIN
        INSERT INTO dbo.LUOT_KHAM (ID_HV, ID_YC, ID_BS, ThoiDiem, LoaiKham, TrieuChung, NhomBenh, ChanDoan)
        VALUES (@idHv, @yc, @bs, DATEADD(hour, 1 - @gio, @now), 'NGOAI_TRU', @tc,
                CASE WHEN @n = 6 THEN N'Da liễu' ELSE N'Hô hấp' END,
                CASE @n WHEN 6 THEN N'Mề đay cấp nghi do hải sản'
                        WHEN 7 THEN N'Viêm mũi họng cấp' ELSE N'Cúm mùa' END);
        SET @lk = SCOPE_IDENTITY();

        INSERT INTO dbo.DON_THUOC (ID_HV, ID_LK, ID_BS, NgayKe, GhiChu)
        VALUES (@idHv, @lk, @bs, DATEADD(hour, 1 - @gio, @now), N'Nghỉ ngơi, uống nhiều nước');
        INSERT INTO dbo.CHI_TIET_DON_THUOC (ID_DT, STT, TenThuoc, HamLuong, LieuDung, DuongDung, SoNgayDung)
        SELECT SCOPE_IDENTITY(), stt, ten, hl, lieu, duong, ngay
        FROM @thuoc WHERE nhom = CASE WHEN @n = 6 THEN N'Da liễu' ELSE N'Hô hấp' END;
    END;

    IF @den = 'DA_CO_KET_QUA'
    BEGIN
        DECLARE @ketLuan NVARCHAR(500) = CASE WHEN @n = 7 THEN N'Viêm mũi họng cấp, điều trị tại đơn vị'
                                              ELSE N'Cúm mùa, cách ly theo dõi 5 ngày' END;
        DECLARE @theoDoi BIT = CASE WHEN @n = 7 THEN 0 ELSE 1 END;
        EXEC dbo.usp_TraKetQuaTomTat @ID_YC = @yc, @ID_BS = @bs, @KetLuanChung = @ketLuan,
             @LoiDan = N'Tạm miễn huấn luyện ngoài trời 3 ngày', @CanTheoDoi = @theoDoi,
             @CanChuyenTuyen = 0, @ID_LK = @lk;
    END;

    -- Lùi thời điểm để hàng đợi và diễn biến trông như phát sinh trong mấy ngày qua
    UPDATE dbo.YEU_CAU_KHAM SET NgayTao = DATEADD(hour, -@gio, NgayTao) WHERE ID_YC = @yc;
    UPDATE dbo.LICH_SU_YEU_CAU SET ThoiDiem = DATEADD(hour, -@gio, ThoiDiem) WHERE ID_YC = @yc;
    SET @i += 1;
END;

COMMIT TRANSACTION;
GO
