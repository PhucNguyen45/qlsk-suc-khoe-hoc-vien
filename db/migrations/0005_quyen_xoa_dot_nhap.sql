/* Cho văn thư xóa đợt khám lập nhầm. Backend chỉ xóa đợt còn nháp; đợt đã gửi lịch
   hoặc đã có phiếu khám còn bị khóa ngoại chặn. */
USE QL_SucKhoe_HocVien;
GO
GRANT DELETE ON dbo.DOT_KHAM TO r_van_thu;
GO
