# Báo cáo module Khám định kỳ (QLSK) — luồng theo MVC

> Tài liệu này mô tả **luồng hoạt động theo từng lớp MVC** của nghiệp vụ **Khám sức khỏe định kỳ/đầu vào** trong codebase hiện tại, kèm sơ đồ và danh sách file cụ thể để phục vụ học/báo cáo.
> Nội dung được đối chiếu trực tiếp với code (`dot-kham`, `lich`, `phieu-kham`, `bao-cao` ở backend/frontend và schema SQL).

## 1. Mục tiêu nghiệp vụ

Nghiệp vụ **Khám định kỳ** quản lý toàn bộ vòng đời một đợt khám sức khỏe:

- Văn thư lập đợt khám, gửi lịch cho các tiểu đoàn, theo dõi xác nhận, đổi giờ, in thông báo (MB01), bắt đầu/đóng đợt.
- Quân y tiểu đoàn xem lịch của đơn vị mình và xác nhận lịch.
- Bác sĩ lập phiếu khám trong đợt đang khám, nhập thể lực/chỉ tiêu/chuyên khoa, gửi duyệt.
- Chủ nhiệm quân y duyệt / trả lại phiếu; phiếu đã duyệt bị khóa (chỉ sửa khi có lý do).
- Văn thư in phiếu khám đã duyệt (MB02).
- Tổng hợp báo cáo đợt khám (MB10); chủ nhiệm duyệt báo cáo khi đợt đã đóng.

Trong codebase, nghiệp vụ này nằm ở các module `dot-kham`, `kham` (phiếu khám) và `bao-cao` (backend NestJS) và các cụm trang `dot-kham`, `LichPage`, `phieu-kham`, `BaoCaoDinhKy` (frontend React).

---

## 2. Bản đồ file theo MVC (ghi rõ)

### 2.1 Model (dữ liệu / ràng buộc / DTO / kiểu)

| Vai trò                 | File                                      | Nội dung                                                                                                                                                                                                                                                                                                                              |
| ------------------------ | ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Schema DB                | `db/qlsk_schema_sqlserver.sql`          | Bảng `DOT_KHAM`, `LICH_DOT_KHAM`, `PHIEU_KHAM`, `CHI_TIEU_KHAM`, `KET_QUA_CHUYEN_KHOA`, danh mục `DANH_MUC_CHI_TIEU`, `DANH_MUC_CHUYEN_KHOA`; trigger `trg_PhieuKham_KhoaSauDuyet`; view `v_TD_LichDotKham`, `v_BaoCao_LoaiSucKhoe`, `v_BaoCao_NhomBenh`; proc `usp_XacNhanLichDot`, `usp_DuyetPhieuKham`. |
| DTO đợt khám          | `apps/api/src/dot-kham/dot-kham.dto.ts` | `CreateDotKhamDto`, `LichItemDto`, `GuiLichDto`, `DoiLichDto`.                                                                                                                                                                                                                                                                 |
| DTO phiếu khám         | `apps/api/src/kham/phieu-kham.dto.ts`   | `PhieuKhamQuery`, `TheLucDto`, `CreatePhieuKhamDto`, `ChiTieuDto/Item`, `ChuyenKhoaDto/Item`, `KetLuanPhieuDto`, `SuaPhieuDaDuyetDto`, `TraLaiPhieuDto`.                                                                                                                                                               |
| DTO báo cáo            | `apps/api/src/bao-cao/bao-cao.dto.ts`   | `LoaiSucKhoeQuery`, `NhomBenhQuery`, `TongHopQuery`.                                                                                                                                                                                                                                                                             |
| Kiểu dữ liệu frontend | `apps/web/src/types/schema.ts`          | `DotKham`, `LichCuaDot`, `VTdLichDotKham`, `PhieuKhamRow`, `PhieuKhamChiTiet`, `TrangThaiDot/Phieu`, `BaoCaoTongHop`, ...                                                                                                                                                                                                |

### 2.2 Controller (tiếp nhận request, phân quyền, audit, điều phối)

| Vai trò                      | File                                                                                                                           | Nội dung                                                                                                          |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------ |
| Controller đợt khám        | `apps/api/src/dot-kham/dot-kham.controller.ts`                                                                               | Endpoint `/dot-kham` (CRUD nháp, gửi lịch, đổi giờ, bắt đầu/đóng, xem lịch/danh sách).              |
| Controller lịch tiểu đoàn | `apps/api/src/dot-kham/lich.controller.ts`                                                                                   | Endpoint `/lich` cho quân y tiểu đoàn xem/xác nhận lịch của đơn vị mình.                             |
| Controller phiếu khám       | `apps/api/src/kham/phieu-kham.controller.ts`                                                                                 | Endpoint `/phieu-kham` (lập, nhập thể lực/chỉ tiêu/chuyên khoa, gửi duyệt, duyệt/trả lại/sửa, xem). |
| Controller báo cáo          | `apps/api/src/bao-cao/bao-cao.controller.ts`                                                                                 | Endpoint `/bao-cao/tong-hop` (xem và duyệt báo cáo đợt).                                                   |
| Đăng ký module             | `apps/api/src/dot-kham/dot-kham.module.ts`, `apps/api/src/kham/kham.module.ts`, `apps/api/src/bao-cao/bao-cao.module.ts` | Đăng ký controller + service tương ứng.                                                                      |
| Wiring app/bootstrap          | `apps/api/src/app.module.ts`, `apps/api/src/main.ts`                                                                       | Import module; global `JwtAuthGuard/RolesGuard`, `ValidationPipe`, `SqlErrorFilter`, `NhatKyInterceptor`.  |

### 2.3 Service (nghiệp vụ / transaction / SQL)

| Vai trò                       | File                                          | Nội dung                                                                                                                                   |
| ------------------------------ | --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Nghiệp vụ đợt khám        | `apps/api/src/dot-kham/dot-kham.service.ts` | `list/create/guiLich/sua/xoa/chuyen/lich/danhSach/doiLich`.                                                                               |
| Nghiệp vụ lịch tiểu đoàn | `apps/api/src/dot-kham/lich.service.ts`     | `cuaToi/xacNhan` (gọi proc `usp_XacNhanLichDot`).                                                                                      |
| Nghiệp vụ phiếu khám       | `apps/api/src/kham/phieu-kham.service.ts`   | `list/detail/create/capNhatTheLuc/ghiChiTieu/ghiChuyenKhoa/guiDuyet/listChoDuyet/duyet/traLai/suaDaDuyet` + `assertEditable/khoaPhieu`. |
| Nghiệp vụ báo cáo          | `apps/api/src/bao-cao/bao-cao.service.ts`   | `tongHop/duyet` (tổng hợp MB10, duyệt báo cáo đợt đã đóng).                                                                    |

### 2.4 View (UI)

| Vai trò                               | File                                                                                           | Nội dung                                                                                                                                                                                                              |
| -------------------------------------- | ---------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Route frontend                         | `apps/web/src/routes.tsx`                                                                    | `/dot-kham` (VAN_THU, CHU_NHIEM), `/lich` (QUAN_Y_TD), `/phieu-kham` (BAC_SI, CHU_NHIEM), `/phieu-kham/:id` (BAC_SI, CHU_NHIEM, VAN_THU), `/phieu-kham/:id/in` (VAN_THU), `/bao-cao` (CHU_NHIEM, VAN_THU). |
| Danh sách đợt khám                 | `apps/web/src/pages/dot-kham/DotKhamPage.tsx`                                                | Bảng đợt, đếm lịch/xác nhận; nút sửa/gửi/xóa/bắt đầu/đóng cho văn thư.                                                                                                                              |
| Form đợt khám                       | `apps/web/src/pages/dot-kham/DotKhamForm.tsx`                                                | Tạo/sửa đợt nháp (`CreateDotKham`, `SuaDotKham`).                                                                                                                                                             |
| Gửi lịch                             | `apps/web/src/pages/dot-kham/GuiLich.tsx`                                                    | Điền sẵn tiểu đoàn, nhập giờ khám, POST gửi lịch (chuyển giờ local -> UTC ISO).                                                                                                                           |
| Chi tiết đợt / đổi giờ / in MB01 | `apps/web/src/pages/dot-kham/ChiTietDot.tsx`                                                 | Drawer lịch từng tiểu đoàn, đổi giờ, in thông báo MB01 + danh sách học viên.                                                                                                                              |
| Điều kiện gửi lịch                | `apps/web/src/pages/dot-kham/coTheGuiLich.ts`                                                | Chỉ đợt `NHAP` mới được gửi/sửa/xóa.                                                                                                                                                                       |
| Lịch của tiểu đoàn                | `apps/web/src/pages/LichPage.tsx`                                                            | Quân y tiểu đoàn xem lịch, thấy hạn/quá hạn.                                                                                                                                                                  |
| Xác nhận lịch                       | `apps/web/src/pages/XacNhanLich.tsx`                                                         | Nút xác nhận có Popconfirm, gọi `POST /lich/:id/xac-nhan`.                                                                                                                                                      |
| Danh sách phiếu khám                | `apps/web/src/pages/phieu-kham/PhieuKhamPage.tsx`                                            | Lọc trạng thái; CN mặc định `CHO_DUYET`; VAN_THU chỉ xem phiếu đã duyệt; BS có nút lập phiếu.                                                                                                         |
| Lập phiếu                            | `apps/web/src/pages/phieu-kham/CreatePhieu.tsx`                                              | Chọn học viên + đợt `DANG_KHAM`, nhập ngày/thể lực; tạo xong mở chi tiết phiếu.                                                                                                                         |
| Chi tiết phiếu                       | `apps/web/src/pages/phieu-kham/PhieuChiTietPage.tsx`                                         | Điều hướng theo trạng thái/vai trò: nhập (BS), xem (khác), duyệt/trả lại/sửa (CN), in (VAN_THU/CN khi đã duyệt).                                                                                       |
| Nhập kết quả                        | `apps/web/src/pages/phieu-kham/NhapKetQua.tsx`                                               | Lưu thể lực/chỉ tiêu/chuyên khoa; kiểm tra BMI/huyết áp bất thường; gửi duyệt.                                                                                                                           |
| Duyệt / trả lại / sửa đã duyệt  | `apps/web/src/pages/phieu-kham/DuyetPhieu.tsx`, `TraLaiPhieu.tsx`, `SuaPhieuDaDuyet.tsx` | CN duyệt, trả lại có lý do, sửa phiếu đã duyệt có lý do.                                                                                                                                                   |
| Xem kết quả / in phiếu              | `apps/web/src/pages/phieu-kham/XemKetQuaPhieu.tsx`, `InPhieu.tsx`                          | Chế độ chỉ xem; in mẫu MB02 (CCCD che 4 số).                                                                                                                                                                     |
| Hỗ trợ phiếu                        | `apps/web/src/pages/phieu-kham/Bmi.tsx`, `huyetApCao.ts`, `loaiSucKhoe.ts`               | Tính BMI, cảnh báo huyết áp/chỉ số bất thường, danh sách loại sức khỏe 1-6.                                                                                                                              |
| Báo cáo định kỳ                   | `apps/web/src/pages/BaoCaoDinhKy.tsx`, `apps/web/src/pages/InBaoCao.tsx`                   | Tổng hợp MB10 theo đợt, duyệt báo cáo (CN), in báo cáo (VAN_THU).                                                                                                                                             |

### 2.5 Hạ tầng chung tham gia luồng (xuyên MVC)

| Lớp            | File                                                                                                       | Vai trò                                                                                                                          |
| --------------- | ---------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Auth/Guard      | `apps/api/src/auth/jwt-auth.guard.ts`, `roles.guard.ts`                                                | Xác thực JWT cookie, kiểm tra `@Roles`.                                                                                      |
| Decorator       | `apps/api/src/common/decorators.ts`                                                                      | `@Roles`, `@CurrentUser`, `@IdParam`.                                                                                       |
| Session/RLS     | `apps/api/src/db/session.ts`                                                                             | `withSession()`: mở transaction + set `SESSION_CONTEXT` (`ID_ND`, `VAI_TRO`, `ID_TD`, reset `LY_DO_SUA`) cho DB/RLS. |
| DB pool         | `apps/api/src/db/db.module.ts`                                                                           | Cung cấp `DB_POOL` (mssql).                                                                                                    |
| Audit           | `apps/api/src/common/nhat-ky.ts`                                                                         | `@GhiNhatKy` + interceptor ghi `NHAT_KY` sau khi handler thành công.                                                        |
| Paging/sort     | `apps/api/src/common/paging.ts`                                                                          | Phân trang, whitelist cột sort, collation tiếng Việt.                                                                         |
| Lỗi SQL        | `apps/api/src/db/sql-error.filter.ts`                                                                    | Map lỗi THROW/constraint sang thông báo tiếng Việt.                                                                          |
| API client FE   | `apps/web/src/api/client.ts`, `apps/web/src/api/mutate.ts`                                             | Gọi `/api` kèm cookie; `useApiAction` toast + invalidate React Query.                                                       |
| Component chung | `components/QueryTable.tsx`, `FormModal.tsx`, `PrintSheet.tsx`, `StatusTag.tsx`, `DateInput.tsx` | Bảng truy vấn, form modal, in, nhãn trạng thái, chọn ngày.                                                                 |

---

## 3. Model chi tiết (DB)

### 3.1 Các bảng trung tâm

Định nghĩa tại `db/qlsk_schema_sqlserver.sql`.

**`DOT_KHAM`** (đợt khám)

- `ID_DK` PK identity, `TenDot`, `LoaiDot` (`DAU_VAO|DINH_KY`), `NgayBatDau/NgayKetThuc`, `ThoiHanXacNhan`.
- `TrangThai` mặc định `NHAP`, chỉ nhận `NHAP|DA_GUI|DANG_KHAM|DA_DONG`.
- `ID_NguoiTao` FK `NGUOI_DUNG`.
- CHECK: `NgayKetThuc >= NgayBatDau`.

**`LICH_DOT_KHAM`** (lịch gửi từng tiểu đoàn trong đợt)

- `ID_LICH` PK, `ID_DK` FK `DOT_KHAM`, `ID_TD` FK `DON_VI`, `NgayGioKham`.
- `TrangThaiXacNhan` mặc định `CHO_XAC_NHAN` (`CHO_XAC_NHAN|DA_XAC_NHAN`).
- `NgayGui`, `NgayXacNhan`, `ID_NguoiXacNhan`.
- UNIQUE `(ID_DK, ID_TD)` (mỗi tiểu đoàn một lịch trong một đợt).
- CHECK xác nhận: đã xác nhận thì phải có `NgayXacNhan` và `ID_NguoiXacNhan`.

**`PHIEU_KHAM`** (phiếu khám sức khỏe)

- `ID_PK` PK, `ID_HV` FK `HOC_VIEN`, `ID_DK` FK `DOT_KHAM`, `NgayKham`, `ChieuCao`, `CanNang`.
- `LoaiSucKhoe` (1-6), `KetLuan`, `ID_BS_KetLuan`, `ID_CN_Duyet`, `NgayDuyet`.
- `TrangThai` mặc định `DANG_KHAM` (`DANG_KHAM|CHO_DUYET|DA_DUYET|TRA_LAI`).
- UNIQUE `(ID_HV, ID_DK)` (mỗi học viên 1 phiếu/đợt).
- CHECK đã duyệt: phải có `LoaiSucKhoe`, `ID_CN_Duyet`, `NgayDuyet`.

**`CHI_TIEU_KHAM` / `KET_QUA_CHUYEN_KHOA`** (kết quả chi tiết)

- `CHI_TIEU_KHAM`: PK kép `(ID_PK, MaCT)`, `GiaTri`.
- `KET_QUA_CHUYEN_KHOA`: PK kép `(ID_PK, MaCK)`, `DiemSo` (1-6), `LyDo`, `ID_BS`.
- Danh mục: `DANH_MUC_CHI_TIEU` (MaCT, TenCT, DonViTinh), `DANH_MUC_CHUYEN_KHOA` (MaCK, TenCK, LoaiCK).

### 3.2 Sơ đồ quan hệ (tối thiểu)

```mermaid
erDiagram
    DOT_KHAM ||--o{ LICH_DOT_KHAM : "ID_DK"
    DON_VI ||--o{ LICH_DOT_KHAM : "ID_TD"
    NGUOI_DUNG ||--o{ LICH_DOT_KHAM : "ID_NguoiXacNhan"

    DOT_KHAM ||--o{ PHIEU_KHAM : "ID_DK"
    HOC_VIEN ||--o{ PHIEU_KHAM : "ID_HV"
    NGUOI_DUNG ||--o{ PHIEU_KHAM : "ID_BS_KetLuan / ID_CN_Duyet"

    PHIEU_KHAM ||--o{ CHI_TIEU_KHAM : "ID_PK"
    DANH_MUC_CHI_TIEU ||--o{ CHI_TIEU_KHAM : "MaCT"

    PHIEU_KHAM ||--o{ KET_QUA_CHUYEN_KHOA : "ID_PK"
    DANH_MUC_CHUYEN_KHOA ||--o{ KET_QUA_CHUYEN_KHOA : "MaCK"
    NGUOI_DUNG ||--o{ KET_QUA_CHUYEN_KHOA : "ID_BS"

    DOT_KHAM {
        int ID_DK PK
        nvarchar TenDot
        varchar LoaiDot
        date NgayBatDau
        date NgayKetThuc
        date ThoiHanXacNhan
        varchar TrangThai
        int ID_NguoiTao FK
    }
    LICH_DOT_KHAM {
        int ID_LICH PK
        int ID_DK FK
        int ID_TD FK
        datetime2 NgayGioKham
        varchar TrangThaiXacNhan
    }
    PHIEU_KHAM {
        int ID_PK PK
        int ID_HV FK
        int ID_DK FK
        date NgayKham
        tinyint LoaiSucKhoe
        varchar TrangThai
    }
```

### 3.3 Đối tượng DB quan trọng khác

- **Trigger `trg_PhieuKham_KhoaSauDuyet`** (`PHIEU_KHAM`): phiếu đã duyệt chỉ được sửa khi `SESSION_CONTEXT('LY_DO_SUA')` có giá trị; khi sửa sẽ INSERT `NHAT_KY` hành động `SUA_PHIEU_DA_DUYET`.
- **View `v_TD_LichDotKham`**: lịch cho tiểu đoàn (chỉ đợt đã gửi, `TrangThai <> 'NHAP'`).
- **Proc `usp_XacNhanLichDot`**: kiểm tra quyền quân y tiểu đoàn + đúng đơn vị + lịch `CHO_XAC_NHAN`, rồi cập nhật xác nhận và ghi `NHAT_KY`.
- **Proc `usp_DuyetPhieuKham`**: kiểm tra chủ nhiệm + phiếu `CHO_DUYET`, cập nhật duyệt và ghi `NHAT_KY`.
- **View báo cáo**: `v_BaoCao_LoaiSucKhoe`, `v_BaoCao_NhomBenh` (phục vụ thống kê).

---

## 4. Controller chi tiết (API)

Prefix global: `/api` (`apps/api/src/main.ts`).

### 4.1 Đợt khám (`dot-kham.controller.ts`)

| Method | Đường dẫn                        | Vai trò                   | Audit             | Hàm service                          |
| ------ | ------------------------------------ | -------------------------- | ----------------- | ------------------------------------- |
| GET    | `/api/dot-kham`                    | VAN_THU, CHU_NHIEM, BAC_SI | -                 | `list()`                            |
| POST   | `/api/dot-kham`                    | VAN_THU                    | THEM/DOT_KHAM     | `create()`                          |
| POST   | `/api/dot-kham/:id/gui-lich`       | VAN_THU                    | SUA/DOT_KHAM      | `guiLich()`                         |
| GET    | `/api/dot-kham/:id/lich`           | VAN_THU, CHU_NHIEM         | -                 | `lich()`                            |
| GET    | `/api/dot-kham/lich/:id/danh-sach` | VAN_THU                    | -                 | `danhSach()`                        |
| PUT    | `/api/dot-kham/lich/:id`           | VAN_THU                    | SUA/LICH_DOT_KHAM | `doiLich()`                         |
| PUT    | `/api/dot-kham/:id`                | VAN_THU                    | SUA/DOT_KHAM      | `sua()`                             |
| DELETE | `/api/dot-kham/:id`                | VAN_THU                    | XOA/DOT_KHAM      | `xoa()`                             |
| POST   | `/api/dot-kham/:id/bat-dau`        | VAN_THU                    | SUA/DOT_KHAM      | `chuyen(...,'DA_GUI','DANG_KHAM')`  |
| POST   | `/api/dot-kham/:id/dong`           | VAN_THU                    | SUA/DOT_KHAM      | `chuyen(...,'DANG_KHAM','DA_DONG')` |

### 4.2 Lịch tiểu đoàn (`lich.controller.ts`)

| Method | Đường dẫn              | Vai trò  | Audit | Hàm service                             |
| ------ | -------------------------- | --------- | ----- | ---------------------------------------- |
| GET    | `/api/lich/cua-toi`      | QUAN_Y_TD | -     | `cuaToi()`                             |
| POST   | `/api/lich/:id/xac-nhan` | QUAN_Y_TD | -     | `xacNhan()` (proc tự ghi `NHAT_KY`) |

### 4.3 Phiếu khám (`phieu-kham.controller.ts`)

| Method | Đường dẫn                       | Vai trò                   | Audit                | Hàm service                               |
| ------ | ----------------------------------- | -------------------------- | -------------------- | ------------------------------------------ |
| POST   | `/api/phieu-kham`                 | BAC_SI                     | THEM/PHIEU_KHAM      | `create()`                               |
| PUT    | `/api/phieu-kham/:id`             | BAC_SI                     | SUA/PHIEU_KHAM       | `capNhatTheLuc()`                        |
| PUT    | `/api/phieu-kham/:id/chi-tieu`    | BAC_SI                     | SUA/PHIEU_KHAM       | `ghiChiTieu()`                           |
| PUT    | `/api/phieu-kham/:id/chuyen-khoa` | BAC_SI                     | SUA/PHIEU_KHAM       | `ghiChuyenKhoa()`                        |
| POST   | `/api/phieu-kham/:id/gui-duyet`   | BAC_SI                     | GUI_DUYET/PHIEU_KHAM | `guiDuyet()`                             |
| GET    | `/api/phieu-kham`                 | BAC_SI, CHU_NHIEM, VAN_THU | -                    | `list()`                                 |
| GET    | `/api/phieu-kham/cho-duyet`       | CHU_NHIEM                  | -                    | `listChoDuyet()`                         |
| GET    | `/api/phieu-kham/:id`             | BAC_SI, CHU_NHIEM, VAN_THU | XEM/PHIEU_KHAM       | `detail()`                               |
| POST   | `/api/phieu-kham/:id/duyet`       | CHU_NHIEM                  | -                    | `duyet()` (proc ghi `NHAT_KY`)         |
| POST   | `/api/phieu-kham/:id/tra-lai`     | CHU_NHIEM                  | -                    | `traLai()` (service ghi `NHAT_KY`)     |
| PATCH  | `/api/phieu-kham/:id`             | CHU_NHIEM                  | -                    | `suaDaDuyet()` (trigger ghi `NHAT_KY`) |

### 4.4 Báo cáo tổng hợp (`bao-cao.controller.ts`)

| Method | Đường dẫn                       | Vai trò           | Audit | Hàm service                          |
| ------ | ----------------------------------- | ------------------ | ----- | ------------------------------------- |
| GET    | `/api/bao-cao/tong-hop?idDk=`     | CHU_NHIEM, VAN_THU | -     | `tongHop()`                         |
| POST   | `/api/bao-cao/tong-hop/:id/duyet` | CHU_NHIEM          | -     | `duyet()` (service ghi `NHAT_KY`) |

**Ghi chú:** Controller điều phối/phân quyền; nghiệp vụ nằm ở service. Một số thao tác ghi nhật ký ở DB/proc/service (xác nhận lịch, duyệt phiếu, trả lại, sửa phiếu đã duyệt, duyệt báo cáo).

---

## 5. Service chi tiết (nghiệp vụ)

### 5.1 Máy trạng thái

**Đợt khám (`DOT_KHAM.TrangThai`):**

```mermaid
stateDiagram-v2
    [*] --> NHAP: create()
    NHAP --> DA_GUI: guiLich() (VAN_THU)
    DA_GUI --> DANG_KHAM: bat-dau / chuyen()
    DANG_KHAM --> DA_DONG: dong / chuyen()
    DA_DONG --> [*]
```

**Phiếu khám (`PHIEU_KHAM.TrangThai`):**

```mermaid
stateDiagram-v2
    [*] --> DANG_KHAM: create() (BAC_SI, đợt DANG_KHAM)
    DANG_KHAM --> CHO_DUYET: guiDuyet()
    TRA_LAI --> CHO_DUYET: guiDuyet()
    CHO_DUYET --> DA_DUYET: duyet() (CHU_NHIEM, proc)
    CHO_DUYET --> TRA_LAI: traLai() (CHU_NHIEM, có lý do)
    DA_DUYET --> DA_DUYET: suaDaDuyet() (CHU_NHIEM, có lý do)
```

### 5.2 Quy tắc nghiệp vụ chính

- **`withSession(pool, user, fn)`**: mở transaction, set `SESSION_CONTEXT` (`ID_ND`, `VAI_TRO`, `ID_TD`, reset `LY_DO_SUA`) để DB/RLS/audit trigger nhận đúng ngữ cảnh.
- **Đợt khám** (`dot-kham.service.ts`):
  - `create/sua`: ngày kết thúc >= ngày bắt đầu; sửa chỉ khi `NHAP`.
  - `guiLich`: transaction + khóa đợt `UPDLOCK/HOLDLOCK`; chỉ đợt `NHAP`; insert `LICH_DOT_KHAM` cho từng tiểu đoàn; đổi đợt sang `DA_GUI`.
  - `xoa`: chỉ xóa đợt `NHAP` (chưa gửi lịch).
  - `doiLich`: đổi `NgayGioKham`, reset xác nhận về `CHO_XAC_NHAN`, xóa người/Ngày xác nhận; chặn khi đợt `DA_DONG`.
  - `chuyen`: chỉ cho phép đúng trạng thái nguồn (`DA_GUI->DANG_KHAM`, `DANG_KHAM->DA_DONG`).
  - `danhSach`: trả học viên theo tiểu đoàn của lịch để in MB01.
- **Xác nhận lịch** (`lich.service.ts`): đọc `v_TD_LichDotKham` theo `user.idTd`; xác nhận qua `usp_XacNhanLichDot` (proc tự kiểm tra quyền/đơn vị/trạng thái và ghi nhật ký).
- **Phiếu khám** (`phieu-kham.service.ts`):
  - `create`: đợt phải `DANG_KHAM`; chặn trùng `(ID_HV, ID_DK)` trước khi insert.
  - `detail`: trả phiếu + danh mục chỉ tiêu/chuyên khoa (LEFT JOIN để hiện mục chưa nhập); CCCD che 4 số cuối; lấy lý do trả lại gần nhất từ `NHAT_KY`; văn thư chỉ xem phiếu `DA_DUYET`.
  - `capNhatTheLuc/ghiChiTieu/ghiChuyenKhoa`: chỉ khi phiếu `DANG_KHAM` hoặc `TRA_LAI` (`assertEditable` + khóa dòng `UPDLOCK/HOLDLOCK`); chỉ tiêu/chuyên khoa ghi bằng `MERGE`.
  - `guiDuyet`: chỉ `DANG_KHAM/TRA_LAI -> CHO_DUYET`, lưu loại sức khỏe/kết luận/bác sĩ kết luận.
  - `duyet`: gọi `usp_DuyetPhieuKham`.
  - `traLai`: chỉ `CHO_DUYET -> TRA_LAI`, đồng thời INSERT `NHAT_KY` với lý do.
  - `suaDaDuyet`: chỉ phiếu `DA_DUYET`; set `SESSION_CONTEXT('LY_DO_SUA')` rồi UPDATE, để trigger cho phép sửa và ghi nhật ký.
- **Báo cáo** (`bao-cao.service.ts`):
  - `tongHop`: kiểm tra đợt tồn tại; tổng hợp quân số/đã khám/loại 1-6 theo đơn vị (chỉ phiếu `DA_DUYET`); thống kê lượt khám/bệnh án/giấy chuyển tuyến/kết quả tuyến trên theo thời gian đợt; top nhóm bệnh; trả trạng thái duyệt báo cáo.
  - `duyet`: chỉ đợt `DA_DONG`; chặn duyệt trùng; ghi `NHAT_KY` (`DUYET_BAO_CAO`, `DOT_KHAM`) vì không có bảng báo cáo riêng.

---

## 6. View chi tiết (Frontend)

### 6.1 Màn hình và trách nhiệm

- **Đợt khám** (`DotKhamPage.tsx`): văn thư lập/sửa/gửi lịch/xóa đợt nháp, bắt đầu/đóng đợt; chủ nhiệm chỉ xem và mở chi tiết lịch.
- **Chi tiết đợt** (`ChiTietDot.tsx`): xem tiến độ xác nhận từng tiểu đoàn; văn thư đổi giờ (`DoiGio`) và in thông báo MB01 (`InThongBao`).
- **Gửi lịch** (`GuiLich.tsx`): load tiểu đoàn (`useDonVi`), cho xóa/bớt dòng, gửi mảng lịch.
- **Lịch tiểu đoàn** (`LichPage.tsx` + `XacNhanLich.tsx`): quân y tiểu đoàn xem lịch của mình, thấy “Quá hạn”, xác nhận lịch.
- **Phiếu khám** (`PhieuKhamPage.tsx`): bác sĩ lập phiếu; chủ nhiệm mở mặc định phiếu chờ duyệt; văn thư chỉ thấy phiếu đã duyệt để in.
- **Chi tiết phiếu** (`PhieuChiTietPage.tsx`): trung tâm điều phối UI theo trạng thái/vai trò (nhập, xem, duyệt/trả lại, sửa đã duyệt, in).
- **Nhập kết quả** (`NhapKetQua.tsx`): nhập thể lực/chỉ tiêu/chuyên khoa; tính BMI; cảnh báo huyết áp cao (`huyetApCao.ts`); trước khi gửi duyệt phải xác nhận nếu có chỉ số bất thường.
- **Duyệt phiếu** (`DuyetPhieu.tsx`, `TraLaiPhieu.tsx`, `SuaPhieuDaDuyet.tsx`): chủ nhiệm quyết định loại sức khỏe/kết luận; trả lại phải có lý do; sửa phiếu đã duyệt phải có lý do.
- **In phiếu** (`InPhieu.tsx`): mẫu MB02, chỉ in từ dữ liệu đã có; CCCD che 4 số.
- **Báo cáo định kỳ** (`BaoCaoDinhKy.tsx`, `InBaoCao.tsx`): chọn đợt, xem tổng hợp MB10, chủ nhiệm duyệt báo cáo đợt đã đóng, văn thư in báo cáo.

### 6.2 Luồng View -> API (ví dụ: lập phiếu và gửi duyệt)

```mermaid
sequenceDiagram
    autonumber
    actor BS as Bác sĩ
    participant V as View<br/>CreatePhieu/NhapKetQua
    participant API as API client<br/>api()/useApiAction()
    participant C as Controller<br/>PhieuKhamController
    participant S as Service<br/>PhieuKhamService
    participant DB as SQL Server

    BS->>V: Chọn học viên + đợt DANG_KHAM
    V->>API: POST /api/phieu-kham
    API->>C: POST /phieu-kham
    C->>S: create(user, dto)
    S->>DB: kiểm tra đợt DANG_KHAM + chống trùng + INSERT PHIEU_KHAM
    DB-->>V: { idPk }

    BS->>V: Nhập thể lực/chỉ tiêu/chuyên khoa, bấm Lưu/Gửi duyệt
    V->>API: PUT /phieu-kham/:id + /chi-tieu + /chuyen-khoa
    V->>API: POST /phieu-kham/:id/gui-duyet
    C->>S: capNhatTheLuc/ghiChiTieu/ghiChuyenKhoa/guiDuyet
    S->>DB: kiểm tra trạng thái phiếu (DANG_KHAM/TRA_LAI) + MERGE/UPDATE
    DB-->>V: trạng thái CHO_DUYET
    Note over C,DB: GhiNhatKy ghi NHAT_KY sau handler thành công (các endpoint có audit)
```

---

## 7. Luồng hoạt động end-to-end (đi từng lớp)

### 7.1 Lập đợt khám (Văn thư)

1. **View** (`DotKhamPage.tsx` -> `DotKhamForm.tsx`): nhập tên đợt, loại, ngày bắt đầu/kết thúc, hạn xác nhận.
2. **Controller**: `POST /dot-kham`, `@Roles('VAN_THU')`, `@GhiNhatKy('THEM','DOT_KHAM')`.
3. **Service**: kiểm tra ngày hợp lệ, INSERT `DOT_KHAM` trạng thái mặc định `NHAP`.
4. **DB**: lưu đợt nháp.
5. **View**: refetch danh sách đợt.

### 7.2 Gửi lịch khám cho tiểu đoàn (Văn thư)

1. **View** (`GuiLich.tsx`): chọn/giữ danh sách tiểu đoàn, nhập giờ khám, submit.
2. **Controller**: `POST /dot-kham/:id/gui-lich` (`VAN_THU`, audit SỬA).
3. **Service**: khóa đợt, chỉ cho `NHAP`; insert các dòng `LICH_DOT_KHAM`; cập nhật đợt `DA_GUI` trong cùng transaction.
4. **DB**: tạo lịch (`CHO_XAC_NHAN`) cho từng tiểu đoàn.
5. **View**: toast + reload.

### 7.3 Xem tiến độ, đổi giờ, in thông báo MB01 (Văn thư/Chủ nhiệm)

1. **View** (`ChiTietDot.tsx`): mở drawer đợt, gọi `GET /dot-kham/:id/lich`.
2. **Đổi giờ**: `PUT /dot-kham/lich/:id` -> service reset xác nhận về `CHO_XAC_NHAN` và cập nhật giờ gửi.
3. **In MB01**: gọi `GET /dot-kham/lich/:id/danh-sach` để lấy học viên tiểu đoàn, render `PrintSheet`.
4. **Quyền**: Chủ nhiệm xem được lịch; đổi giờ/lấy danh sách in phục vụ văn thư.

### 7.4 Tiểu đoàn xác nhận lịch (Quân y tiểu đoàn)

1. **View** (`LichPage.tsx`): xem `GET /lich/cua-toi`, thấy hạn/quá hạn.
2. **View** (`XacNhanLich.tsx`): bấm xác nhận.
3. **Controller**: `POST /lich/:id/xac-nhan` (`QUAN_Y_TD`).
4. **Service**: kiểm tra lịch thuộc phạm vi tiểu đoàn qua `v_TD_LichDotKham`, gọi `usp_XacNhanLichDot`.
5. **DB/proc**: kiểm tra quyền, đúng đơn vị, trạng thái `CHO_XAC_NHAN`; cập nhật `DA_XAC_NHAN`; ghi `NHAT_KY`.

### 7.5 Bắt đầu / đóng đợt (Văn thư)

1. **View** (`DotKhamPage.tsx`): nút “Bắt đầu khám” / “Đóng đợt”.
2. **Controller**: `POST /dot-kham/:id/bat-dau` hoặc `/dong`.
3. **Service**: `chuyen()` chỉ cho `DA_GUI -> DANG_KHAM` hoặc `DANG_KHAM -> DA_DONG`.
4. **DB**: cập nhật trạng thái đợt; sai thứ tự thì lỗi.

### 7.6 Lập phiếu khám và nhập kết quả (Bác sĩ)

1. **View** (`CreatePhieu.tsx`): chọn học viên, chọn đợt `DANG_KHAM`, nhập ngày/thể lực -> `POST /phieu-kham`.
2. **Service create**: kiểm tra đợt đang khám, chống trùng phiếu theo học viên+đợt, insert phiếu.
3. **View** (`NhapKetQua.tsx`): nhập thể lực/chỉ tiêu/chuyên khoa; Lưu gọi `PUT /phieu-kham/:id`, `PUT /:id/chi-tieu`, `PUT /:id/chuyen-khoa`.
4. **Gửi duyệt**: UI lưu trước, gợi ý loại sức khỏe theo điểm chuyên khoa kém nhất, cảnh báo BMI/huyết áp bất thường (`huyetApCao.ts`), bắt xác nhận nếu có chỉ số bất thường -> `POST /:id/gui-duyet`.
5. **Service**: chỉ cho sửa/gửi khi phiếu `DANG_KHAM` hoặc `TRA_LAI`; `MERGE` chỉ tiêu/chuyên khoa; gửi duyệt chuyển `CHO_DUYET`.

### 7.7 Duyệt / trả lại / sửa phiếu đã duyệt (Chủ nhiệm)

1. **View** (`PhieuChiTietPage.tsx`): chủ nhiệm mở phiếu `CHO_DUYET`, xem kết quả rồi duyệt hoặc trả lại.
2. **Duyệt**: `POST /phieu-kham/:id/duyet` -> service gọi `usp_DuyetPhieuKham` -> DB cập nhật `DA_DUYET` + người duyệt + ngày duyệt + nhật ký.
3. **Trả lại**: `POST /phieu-kham/:id/tra-lai` với lý do -> service đổi `TRA_LAI` và ghi `NHAT_KY` (`TRA_LAI_PHIEU`, có lý do).
4. **Sửa sau duyệt**: `PATCH /phieu-kham/:id` với lý do -> service set `SESSION_CONTEXT('LY_DO_SUA')` rồi update; trigger `trg_PhieuKham_KhoaSauDuyet` cho phép và ghi nhật ký.

### 7.8 In phiếu khám (Văn thư)

1. **View** (`PhieuKhamPage.tsx` / `PhieuChiTietPage.tsx`): văn thư chỉ thấy phiếu đã duyệt.
2. **Controller/Service**: `GET /phieu-kham/:id` trả chi tiết; service chặn văn thư nếu phiếu chưa `DA_DUYET`.
3. **View** (`InPhieu.tsx`): in mẫu MB02 bằng `PrintSheet` (không gọi API mới).

### 7.9 Tổng hợp và duyệt báo cáo đợt (Chủ nhiệm/Văn thư)

1. **View** (`BaoCaoDinhKy.tsx`): chọn đợt, gọi `GET /bao-cao/tong-hop?idDk=...`.
2. **Service** (`bao-cao.service.ts`): tổng hợp quân số/đã khám/loại sức khỏe từ `PHIEU_KHAM` đã duyệt; thống kê lượt khám/bệnh án/chuyển tuyến/nhóm bệnh trong kỳ đợt.
3. **Duyệt báo cáo**: Chủ nhiệm bấm duyệt (`POST /bao-cao/tong-hop/:id/duyet`) -> chỉ đợt `DA_DONG`, không duyệt trùng, ghi `NHAT_KY` `DUYET_BAO_CAO`.
4. **In**: `InBaoCao.tsx` render mẫu MB10 từ dữ liệu đã có.

---

## 8. Kiểm soát an toàn & nhất quán

- **Xác thực/phân quyền**: `JwtAuthGuard` + `RolesGuard` + `@Roles` ở controller; route frontend cũng giới hạn theo vai trò.
- **RLS/ngữ cảnh DB**: mọi nghiệp vụ chạy qua `withSession()` để set `SESSION_CONTEXT`.
- **Audit**: `@GhiNhatKy` cho các thao tác chính; một số luồng còn ghi `NHAT_KY` trong proc/service/trigger (xác nhận lịch, duyệt phiếu, trả lại, sửa phiếu đã duyệt, duyệt báo cáo).
- **Nhất quán trạng thái**: kiểm tra trạng thái nguồn trước khi chuyển (`chuyen()`, `guiDuyet()`, `traLai()`, `duyet bao cáo`...); có transaction + khóa dòng (`UPDLOCK/HOLDLOCK`) ở các điểm nhạy cảm.
- **Ràng buộc DB**: CHECK/UNIQUE/FK cho đợt, lịch, phiếu, chỉ tiêu/chuyên khoa; trigger khóa phiếu đã duyệt.
- **Dữ liệu nhạy cảm**: CCCD chỉ trả/hiện 4 số cuối; văn thư chỉ xem được phiếu đã duyệt.

---

## 9. Tóm tắt nhanh để báo cáo

- **Một cụm nghiệp vụ lớn, nhiều vai trò**: Văn thư lập/gửi/điều hành đợt, Quân y tiểu đoàn xác nhận lịch, Bác sĩ nhập phiếu, Chủ nhiệm duyệt phiếu/báo cáo, Văn thư in.
- **MVC rõ**:
  - *Model*: schema SQL + DTO + type TS.
  - *Controller*: endpoint NestJS + RBAC + audit.
  - *Service*: transaction + SQL/proc + luật trạng thái.
  - *View*: trang/form/table/print React.
- **Hai state machine chính**: Đợt khám (`NHAP -> DA_GUI -> DANG_KHAM -> DA_DONG`) và Phiếu khám (`DANG_KHAM/TRA_LAI -> CHO_DUYET -> DA_DUYET/TRA_LAI`).
- **Điểm kỹ thuật nổi bật**: gửi lịch hàng loạt trong transaction; `MERGE` chỉ tiêu/chuyên khoa; cảnh báo chỉ số bất thường trước khi gửi duyệt; khóa phiếu đã duyệt bằng trigger + `SESSION_CONTEXT('LY_DO_SUA')`; báo cáo duyệt bằng bản ghi `NHAT_KY`.

## 10. Ghi chú khi demo/code review

- `GET /dot-kham` cho phép `BAC_SI` ngoài Văn thư/Chủ nhiệm vì màn lập phiếu cần chọn đợt đang khám.
- `POST /lich/:id/xac-nhan` không gắn `@GhiNhatKy` ở controller, nhưng proc `usp_XacNhanLichDot` tự ghi `NHAT_KY` — vẫn có dấu vết.
- `POST /phieu-kham/:id/duyet` không gắn `@GhiNhatKy` ở controller, nhưng proc `usp_DuyetPhieuKham` tự ghi `NHAT_KY`.
- Duyệt báo cáo đợt không có bảng báo cáo riêng: trạng thái duyệt được lưu bằng bản ghi `NHAT_KY` (`DUYET_BAO_CAO`, `DOT_KHAM`, `KhoaDuLieu = ID_DK`).
- Kết quả “bất thường” (BMI/huyết áp) ở UI là cảnh báo hỗ trợ bác sĩ; quyết định chuyên môn vẫn do bác sĩ/chủ nhiệm xác nhận.
