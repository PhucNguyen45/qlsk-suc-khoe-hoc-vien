/* ============================================================================
   Dữ liệu giả lập về hoạt động của Bệnh xá: đợt khám, lịch, phiếu khám, yêu cầu khám,
   lượt khám, đơn thuốc, bệnh án, diễn biến, chuyển tuyến và nhật ký. Chạy sau 0001, 0002.

   - Các mốc thời gian tính lùi từ lúc nạp. DATETIME2 lưu theo UTC (01:00 là 08:00 giờ Việt Nam).
   - Ghi thẳng vào bảng (không gọi thủ tục) để lịch sử và nhật ký mang đúng thời điểm quá khứ.
   - Cột chỉ để trống khi nghiệp vụ chưa có giá trị (ví dụ ngày ra viện của ca đang điều trị).
   - Học viên có số thứ tự 1–40 trùng với ID_HV do 0001 tạo.
   RLS lọc cả sa nên phải đặt SESSION_CONTEXT trước khi đọc, ghi các bảng theo tiểu đoàn.
   ============================================================================ */
USE QL_SucKhoe_HocVien;
GO
SET NOCOUNT ON;
SET XACT_ABORT ON;

BEGIN TRANSACTION;

EXEC sp_set_session_context N'ID_ND', 1;
EXEC sp_set_session_context N'VAI_TRO', N'VAN_THU';

IF (SELECT COUNT(*) FROM dbo.HOC_VIEN) <> 40
    THROW 51001, N'Cần đúng 40 học viên do 0001_seed_demo tạo.', 1;

DECLARE @now DATETIME2 = SYSDATETIME();
DECLARE @today DATE = CAST(SYSDATETIME() AS DATE);
DECLARE @homNay DATETIME2 = CAST(@today AS DATETIME2);  -- 07:00 giờ Việt Nam
DECLARE @vt INT = 1, @bs INT = 2, @cn INT = 3, @qy1 INT = 5, @qy2 INT = 6;

/* Nhật ký gom lại, cuối file mới ghi theo thứ tự thời gian */
DECLARE @nk TABLE (luc DATETIME2, nd INT, hd NVARCHAR(40), bang NVARCHAR(50), khoa INT,
                   lydo NVARCHAR(500), ct NVARCHAR(1000));

/* ----------------------------------------------------------------------------
   1. Đợt khám (đã đóng, đang khám, đã gửi lịch, nháp) và lịch theo tiểu đoàn
   ---------------------------------------------------------------------------- */
INSERT INTO dbo.DOT_KHAM (TenDot, LoaiDot, NgayBatDau, NgayKetThuc, ThoiHanXacNhan, TrangThai, ID_NguoiTao)
VALUES
    (N'Khám sức khỏe định kỳ 6 tháng đầu năm', 'DINH_KY', DATEADD(day, -180, @today),
     DATEADD(day, -170, @today), DATEADD(day, -186, @today), 'DA_DONG', @vt),
    (N'Khám sức khỏe định kỳ 6 tháng cuối năm', 'DINH_KY', DATEADD(day, -5, @today),
     DATEADD(day, 12, @today), DATEADD(day, -8, @today), 'DANG_KHAM', @vt),
    (N'Khám chuyên đề mắt', 'DINH_KY', DATEADD(day, 20, @today),
     DATEADD(day, 25, @today), DATEADD(day, 10, @today), 'DA_GUI', @vt),
    (N'Khám sức khỏe tân học viên', 'DAU_VAO', DATEADD(day, 45, @today),
     DATEADD(day, 50, @today), DATEADD(day, 35, @today), 'NHAP', @vt);

DECLARE @dkCu INT = (SELECT ID_DK FROM dbo.DOT_KHAM WHERE TrangThai = 'DA_DONG');
DECLARE @dkNay INT = (SELECT ID_DK FROM dbo.DOT_KHAM WHERE TrangThai = 'DANG_KHAM');
DECLARE @dkMat INT = (SELECT ID_DK FROM dbo.DOT_KHAM WHERE TrangThai = 'DA_GUI');

INSERT INTO @nk
SELECT DATEADD(day, CASE TrangThai WHEN 'DA_DONG' THEN -195 WHEN 'DANG_KHAM' THEN -15
                         WHEN 'DA_GUI' THEN -3 ELSE -1 END, @homNay),
       @vt, N'THEM', N'DOT_KHAM', ID_DK, NULL, TenDot
FROM dbo.DOT_KHAM;

-- xn: số ngày sau khi gửi thì tiểu đoàn xác nhận (NULL: còn chờ)
DECLARE @lich TABLE (dk INT, td INT, ngayKham INT, ngayGui INT, xn INT);
INSERT INTO @lich VALUES
    (@dkCu, 1, -180, -192, 1), (@dkCu, 2, -178, -192, 2),
    (@dkNay, 1, -5, -14, 1),   (@dkNay, 2, -4, -14, 2),
    (@dkMat, 1, 20, -2, NULL), (@dkMat, 2, 21, -2, 1);

INSERT INTO dbo.LICH_DOT_KHAM (ID_DK, ID_TD, NgayGioKham, TrangThaiXacNhan, NgayGui, NgayXacNhan, ID_NguoiXacNhan)
SELECT dk, td,
       DATEADD(hour, 1, DATEADD(day, ngayKham, @homNay)),
       CASE WHEN xn IS NULL THEN 'CHO_XAC_NHAN' ELSE 'DA_XAC_NHAN' END,
       DATEADD(hour, 2, DATEADD(day, ngayGui, @homNay)),
       DATEADD(hour, 3, DATEADD(day, ngayGui + xn, @homNay)),
       CASE WHEN xn IS NOT NULL THEN CASE td WHEN 1 THEN @qy1 ELSE @qy2 END END
FROM @lich;

INSERT INTO @nk
SELECT NgayXacNhan, ID_NguoiXacNhan, N'XAC_NHAN_LICH', N'LICH_DOT_KHAM', ID_LICH, NULL,
       N'Xác nhận lịch khám của tiểu đoàn'
FROM dbo.LICH_DOT_KHAM WHERE TrangThaiXacNhan = 'DA_XAC_NHAN';

/* ----------------------------------------------------------------------------
   2. Phiếu khám định kỳ
   ---------------------------------------------------------------------------- */
-- Thể trạng của từng học viên; loai = điểm của chuyên khoa kém nhất (ck)
DECLARE @tt TABLE (n INT PRIMARY KEY, cao DECIMAL(5,1), nang DECIMAL(5,1), loai TINYINT,
                   ck VARCHAR(10), ha VARCHAR(10), mach TINYINT);
INSERT INTO @tt VALUES
    (1, 171, 63, 1, 'NOI', '118/76', 72),   (2, 168, 60, 2, 'MAT', '115/75', 70),
    (3, 175, 68, 1, 'NOI', '120/78', 68),   (4, 170, 65, 2, 'RHM', '117/74', 76),
    (5, 166, 55, 3, 'MAT', '110/70', 74),   (6, 172, 70, 2, 'TMH', '122/80', 78),
    (7, 169, 61, 1, 'NOI', '116/72', 71),   (8, 174, 66, 2, 'MAT', '118/78', 69),
    (9, 165, 72, 3, 'NGOAI', '128/82', 80), (10, 178, 69, 1, 'NOI', '119/75', 66),
    (11, 170, 62, 2, 'RHM', '114/72', 73),  (12, 163, 47, 3, 'NOI', '102/66', 82),
    (13, 174, 67, 1, 'NOI', '120/80', 70),  (14, 168, 64, 2, 'MAT', '121/79', 75),
    (15, 169, 60, 2, 'MAT', '116/74', 72),  (16, 172, 66, 1, 'NOI', '118/76', 69),
    (17, 167, 59, 2, 'TMH', '112/71', 74),  (18, 173, 78, 3, 'NOI', '142/92', 88),
    (19, 170, 63, 1, 'NOI', '117/75', 71),  (20, 176, 70, 2, 'RHM', '123/79', 68),
    (21, 160, 52, 2, 'MAT', '108/68', 78),  (22, 173, 67, 1, 'NOI', '119/77', 70),
    (23, 167, 74, 3, 'NOI', '135/87', 84),  (24, 158, 49, 2, 'TMH', '106/66', 79),
    (25, 176, 71, 1, 'NOI', '121/78', 67),  (26, 171, 64, 2, 'MAT', '116/73', 72),
    (27, 169, 76, 3, 'NGOAI', '126/84', 81), (28, 172, 65, 1, 'NOI', '118/76', 70),
    (29, 168, 59, 2, 'RHM', '113/72', 73),  (30, 164, 74, 3, 'NOI', '138/88', 86),
    (31, 175, 66, 1, 'NOI', '117/74', 68),  (32, 170, 61, 2, 'MAT', '115/75', 71),
    (33, 171, 65, 1, 'NOI', '120/80', 72),  (34, 177, 72, 2, 'TMH', '122/78', 69),
    (35, 157, 48, 2, 'RHM', '104/67', 77),  (36, 169, 63, 1, 'NOI', '116/74', 70),
    (37, 173, 69, 2, 'MAT', '119/77', 73),  (38, 166, 58, 1, 'NOI', '114/73', 75),
    (39, 175, 67, 2, 'NGOAI', '121/80', 68), (40, 170, 64, 1, 'NOI', '118/75', 71);

-- Nhận xét khi chuyên khoa đạt điểm 1, và phát hiện khi là chuyên khoa kém nhất
DECLARE @ck TABLE (ma VARCHAR(10) PRIMARY KEY, thuong NVARCHAR(200), kem NVARCHAR(200));
INSERT INTO @ck VALUES
    ('MAT',   N'Thị lực tốt, không bệnh lý mắt',            N'Cận thị, đã đeo kính phù hợp'),
    ('TMH',   N'Tai, mũi, họng bình thường',                N'Viêm họng mạn, thính lực còn tốt'),
    ('NOI',   N'Tim phổi bình thường, không bệnh mạn tính', N'Cần theo dõi huyết áp và thể trạng'),
    ('NGOAI', N'Cơ xương khớp bình thường',                 N'Bàn chân bẹt độ nhẹ'),
    ('RHM',   N'Răng lợi khỏe',                             N'Sâu răng, đã hẹn trám'),
    ('XN',    N'Công thức máu, nước tiểu trong giới hạn',   N'Cần xét nghiệm lại'),
    ('XQ',    N'Tim phổi không thấy tổn thương',            N'Cần chụp lại'),
    ('SA',    N'Gan, mật, thận bình thường',                N'Cần siêu âm lại');

-- Đợt đang chạy: truoc = số ngày trước hôm nay đã khám
DECLARE @p TABLE (dk INT, n INT, tt VARCHAR(15), truoc INT);
INSERT INTO @p
SELECT @dkCu, n, 'DA_DUYET', CASE WHEN n <= 20 THEN 180 ELSE 178 END FROM @tt;
INSERT INTO @p VALUES
    (@dkNay, 1, 'DA_DUYET', 5), (@dkNay, 2, 'DA_DUYET', 5), (@dkNay, 4, 'DA_DUYET', 5),
    (@dkNay, 5, 'DA_DUYET', 5), (@dkNay, 6, 'DA_DUYET', 4), (@dkNay, 8, 'DA_DUYET', 4),
    (@dkNay, 9, 'DA_DUYET', 4), (@dkNay, 10, 'DA_DUYET', 4),
    (@dkNay, 21, 'DA_DUYET', 4), (@dkNay, 22, 'DA_DUYET', 4), (@dkNay, 23, 'DA_DUYET', 4),
    (@dkNay, 11, 'CHO_DUYET', 2), (@dkNay, 12, 'CHO_DUYET', 2), (@dkNay, 13, 'CHO_DUYET', 2),
    (@dkNay, 31, 'CHO_DUYET', 1), (@dkNay, 14, 'TRA_LAI', 3),
    (@dkNay, 15, 'DANG_KHAM', 1), (@dkNay, 32, 'DANG_KHAM', 1);

INSERT INTO dbo.PHIEU_KHAM (ID_HV, ID_DK, NgayKham, ChieuCao, CanNang, LoaiSucKhoe, KetLuan,
                            ID_BS_KetLuan, ID_CN_Duyet, NgayDuyet, TrangThai)
SELECT p.n, p.dk, DATEADD(day, -p.truoc, @today), t.cao,
       t.nang - CASE WHEN p.dk = @dkCu THEN p.n % 3 ELSE 0 END,
       CASE WHEN p.tt <> 'DANG_KHAM' THEN t.loai END,
       CASE WHEN p.tt <> 'DANG_KHAM' THEN
           CASE t.loai WHEN 1 THEN N'Sức khỏe tốt, đủ điều kiện học tập và huấn luyện'
                       WHEN 2 THEN N'Đủ sức khỏe học tập, huấn luyện'
                       ELSE N'Đủ sức khỏe học tập, cần theo dõi thêm' END END,
       CASE WHEN p.tt <> 'DANG_KHAM' THEN @bs END,
       CASE WHEN p.tt = 'DA_DUYET' THEN @cn END,
       CASE WHEN p.tt = 'DA_DUYET' THEN
           DATEADD(hour, 9, DATEADD(day, -p.truoc + CASE WHEN p.dk = @dkCu THEN 5 ELSE 2 END, @homNay)) END,
       p.tt
FROM @p AS p JOIN @tt AS t ON t.n = p.n
ORDER BY p.dk, p.truoc DESC, p.n;

-- Phiếu đang khám dở mới có ba chuyên khoa lâm sàng đầu
INSERT INTO dbo.KET_QUA_CHUYEN_KHOA (ID_PK, MaCK, DiemSo, LyDo, ID_BS)
SELECT pk.ID_PK, c.ma,
       CASE WHEN c.ma = t.ck THEN t.loai ELSE 1 END,
       CASE WHEN c.ma = t.ck AND t.loai > 1 THEN c.kem ELSE c.thuong END,
       @bs
FROM dbo.PHIEU_KHAM AS pk
JOIN @tt AS t ON t.n = pk.ID_HV
JOIN @ck AS c ON pk.TrangThai <> 'DANG_KHAM' OR c.ma IN ('MAT', 'NOI', 'TMH');

INSERT INTO dbo.CHI_TIEU_KHAM (ID_PK, MaCT, GiaTri)
SELECT pk.ID_PK, v.ma, v.gt
FROM dbo.PHIEU_KHAM AS pk
JOIN @tt AS t ON t.n = pk.ID_HV
CROSS APPLY (VALUES
    ('TL_PHAI_XA', CASE WHEN t.ck = 'MAT' AND t.loai >= 3 THEN N'6/10'
                        WHEN t.ck = 'MAT' THEN N'8/10' ELSE N'10/10' END),
    ('TL_TRAI_XA', CASE WHEN t.ck = 'MAT' AND t.loai >= 3 THEN N'5/10'
                        WHEN t.ck = 'MAT' THEN N'8/10' ELSE N'10/10' END),
    ('TL_PHAI_GAN', N'10/10'), ('TL_TRAI_GAN', N'10/10'),
    ('THINH_LUC', CASE WHEN t.ck = 'TMH' THEN N'25' ELSE N'15' END),
    ('HUYET_AP', CAST(t.ha AS NVARCHAR(10))),
    ('MACH', CAST(t.mach AS NVARCHAR(10))),
    ('XQ_PHOI', N'Không thấy tổn thương'),
    ('SA_BUNG', N'Bình thường')
) AS v (ma, gt)
WHERE pk.TrangThai <> 'DANG_KHAM' OR v.ma IN ('TL_PHAI_XA', 'TL_TRAI_XA', 'HUYET_AP', 'MACH', 'THINH_LUC');

INSERT INTO @nk
SELECT NgayDuyet, @cn, N'DUYET_PHIEU', N'PHIEU_KHAM', ID_PK, NULL, N'Duyệt kết luận phân loại sức khỏe'
FROM dbo.PHIEU_KHAM WHERE TrangThai = 'DA_DUYET';
INSERT INTO @nk
SELECT DATEADD(hour, 3, DATEADD(day, -1, @homNay)), @cn, N'TRA_LAI_PHIEU', N'PHIEU_KHAM', ID_PK,
       N'Đề nghị đo lại thị lực và ghi rõ độ kính đang đeo', N'Trả phiếu về bác sĩ'
FROM dbo.PHIEU_KHAM WHERE TrangThai = 'TRA_LAI';

/* ----------------------------------------------------------------------------
   3. Yêu cầu khám của tiểu đoàn, lượt khám, đơn thuốc và kết quả tóm tắt
   ---------------------------------------------------------------------------- */
-- Mẫu bệnh theo mã: dùng chung cho yêu cầu, lượt khám và kết quả tóm tắt
DECLARE @b TABLE (ma VARCHAR(10) PRIMARY KEY, nhom NVARCHAR(150), tc NVARCHAR(500),
                  cd NVARCHAR(500), dan NVARCHAR(500), nhiet DECIMAL(4,1));
INSERT INTO @b VALUES
    ('HH',  N'Hô hấp', N'Ho, đau rát họng, sổ mũi', N'Viêm họng cấp',
     N'Uống nhiều nước ấm, tái khám nếu sốt trên 38,5 độ', 37.6),
    ('TH',  N'Tiêu hóa', N'Đau bụng, đi ngoài phân lỏng', N'Rối loạn tiêu hóa',
     N'Ăn chín uống sôi, bù nước điện giải', 37.2),
    ('CXK', N'Cơ xương khớp', N'Đau lưng sau huấn luyện thể lực', N'Căng cơ thắt lưng',
     N'Tạm miễn mang vác nặng 5 ngày', 36.7),
    ('DL',  N'Da liễu', N'Ngứa, nổi mẩn ở tay và lưng', N'Viêm da dị ứng',
     N'Tránh tiếp xúc dị nguyên, không gãi', 36.8),
    ('CT',  N'Chấn thương', N'Sưng đau cổ chân khi chạy', N'Bong gân cổ chân độ 1',
     N'Chườm lạnh, tạm miễn chạy 7 ngày', 36.8),
    ('RHM', N'Răng hàm mặt', N'Đau nhức răng hàm dưới', N'Viêm tủy răng',
     N'Hẹn điều trị tủy sau 3 ngày', 36.9),
    ('MAT', N'Mắt', N'Đỏ mắt, cộm, chảy nước mắt', N'Viêm kết mạc',
     N'Không dụi mắt, dùng khăn riêng', 36.7),
    ('CUM', N'Truyền nhiễm', N'Sốt, đau mỏi người, ho', N'Cúm mùa',
     N'Cách ly theo dõi 5 ngày tại đơn vị', 38.8);

DECLARE @thuoc TABLE (ma VARCHAR(10), stt TINYINT, ten NVARCHAR(200), hl NVARCHAR(50),
                      lieu NVARCHAR(100), duong NVARCHAR(50), ngay TINYINT);
INSERT INTO @thuoc VALUES
    ('HH', 1, N'Paracetamol', N'500mg', N'1 viên x 3 lần/ngày', N'Uống', 3),
    ('HH', 2, N'Alpha chymotrypsin', N'4,2mg', N'2 viên x 2 lần/ngày', N'Ngậm', 5),
    ('TH', 1, N'Oresol', N'27,9g', N'1 gói pha 1 lít, uống theo nhu cầu', N'Uống', 3),
    ('TH', 2, N'Berberin', N'100mg', N'4 viên x 2 lần/ngày', N'Uống', 5),
    ('CXK', 1, N'Paracetamol', N'500mg', N'1 viên x 3 lần/ngày sau ăn', N'Uống', 5),
    ('CXK', 2, N'Eperison', N'50mg', N'1 viên x 3 lần/ngày', N'Uống', 5),
    ('DL', 1, N'Cetirizin', N'10mg', N'1 viên buổi tối', N'Uống', 7),
    ('CT', 1, N'Diclofenac gel', N'1%', N'Bôi 3 lần/ngày', N'Bôi ngoài', 7),
    ('RHM', 1, N'Paracetamol', N'500mg', N'1 viên khi đau, cách nhau 6 giờ', N'Uống', 3),
    ('RHM', 2, N'Metronidazol', N'250mg', N'2 viên x 2 lần/ngày', N'Uống', 5),
    ('MAT', 1, N'Natri clorid', N'0,9%', N'Nhỏ 4 lần/ngày', N'Nhỏ mắt', 7),
    ('CUM', 1, N'Paracetamol', N'500mg', N'1 viên khi sốt trên 38,5 độ', N'Uống', 5),
    ('CUM', 2, N'Vitamin C', N'500mg', N'1 viên/ngày', N'Uống', 7);

/* Mỗi dòng một yêu cầu. ngay: lập cách đây mấy ngày (buổi sáng); gio: cách đây mấy giờ.
   den: trạng thái hiện tại; nt = 1: nhập viện (bệnh án tạo ở mục 4). */
DECLARE @yc TABLE (n INT, ngay INT, gio INT, ma VARCHAR(10), den VARCHAR(15), mucDo VARCHAR(10),
                   nt BIT, tc NVARCHAR(500), cd NVARCHAR(500), lyDo NVARCHAR(500));

-- Đã khám xong trong sáu tháng qua
INSERT INTO @yc (n, ngay, ma, den, mucDo, nt)
SELECT v.n, v.ngay, v.ma, 'DA_CO_KET_QUA', 'THUONG', 0
FROM (VALUES
    (1, 170, 'HH'), (3, 163, 'HH'), (21, 158, 'TH'), (5, 150, 'CXK'), (26, 141, 'DL'),
    (7, 132, 'HH'), (28, 125, 'CT'), (9, 118, 'RHM'), (10, 109, 'HH'), (31, 101, 'TH'),
    (12, 95, 'MAT'), (33, 88, 'CXK'), (13, 80, 'HH'), (22, 74, 'DL'), (15, 66, 'CT'),
    (35, 59, 'HH'), (17, 52, 'TH'), (37, 45, 'CXK'), (18, 39, 'HH'), (2, 33, 'RHM'),
    (39, 27, 'HH'), (14, 21, 'CT'), (4, 16, 'DL'), (40, 12, 'HH'), (6, 9, 'TH'),
    (36, 6, 'CXK'), (8, 4, 'HH'), (23, 3, 'CUM'), (38, 2, 'CUM'),
    -- Cụm bệnh tiêu hóa ở Tiểu đoàn 1 trong ba ngày gần nhất
    (16, 2, 'TH'), (17, 2, 'TH'), (18, 1, 'TH'), (19, 1, 'TH'), (20, 1, 'TH')
) AS v (n, ngay, ma);

-- Các ca nhập viện
INSERT INTO @yc (n, ngay, ma, den, mucDo, nt, tc, cd) VALUES
    (30, 12, 'TH',  'DA_CO_KET_QUA', 'KHAN',   1, N'Đau hố chậu phải tăng dần, buồn nôn', N'Theo dõi viêm ruột thừa'),
    (11, 20, 'CUM', 'DA_CO_KET_QUA', 'KHAN',   1, N'Sốt cao liên tục, phát ban dưới da', N'Sốt xuất huyết Dengue'),
    (25, 6,  'CXK', 'DA_CO_KET_QUA', 'THUONG', 1, N'Sưng đau gối trái, hạn chế gấp duỗi', N'Tràn dịch khớp gối trái'),
    (3,  4,  'HH',  'DA_CO_KET_QUA', 'KHAN',   1, N'Sốt cao 39 độ, ho nhiều, đau ngực', N'Viêm phổi thùy dưới phải'),
    (27, 3,  'CT',  'DA_CO_KET_QUA', 'KHAN',   1, N'Ngã khi vượt vật cản, đau chói cẳng tay phải', N'Gãy kín đầu dưới xương quay phải'),
    (7,  2,  'TH',  'DA_CO_KET_QUA', 'THUONG', 1, N'Đau bụng, tiêu chảy nhiều lần, mệt lả', N'Nhiễm khuẩn đường ruột');

-- Đang chờ xử lý ở các trạng thái
INSERT INTO @yc (n, gio, ma, den, mucDo, nt, tc, cd, lyDo) VALUES
    (2,  2,  'CUM', 'DA_GUI',       'KHAN',   0, N'Sốt cao, đau đầu dữ dội từ sáng', NULL, NULL),
    (21, 1,  'HH',  'DA_GUI',       'KHAN',   0, N'Khó thở nhẹ, choáng khi tập thể lực', NULL, NULL),
    (29, 30, 'RHM', 'DA_GUI',       'THUONG', 0, NULL, NULL, NULL),
    (24, 3,  'TH',  'DA_GUI',       'THUONG', 0, N'Đau bụng âm ỉ, buồn nôn', NULL, NULL),
    (4,  20, 'TH',  'DA_TIEP_NHAN', 'THUONG', 0, N'Đau vùng thượng vị sau ăn', NULL, NULL),
    (34, 22, 'CXK', 'DA_TIEP_NHAN', 'THUONG', 0, N'Đau gối phải khi chạy', NULL, NULL),
    (5,  5,  'CT',  'DANG_KHAM',    'THUONG', 0, NULL, NULL, NULL),
    (6,  6,  'DL',  'DANG_KHAM',    'THUONG', 0, N'Nổi mẩn ngứa toàn thân sau bữa tối', N'Mề đay cấp nghi do hải sản', NULL),
    (8,  28, 'HH',  'TRA_LAI',      'THUONG', 0, N'Mệt mỏi, ăn kém, ho', NULL,
     N'Đề nghị ghi rõ các thuốc học viên đã tự dùng'),
    (33, 32, 'MAT', 'TRA_LAI',      'THUONG', 0, NULL, NULL,
     N'Đề nghị bổ sung thời điểm bắt đầu đỏ mắt'),
    (9,  96, 'RHM', 'DA_HUY',       'THUONG', 0, NULL, NULL,
     N'Học viên đã đỡ, đơn vị đề nghị không khám');

DECLARE @n INT, @ma VARCHAR(10), @den VARCHAR(15), @mucDo VARCHAR(10), @nt BIT,
        @tc NVARCHAR(500), @cd NVARCHAR(500), @lyDo NVARCHAR(500), @lyDoNgay INT,
        @tao DATETIME2, @qy INT, @td INT, @idYc INT, @idLk INT,
        @nhom NVARCHAR(150), @dan NVARCHAR(500), @nhiet DECIMAL(4,1), @coLuot BIT;

-- Duyệt theo thứ tự thời gian để mã tăng dần theo ngày
DECLARE cYc CURSOR LOCAL FAST_FORWARD FOR
    SELECT y.n, y.ma, y.den, y.mucDo, y.nt, ISNULL(y.tc, b.tc), ISNULL(y.cd, b.cd), y.lyDo, b.nhom,
           b.dan, b.nhiet,
           CASE WHEN y.ngay IS NOT NULL
                THEN DATEADD(minute, 30 + y.n * 7, DATEADD(day, -y.ngay, @homNay))
                ELSE DATEADD(hour, -y.gio, @now) END
    FROM @yc AS y JOIN @b AS b ON b.ma = y.ma
    ORDER BY 12, y.n;
OPEN cYc;
FETCH NEXT FROM cYc INTO @n, @ma, @den, @mucDo, @nt, @tc, @cd, @lyDo, @nhom, @dan, @nhiet, @tao;
WHILE @@FETCH_STATUS = 0
BEGIN
    SET @td = CASE WHEN @n <= 20 THEN 1 ELSE 2 END;
    SET @qy = CASE @td WHEN 1 THEN @qy1 ELSE @qy2 END;

    INSERT INTO dbo.YEU_CAU_KHAM (ID_HV, ID_TD, ID_NguoiLap, NgayTao, NgayBatDauTrieuChung, TrieuChung,
        NhietDo, Mach, HuyetAp, TienSuBoSung, MucDo, TrangThai, LyDoTraLai, LyDoHuy, ID_NguoiTiepNhan)
    SELECT @n, @td, @qy, @tao, CAST(DATEADD(day, -(@n % 3), @tao) AS DATE), @tc,
           @nhiet, t.mach + CASE WHEN @nhiet >= 38 THEN 18 ELSE 4 END, t.ha,
           CASE WHEN h.DiUng <> N'Không' THEN N'Dị ứng ' + h.DiUng
                WHEN @n % 4 = 0 THEN N'Đã tự uống thuốc hạ sốt, giảm đau tại đơn vị'
                ELSE N'Chưa ghi nhận bệnh mạn tính' END,
           @mucDo, @den,
           CASE WHEN @den = 'TRA_LAI' THEN @lyDo END,
           CASE WHEN @den = 'DA_HUY' THEN @lyDo END,
           CASE WHEN @den NOT IN ('DA_GUI', 'DA_HUY') THEN @bs END
    FROM @tt AS t JOIN dbo.HOC_VIEN AS h ON h.ID_HV = t.n WHERE t.n = @n;
    SET @idYc = SCOPE_IDENTITY();

    INSERT INTO dbo.LICH_SU_YEU_CAU (ID_YC, TrangThaiCu, TrangThaiMoi, ThoiDiem, ID_ND)
    VALUES (@idYc, NULL, 'DA_GUI', @tao, @qy);
    INSERT INTO @nk VALUES (@tao, @qy, N'THEM_YEU_CAU', N'YEU_CAU_KHAM', @idYc, NULL, @tc);

    IF @den = 'DA_HUY'
    BEGIN
        INSERT INTO dbo.LICH_SU_YEU_CAU VALUES (@idYc, 'DA_GUI', 'DA_HUY', DATEADD(hour, 2, @tao), @qy);
        INSERT INTO @nk VALUES (DATEADD(hour, 2, @tao), @qy, N'CAP_NHAT_YEU_CAU', N'YEU_CAU_KHAM', @idYc,
                                @lyDo, N'Hủy yêu cầu');
    END;
    IF @den = 'TRA_LAI'
    BEGIN
        INSERT INTO dbo.LICH_SU_YEU_CAU VALUES (@idYc, 'DA_GUI', 'TRA_LAI', DATEADD(minute, 40, @tao), @bs);
        INSERT INTO @nk VALUES (DATEADD(minute, 40, @tao), @bs, N'CAP_NHAT_YEU_CAU', N'YEU_CAU_KHAM', @idYc,
                                @lyDo, N'Trả lại yêu cầu');
    END;
    IF @den IN ('DA_TIEP_NHAN', 'DANG_KHAM', 'DA_CO_KET_QUA')
    BEGIN
        INSERT INTO dbo.LICH_SU_YEU_CAU VALUES (@idYc, 'DA_GUI', 'DA_TIEP_NHAN', DATEADD(minute, 15, @tao), @bs);
        INSERT INTO @nk VALUES (DATEADD(minute, 15, @tao), @bs, N'CAP_NHAT_YEU_CAU', N'YEU_CAU_KHAM', @idYc,
                                NULL, N'Tiếp nhận yêu cầu');
    END;
    IF @den IN ('DANG_KHAM', 'DA_CO_KET_QUA')
        INSERT INTO dbo.LICH_SU_YEU_CAU VALUES (@idYc, 'DA_TIEP_NHAN', 'DANG_KHAM', DATEADD(minute, 25, @tao), @bs);

    -- Học viên số 5 đang được khám, chưa ghi kết quả; số 6 đã ghi, chờ trả kết quả
    SET @coLuot = CASE WHEN @den = 'DA_CO_KET_QUA' OR (@den = 'DANG_KHAM' AND @n = 6) THEN 1 ELSE 0 END;
    IF @coLuot = 1
    BEGIN
        INSERT INTO dbo.LUOT_KHAM (ID_HV, ID_YC, ID_BS, ThoiDiem, LoaiKham, TrieuChung, NhomBenh, ChanDoan)
        VALUES (@n, @idYc, @bs, DATEADD(minute, 30, @tao),
                CASE WHEN @nt = 1 THEN 'NOI_TRU' ELSE 'NGOAI_TRU' END, @tc, @nhom, @cd);
        SET @idLk = SCOPE_IDENTITY();

        -- Ca nội trú kê đơn theo bệnh án ở mục 4
        IF @nt = 0
        BEGIN
            INSERT INTO dbo.DON_THUOC (ID_HV, ID_LK, ID_BA, ID_BS, NgayKe, GhiChu)
            VALUES (@n, @idLk, NULL, @bs, DATEADD(minute, 40, @tao), @dan);
            INSERT INTO dbo.CHI_TIET_DON_THUOC (ID_DT, STT, TenThuoc, HamLuong, LieuDung, DuongDung, SoNgayDung)
            SELECT SCOPE_IDENTITY(), stt, ten, hl, lieu, duong, ngay FROM @thuoc WHERE ma = @ma;
        END;
    END;

    IF @den = 'DA_CO_KET_QUA'
    BEGIN
        INSERT INTO dbo.KET_QUA_TOM_TAT (ID_YC, KetLuanChung, LoiDan, CanTheoDoi, CanChuyenTuyen,
                                         ID_LK, ID_NguoiTra, NgayTra)
        VALUES (@idYc,
                CASE WHEN @nt = 1 THEN @cd + N', nhập Bệnh xá điều trị' ELSE @cd + N', điều trị tại đơn vị' END,
                CASE WHEN @nt = 1 THEN N'Đơn vị cắt cử người chăm sóc, tạm nghỉ học tập' ELSE @dan END,
                CASE WHEN @nt = 1 OR @ma = 'CUM' THEN 1 ELSE 0 END,
                CASE WHEN @n IN (27, 30) THEN 1 ELSE 0 END,
                @idLk, @bs, DATEADD(minute, 50, @tao));
        INSERT INTO dbo.LICH_SU_YEU_CAU VALUES (@idYc, 'DANG_KHAM', 'DA_CO_KET_QUA', DATEADD(minute, 50, @tao), @bs);
        INSERT INTO @nk VALUES (DATEADD(minute, 50, @tao), @bs, N'CAP_NHAT_YEU_CAU', N'YEU_CAU_KHAM', @idYc,
                                NULL, N'Trả kết quả tóm tắt cho tiểu đoàn');
    END;

    FETCH NEXT FROM cYc INTO @n, @ma, @den, @mucDo, @nt, @tc, @cd, @lyDo, @nhom, @dan, @nhiet, @tao;
END;
CLOSE cYc;
DEALLOCATE cYc;

/* ----------------------------------------------------------------------------
   4. Bệnh án nội trú, diễn biến hằng ngày và đơn thuốc nội trú
   ---------------------------------------------------------------------------- */
-- songay: số ngày nằm viện nếu đã đóng bệnh án
DECLARE @ba TABLE (n INT, tt VARCHAR(20), songay INT, raVien NVARCHAR(500), tinhTrang NVARCHAR(200));
INSERT INTO @ba VALUES
    (11, 'DA_RA_VIEN',      7,    N'Sốt xuất huyết Dengue đã hồi phục', N'Khỏi, ổn định'),
    (30, 'DA_CHUYEN_TUYEN', 1,    N'Viêm ruột thừa cấp', N'Chuyển tuyến'),
    (25, 'DANG_DIEU_TRI',   NULL, NULL, NULL),
    (3,  'DANG_DIEU_TRI',   NULL, NULL, NULL),
    (27, 'DA_CHUYEN_TUYEN', 1,    N'Gãy kín đầu dưới xương quay phải', N'Chuyển tuyến'),
    (7,  'DANG_DIEU_TRI',   NULL, NULL, NULL);

INSERT INTO dbo.BENH_AN (ID_HV, ID_LK_MoDau, NgayVaoVien, LyDoVaoVien, NhomBenhChinh, ChanDoanVaoVien,
                         ChanDoanRaVien, TinhTrangRaVien, NgayRaVien, TrangThai, ID_BS_Mo)
SELECT l.ID_HV, l.ID_LK, DATEADD(minute, 15, l.ThoiDiem), l.TrieuChung, l.NhomBenh, l.ChanDoan,
       a.raVien, a.tinhTrang, DATEADD(hour, 5, DATEADD(day, a.songay, l.ThoiDiem)), a.tt, @bs
FROM @ba AS a
JOIN dbo.LUOT_KHAM AS l ON l.ID_HV = a.n AND l.LoaiKham = 'NOI_TRU'
ORDER BY l.ThoiDiem;

INSERT INTO @nk
SELECT NgayVaoVien, @bs, N'THEM', N'BENH_AN', ID_BA, NULL, ChanDoanVaoVien FROM dbo.BENH_AN;
INSERT INTO @nk
SELECT NgayRaVien, @bs, N'KET_THUC', N'BENH_AN', ID_BA, NULL, ChanDoanRaVien
FROM dbo.BENH_AN WHERE TrangThai = 'DA_RA_VIEN';

-- k: ngày thứ mấy kể từ khi vào viện
DECLARE @db TABLE (n INT, k INT, mach TINYINT, nhiet DECIMAL(4,1), ha VARCHAR(10),
                   yLenh NVARCHAR(500), nhanXet NVARCHAR(500));
INSERT INTO @db VALUES
    (11, 0, 104, 39.4, '105/70', N'Hạ sốt, bù dịch đường uống, thử công thức máu', N'Sốt cao, ban rải rác'),
    (11, 2, 96, 38.4, '100/65',  N'Truyền dịch, theo dõi tiểu cầu hằng ngày', N'Còn mệt, tiểu cầu giảm'),
    (11, 4, 84, 37.2, '110/70',  N'Ngừng truyền, uống Oresol', N'Hết sốt, ăn được'),
    (11, 6, 76, 36.8, '118/74',  N'Chuẩn bị ra viện', N'Tiểu cầu trở về bình thường'),
    (30, 0, 98, 38.1, '120/80',  N'Nhịn ăn, theo dõi bụng, đề nghị chuyển tuyến', N'Ấn đau điểm ruột thừa'),
    (25, 0, 76, 36.8, '120/80',  N'Chườm lạnh, bất động khớp', N'Gối sưng, hạn chế gấp'),
    (25, 2, 74, 36.7, '118/78',  N'Chọc hút dịch khớp, băng ép', N'Gối giảm sưng'),
    (25, 4, 72, 36.6, '120/78',  N'Tập vận động nhẹ', N'Còn đau khi duỗi hết tầm'),
    (3,  0, 108, 39.3, '115/75', N'Kháng sinh, hạ sốt, theo dõi 4 giờ/lần', N'Ho đờm, ran nổ đáy phổi phải'),
    (3,  1, 102, 39.1, '115/75', N'Tiếp tục kháng sinh, thở oxy khi cần', N'Còn sốt cao, đau ngực'),
    (3,  2, 94, 38.2, '118/76',  N'Tiếp tục kháng sinh', N'Đỡ sốt, còn ho'),
    (3,  3, 84, 37.3, '120/78',  N'Giảm hạ sốt, tập thở', N'Ăn ngủ được'),
    (27, 0, 92, 36.9, '128/82',  N'Nẹp cố định, giảm đau, đề nghị chuyển tuyến', N'Sưng nề, biến dạng cổ tay'),
    (7,  0, 96, 38.0, '105/65',  N'Truyền dịch, kháng sinh đường ruột', N'Mất nước nhẹ'),
    (7,  1, 90, 37.8, '110/70',  N'Bù nước điện giải', N'Còn đau bụng nhẹ');

INSERT INTO dbo.DIEN_BIEN_DIEU_TRI (ID_BA, ThoiDiem, Mach, NhietDo, HuyetAp, YLenh, NhanXet, ID_BS)
SELECT b.ID_BA, DATEADD(minute, 60, DATEADD(day, d.k, b.NgayVaoVien)), d.mach, d.nhiet, d.ha,
       d.yLenh, d.nhanXet, @bs
FROM @db AS d JOIN dbo.BENH_AN AS b ON b.ID_HV = d.n
ORDER BY 2;

DECLARE @thuocNt TABLE (n INT, stt TINYINT, ten NVARCHAR(200), hl NVARCHAR(50), lieu NVARCHAR(100),
                        duong NVARCHAR(50), ngay TINYINT, ghiChu NVARCHAR(500));
INSERT INTO @thuocNt VALUES
    (11, 1, N'Paracetamol', N'500mg', N'1 viên khi sốt trên 38,5 độ', N'Uống', 5, N'Không dùng Aspirin, Ibuprofen'),
    (11, 2, N'Oresol', N'27,9g', N'1 gói pha 1 lít/ngày', N'Uống', 7, N'Không dùng Aspirin, Ibuprofen'),
    (30, 1, N'Natri clorid', N'0,9% 500ml', N'1 chai truyền', N'Truyền tĩnh mạch', 1, N'Nhịn ăn chờ chuyển tuyến'),
    (25, 1, N'Meloxicam', N'7,5mg', N'1 viên/ngày sau ăn', N'Uống', 7, N'Uống sau ăn'),
    (3,  1, N'Cefuroxim', N'500mg', N'1 viên x 2 lần/ngày', N'Uống', 7, N'Uống sau ăn'),
    (3,  2, N'Paracetamol', N'500mg', N'1 viên khi sốt trên 38,5 độ', N'Uống', 5, N'Uống sau ăn'),
    (27, 1, N'Paracetamol', N'500mg', N'1 viên x 3 lần/ngày', N'Uống', 3, N'Giữ nẹp cố định'),
    (7,  1, N'Ciprofloxacin', N'500mg', N'1 viên x 2 lần/ngày', N'Uống', 5, N'Uống nhiều nước'),
    (7,  2, N'Oresol', N'27,9g', N'1 gói pha 1 lít/ngày', N'Uống', 3, N'Uống nhiều nước');

DECLARE @donNt TABLE (idDt INT, idHv INT);
INSERT INTO dbo.DON_THUOC (ID_HV, ID_LK, ID_BA, ID_BS, NgayKe, GhiChu)
OUTPUT inserted.ID_DT, inserted.ID_HV INTO @donNt
SELECT b.ID_HV, NULL, b.ID_BA, @bs, DATEADD(minute, 75, b.NgayVaoVien),
       (SELECT MAX(ghiChu) FROM @thuocNt AS t WHERE t.n = b.ID_HV)
FROM dbo.BENH_AN AS b ORDER BY b.NgayVaoVien;
INSERT INTO dbo.CHI_TIET_DON_THUOC (ID_DT, STT, TenThuoc, HamLuong, LieuDung, DuongDung, SoNgayDung)
SELECT d.idDt, t.stt, t.ten, t.hl, t.lieu, t.duong, t.ngay
FROM @donNt AS d JOIN @thuocNt AS t ON t.n = d.idHv;

/* ----------------------------------------------------------------------------
   5. Giấy chuyển tuyến ở đủ trạng thái, và kết quả từ tuyến trên
   ---------------------------------------------------------------------------- */
-- sau: số giờ sau khi vào viện thì lập giấy
DECLARE @g TABLE (n INT, tt VARCHAR(15), sau INT, noi NVARCHAR(100), lyDo NVARCHAR(500),
                  tinhTrang NVARCHAR(500), phuongTien NVARCHAR(100));
INSERT INTO @g VALUES
    (30, 'HOAN_THANH', 3,  N'Bệnh viện Quân y 103', N'Nghi viêm ruột thừa, cần phẫu thuật',
     N'Tỉnh, đau hố chậu phải, sốt 38,1 độ', N'Xe cứu thương'),
    (27, 'DA_CHUYEN',  2,  N'Bệnh viện Quân y 103', N'Gãy xương quay, cần nắn chỉnh và bó bột',
     N'Tỉnh, cẳng tay phải đã nẹp cố định', N'Xe cứu thương'),
    (25, 'DA_DUYET',   96, N'Bệnh viện Quân y 103', N'Cần chụp cộng hưởng từ khớp gối',
     N'Gối trái còn sưng nhẹ, đi lại được', N'Xe đơn vị'),
    (3,  'CHO_DUYET',  72, N'Bệnh viện Trung ương Quân đội 108', N'Theo dõi biến chứng, cần chụp cắt lớp lồng ngực',
     N'Còn ho, đau ngực khi hít sâu, sốt nhẹ', N'Xe cứu thương'),
    (7,  'HUY',        20, N'Bệnh viện Quân y 103', N'Rối loạn điện giải chưa cải thiện',
     N'Mệt, mất nước nhẹ', N'Xe đơn vị');

INSERT INTO dbo.GIAY_CHUYEN_TUYEN (SoGiay, ID_HV, ID_LK, ID_BA, NgayViet, NoiChuyenDen, LyDoChuyen,
    TinhTrangHienTai, PhuongTien, ID_BS_DeNghi, ID_CN_Duyet, ID_NguoiLap, TrangThai)
SELECT CONCAT('TAM-', g.n), b.ID_HV, b.ID_LK_MoDau, b.ID_BA,
       CAST(DATEADD(hour, g.sau, b.NgayVaoVien) AS DATE), g.noi, g.lyDo, g.tinhTrang, g.phuongTien,
       @bs, CASE WHEN g.tt NOT IN ('CHO_DUYET', 'HUY') THEN @cn END, @bs, g.tt
FROM @g AS g JOIN dbo.BENH_AN AS b ON b.ID_HV = g.n
ORDER BY DATEADD(hour, g.sau, b.NgayVaoVien);

UPDATE dbo.GIAY_CHUYEN_TUYEN SET SoGiay = CONCAT('CT-', YEAR(NgayViet), '-', ID_GCT);

INSERT INTO @nk
SELECT DATEADD(hour, g.sau, b.NgayVaoVien), @bs, N'THEM', N'GIAY_CHUYEN_TUYEN', c.ID_GCT, NULL, g.noi
FROM @g AS g
JOIN dbo.BENH_AN AS b ON b.ID_HV = g.n
JOIN dbo.GIAY_CHUYEN_TUYEN AS c ON c.ID_BA = b.ID_BA;
INSERT INTO @nk
SELECT DATEADD(minute, g.sau * 60 + 45, b.NgayVaoVien),
       CASE WHEN g.tt = 'HUY' THEN @bs ELSE @cn END,
       CASE WHEN g.tt = 'HUY' THEN N'HUY' ELSE N'DUYET' END,
       N'GIAY_CHUYEN_TUYEN', c.ID_GCT,
       CASE WHEN g.tt = 'HUY' THEN N'Bù dịch đáp ứng tốt, tiếp tục điều trị tại Bệnh xá' END,
       g.noi
FROM @g AS g
JOIN dbo.BENH_AN AS b ON b.ID_HV = g.n
JOIN dbo.GIAY_CHUYEN_TUYEN AS c ON c.ID_BA = b.ID_BA
WHERE g.tt <> 'CHO_DUYET';

-- Kết quả tuyến trên được ghi thành một lượt khám mở đầu bằng số giấy
INSERT INTO dbo.LUOT_KHAM (ID_HV, ID_YC, ID_BS, ThoiDiem, LoaiKham, TrieuChung, NhomBenh, ChanDoan)
SELECT g.ID_HV, NULL, @bs, DATEADD(day, -3, @homNay), 'NGOAI_TRU',
       N'[Kết quả chuyển tuyến ' + g.SoGiay + N'] Cắt chỉ sau 7 ngày, miễn huấn luyện 1 tháng',
       N'Tiêu hóa', N'Đã phẫu thuật nội soi cắt ruột thừa'
FROM dbo.GIAY_CHUYEN_TUYEN AS g WHERE g.TrangThai = 'HOAN_THANH';

/* ----------------------------------------------------------------------------
   6. Nhật ký
   ---------------------------------------------------------------------------- */
INSERT INTO dbo.NHAT_KY (ThoiDiem, ID_ND, TenDangNhap, HanhDong, BangDuLieu, KhoaDuLieu, LyDo, ChiTiet)
SELECT k.luc, k.nd, u.TenDangNhap, k.hd, k.bang, CAST(k.khoa AS NVARCHAR(50)), k.lydo, k.ct
FROM @nk AS k JOIN dbo.NGUOI_DUNG AS u ON u.ID_ND = k.nd
ORDER BY k.luc;

COMMIT TRANSACTION;
GO
