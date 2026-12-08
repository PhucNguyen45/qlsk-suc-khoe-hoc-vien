/* Cho backend ghi thêm vào NHAT_KY (xem hồ sơ, thêm, sửa, trả lại phiếu).
   Chỉ cấp quyền INSERT; trigger trg_NhatKy_ChanSuaXoa vẫn chặn sửa và xóa. */
USE QL_SucKhoe_HocVien;
GO
GRANT INSERT ON dbo.NHAT_KY TO r_bac_si, r_chu_nhiem, r_van_thu, r_quan_tri, r_quan_y_td;
GO
