/* Login cho backend (qlsk_app). Là thành viên của cả năm role r_*.
   Mật khẩu lấy từ biến sqlcmd MSSQL_APP_PASSWORD (đặt trong .env).
   Kèm các GRANT SELECT còn thiếu để ứng dụng đọc danh mục và lịch sử yêu cầu. */
USE master;
GO
IF SUSER_ID(N'qlsk_app') IS NULL
    CREATE LOGIN qlsk_app WITH PASSWORD = N'$(MSSQL_APP_PASSWORD)', CHECK_POLICY = ON;
GO
USE QL_SucKhoe_HocVien;
GO
IF USER_ID(N'qlsk_app') IS NULL
    CREATE USER qlsk_app FOR LOGIN qlsk_app;
GO
ALTER ROLE r_quan_y_td ADD MEMBER qlsk_app;
ALTER ROLE r_van_thu   ADD MEMBER qlsk_app;
ALTER ROLE r_bac_si    ADD MEMBER qlsk_app;
ALTER ROLE r_chu_nhiem ADD MEMBER qlsk_app;
ALTER ROLE r_quan_tri  ADD MEMBER qlsk_app;
GO
GRANT SELECT ON dbo.DANH_MUC_CHI_TIEU       TO r_bac_si, r_chu_nhiem, r_van_thu;
GRANT SELECT ON dbo.DANH_MUC_CHUYEN_KHOA    TO r_bac_si, r_chu_nhiem, r_van_thu;
GRANT SELECT ON dbo.LICH_SU_YEU_CAU         TO r_bac_si, r_quan_y_td;
GO
