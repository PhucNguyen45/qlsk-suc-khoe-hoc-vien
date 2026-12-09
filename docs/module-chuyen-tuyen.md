# Báo cáo module Chuyển tuyến (QLSK) — luồng theo MVC

> Tài liệu này mô tả **luồng hoạt động theo từng lớp MVC** của module/nghiệp vụ **Chuyển tuyến** trong codebase hiện tại, kèm sơ đồ và danh sách file cụ thể để phục vụ học/báo cáo.

## 1. Mục tiêu nghiệp vụ

Module **Chuyển tuyến** quản lý vòng đời **Giấy chuyển tuyến** (`GIAY_CHUYEN_TUYEN`):

- Bác sĩ lập giấy chuyển tuyến từ hồ sơ khám/điều trị.
- Chủ nhiệm xem hồ sơ và duyệt / không duyệt.
- Bác sĩ xác nhận đã chuyển đi.
- Bác sĩ ghi nhận kết quả từ tuyến trên.
- Kết quả được nối ngược về hồ sơ học viên để tra cứu.

Trong codebase, nghiệp vụ này nằm trong miền `dieu-tri` (backend NestJS) và cụm trang `chuyen-tuyen` (frontend React).

---

## 2. Bản đồ file theo MVC (ghi rõ)

### 2.1 Model (dữ liệu / ràng buộc / DTO / kiểu)

| Vai trò | File | Nội dung |
|---|---|---|
| Schema DB | `db/qlsk_schema_sqlserver.sql` | Bảng `dbo.GIAY_CHUYEN_TUYEN` (PK/FK/UNIQUE/CHECK/default), quan hệ với `HOC_VIEN`, `LUOT_KHAM`, `BENH_AN`, `NGUOI_DUNG`; bảng `NHAT_KY`; grant quyền theo role. |
| DTO backend (validate input) | `apps/api/src/dieu-tri/chuyen-tuyen.dto.ts` | `ChuyenTuyenQuery`, `NguonQuery`, `SuaGiayDto`, `CreateGiayDto`, `KetQuaChuyenDto`, hằng `TRANG_THAI_GCT`. |
| Kiểu dữ liệu frontend | `apps/web/src/types/schema.ts` | `GiayChuyen`, `NguonChuyen`, `TrangThaiGiay`, `Role`, ... (ánh xạ dữ liệu API/DB cho UI). |

### 2.2 Controller (tiếp nhận request, phân quyền, audit, điều phối)

| Vai trò | File | Nội dung |
|---|---|---|
| Controller REST | `apps/api/src/dieu-tri/chuyen-tuyen.controller.ts` | Endpoint `/chuyen-tuyen`, gắn `@Roles`, `@GhiNhatKy`, lấy `@CurrentUser`, gọi service. |
| Đăng ký module Nest | `apps/api/src/dieu-tri/dieu-tri.module.ts` | Đăng ký `ChuyenTuyenController` + `ChuyenTuyenService` (cùng `BenhAn*`). |
| Wiring app | `apps/api/src/app.module.ts` | Import `DieuTriModule`; gắn global `SqlErrorFilter`, `NhatKyInterceptor`. |
| Bootstrap API | `apps/api/src/main.ts` | Prefix `/api`, cookie parser, global `ValidationPipe({ whitelist: true, transform: true })`. |

### 2.3 Service (nghiệp vụ / transaction / SQL)

| Vai trò | File | Nội dung |
|---|---|---|
| Business logic | `apps/api/src/dieu-tri/chuyen-tuyen.service.ts` | `list/detail/nguon/create/sua/duyet/huy/daChuyen/ketQua` + `chuyen()` (đổi trạng thái có điều kiện). |

### 2.4 View (UI)

| Vai trò | File | Nội dung |
|---|---|---|
| Route frontend | `apps/web/src/routes.tsx` | Map route `/chuyen-tuyen` -> `ChuyenTuyenPage`. |
| Màn danh sách | `apps/web/src/pages/chuyen-tuyen/ChuyenTuyenPage.tsx` | Bảng + lọc trạng thái + nút thao tác theo vai trò. |
| Form lập/sửa | `apps/web/src/pages/chuyen-tuyen/CreateGiay.tsx` | Chọn học viên/hồ sơ nguồn, nhập nội dung; export `NoiDungGiay` để tái dùng. |
| Thao tác trạng thái | `apps/web/src/pages/chuyen-tuyen/ThaoTacGiay.tsx` | Nút Duyệt/Sửa/Hủy/Đã chuyển đi/Ghi kết quả theo trạng thái & vai trò. |
| Drawer duyệt hồ sơ | `apps/web/src/pages/chuyen-tuyen/HoSoDuyet.tsx` | Chủ nhiệm xem chi tiết + tiền sử (`TienSu`) rồi thao tác. |
| In giấy | `apps/web/src/pages/chuyen-tuyen/InGiay.tsx` | In mẫu MB08 bằng `PrintSheet`. |

### 2.5 Hạ tầng chung tham gia luồng (xuyên MVC)

| Lớp | File | Vai trò trong luồng chuyển tuyến |
|---|---|---|
| Auth/Guard | `apps/api/src/auth/jwt-auth.guard.ts`, `apps/api/src/auth/roles.guard.ts`, `apps/api/src/auth/auth.module.ts` | Guard toàn cục: xác thực JWT cookie -> nạp user; kiểm tra vai trò route. |
| Decorator | `apps/api/src/common/decorators.ts` | `@Roles`, `@CurrentUser`, `@IdParam`, `@Public`. |
| Session/RLS | `apps/api/src/db/session.ts` | `withSession()`: mở transaction + set `SESSION_CONTEXT` (`ID_ND`, `VAI_TRO`, `ID_TD`, reset `LY_DO_SUA`) cho CSDL/RLS. |
| DB pool | `apps/api/src/db/db.module.ts` | Cung cấp `DB_POOL` (mssql ConnectionPool). |
| Audit | `apps/api/src/common/nhat-ky.ts` | `@GhiNhatKy` + `NhatKyInterceptor`: ghi `NHAT_KY` sau khi handler thành công. |
| Ownership | `apps/api/src/common/ownership.ts` | `assertCungHocVien()`: đảm bảo LK/BA thuộc đúng học viên. |
| Paging/sort | `apps/api/src/common/paging.ts` | Phân trang, whitelist cột sort, collation tiếng Việt. |
| Lỗi SQL | `apps/api/src/db/sql-error.filter.ts` | Map lỗi THROW SQL (500xx) / constraint sang HTTP message tiếng Việt. |
| API client FE | `apps/web/src/api/client.ts` | `api()/post()/put()` gọi `/api`, gửi cookie `same-origin`, ném `ApiError`. |
| Mutation FE | `apps/web/src/api/mutate.ts` | `useApiAction()` (POST/PUT/...), toast lỗi/thành công, invalidate React Query cache. |
| Component chung | `apps/web/src/components/QueryTable.tsx`, `apps/web/src/components/FormModal.tsx`, `apps/web/src/components/PrintSheet.tsx`, `apps/web/src/components/StatusTag.tsx` | Khung danh sách, modal form, in, hiển thị trạng thái. |
| Select/label/format | `apps/web/src/components/selects/HocVienSelect.tsx`, `apps/web/src/components/selects/NhomBenhSelect.tsx`, `apps/web/src/labels.ts`, `apps/web/src/format.ts` | Chọn dữ liệu, nhãn trạng thái, format ngày giờ. |
| Điểm vào module khác | `apps/web/src/pages/kham-benh/XuTri.tsx`, `apps/web/src/pages/kham-benh/useXuTri.ts`, `apps/web/src/pages/benh-an/ChiTietBenhAn.tsx` | Mở form lập giấy chuyển tuyến từ ngữ cảnh lượt khám / bệnh án. |

---

## 3. Model chi tiết (DB)

### 3.1 Bảng `GIAY_CHUYEN_TUYEN`

Định nghĩa tại `db/qlsk_schema_sqlserver.sql`.

**Các trường chính:**
- `ID_GCT` (PK, identity), `SoGiay` (VARCHAR(30), UNIQUE).
- `ID_HV` (FK `HOC_VIEN`, bắt buộc).
- `ID_LK` (FK `LUOT_KHAM`, nullable), `ID_BA` (FK `BENH_AN`, nullable) — hồ sơ nguồn.
- `NgayViet`, `NoiChuyenDen`, `LyDoChuyen`, `TinhTrangHienTai`, `PhuongTien`.
- `ID_BS_DeNghi`, `ID_CN_Duyet` (nullable), `ID_NguoiLap` (FK `NGUOI_DUNG`).
- `TrangThai` mặc định `CHO_DUYET`.

**Ràng buộc nghiệp vụ tại DB:**
- `CK_GCT_TT`: trạng thái chỉ thuộc `CHO_DUYET | DA_DUYET | DA_CHUYEN | HOAN_THANH | HUY`.
- `CK_GCT_Nguon`: `ID_LK IS NOT NULL OR ID_BA IS NOT NULL` (giấy phải gắn lượt khám hoặc bệnh án).
- `CK_GCT_DaDuyet`: đã qua `CHO_DUYET`/`HUY` thì phải có `ID_CN_Duyet`.

### 3.2 Sơ đồ quan hệ (tối thiểu cho module)

```mermaid
erDiagram
    HOC_VIEN ||--o{ GIAY_CHUYEN_TUYEN : "ID_HV"
    LUOT_KHAM ||--o{ GIAY_CHUYEN_TUYEN : "ID_LK (nullable)"
    BENH_AN ||--o{ GIAY_CHUYEN_TUYEN : "ID_BA (nullable)"
    NGUOI_DUNG ||--o{ GIAY_CHUYEN_TUYEN : "ID_BS_DeNghi"
    NGUOI_DUNG ||--o{ GIAY_CHUYEN_TUYEN : "ID_CN_Duyet (nullable)"
    NGUOI_DUNG ||--o{ GIAY_CHUYEN_TUYEN : "ID_NguoiLap"
    DON_VI ||--o{ HOC_VIEN : "ID_DV"

    GIAY_CHUYEN_TUYEN {
        int ID_GCT PK
        varchar SoGiay UK
        int ID_HV FK
        int ID_LK FK
        int ID_BA FK
        date NgayViet
        nvarchar NoiChuyenDen
        nvarchar LyDoChuyen
        nvarchar TinhTrangHienTai
        nvarchar PhuongTien
        int ID_BS_DeNghi FK
        int ID_CN_Duyet FK
        int ID_NguoiLap FK
        varchar TrangThai
    }
```

### 3.3 Điểm thiết kế Model quan trọng

- Bảng `GIAY_CHUYEN_TUYEN` **không có cột kết quả tuyến trên**.
- Khi ghi kết quả (`ketQua`), service tạo **một bản ghi `LUOT_KHAM` mới** với `LoaiKham = 'NGOAI_TRU'` và `TrieuChung` bắt đầu bằng nhãn:

  `[Kết quả chuyển tuyến <SoGiay>] ...`

- Khi đọc danh sách/chi tiết, service dùng `OUTER APPLY` để tìm lượt khám có nhãn này và trả về `KetQuaChanDoan`, `KetQuaLoiDan`.

=> Đây là cách module chuyển tuyến "nối" kết quả tuyến trên về hồ sơ mà không cần thêm cột mới vào bảng giấy.

---

## 4. Controller chi tiết (API)

File: `apps/api/src/dieu-tri/chuyen-tuyen.controller.ts`  
Đăng ký tại: `apps/api/src/dieu-tri/dieu-tri.module.ts`  
Prefix global: `/api` (`apps/api/src/main.ts`)

### 4.1 Danh sách endpoint

| Method | Đường dẫn | Vai trò (`@Roles`) | Audit (`@GhiNhatKy`) | Hàm service |
|---|---|---|---|---|
| GET | `/api/chuyen-tuyen` | `BAC_SI`, `CHU_NHIEM` | - | `list()` |
| GET | `/api/chuyen-tuyen/nguon?idHv=` | `BAC_SI` | - | `nguon()` |
| GET | `/api/chuyen-tuyen/:id` | `BAC_SI`, `CHU_NHIEM` | `XEM / GIAY_CHUYEN_TUYEN` | `detail()` |
| POST | `/api/chuyen-tuyen` | `BAC_SI` | `THEM / GIAY_CHUYEN_TUYEN` | `create()` |
| POST | `/api/chuyen-tuyen/:id/duyet` | `CHU_NHIEM` | `DUYET / GIAY_CHUYEN_TUYEN` | `duyet()` |
| PUT | `/api/chuyen-tuyen/:id` | `BAC_SI` | `SUA / GIAY_CHUYEN_TUYEN` | `sua()` |
| POST | `/api/chuyen-tuyen/:id/huy` | `CHU_NHIEM`, `BAC_SI` | `HUY / GIAY_CHUYEN_TUYEN` | `huy()` |
| POST | `/api/chuyen-tuyen/:id/da-chuyen` | `BAC_SI` | `SUA / GIAY_CHUYEN_TUYEN` | `daChuyen()` |
| POST | `/api/chuyen-tuyen/:id/ket-qua` | `BAC_SI` | `SUA / GIAY_CHUYEN_TUYEN` | `ketQua()` |

**Ghi chú:**
- `GET /chuyen-tuyen/nguon` được khai báo trước `GET /chuyen-tuyen/:id` để chuỗi `"nguon"` không bị hiểu là `:id`.
- Controller chỉ nhận/ủy quyền/điều phối; nghiệp vụ nằm ở service.

### 4.2 Luồng cắt ngang khi đi qua Controller

```mermaid
flowchart LR
    A[View/Client gọi /api/...] --> B[JwtAuthGuard\nđọc cookie JWT, nạp user]
    B --> C[RolesGuard\nkiểm tra @Roles]
    C --> D[ValidationPipe\nvalidate + transform DTO]
    D --> E[ChuyenTuyenController]
    E --> F[ChuyenTuyenService]
    F --> G[(SQL Server)]
    F --> H[NhatKyInterceptor\nsau khi thành công: INSERT NHAT_KY]
    H --> I[JSON response]
    F -. lỗi THROW/constraint .-> J[SqlErrorFilter\nmap sang HTTP message VN]
```

---

## 5. Service chi tiết (nghiệp vụ)

File: `apps/api/src/dieu-tri/chuyen-tuyen.service.ts`

### 5.1 Máy trạng thái giấy chuyển tuyến

```mermaid
stateDiagram-v2
    [*] --> CHO_DUYET: create() (BAC_SI)
    CHO_DUYET --> DA_DUYET: duyet() (CHU_NHIEM)\nset ID_CN_Duyet
    CHO_DUYET --> HUY: huy() (CHU_NHIEM hoặc BAC_SI)
    DA_DUYET --> DA_CHUYEN: daChuyen() (BAC_SI)\n+ đóng BENH_AN nếu đang điều trị
    DA_CHUYEN --> HOAN_THANH: ketQua() (BAC_SI)\n+ INSERT LUOT_KHAM kết quả
    HUY --> [*]
    HOAN_THANH --> [*]
```

### 5.2 Quy tắc nghiệp vụ trong service

- **`withSession(pool, user, fn)`** (`apps/api/src/db/session.ts`):
  - Mở transaction.
  - Set `SESSION_CONTEXT` (`ID_ND`, `VAI_TRO`, `ID_TD`, reset `LY_DO_SUA`) để DB/RLS nhận đúng ngữ cảnh.
  - Commit khi thành công, rollback khi lỗi.

- **`list(user, query)`**:
  - JOIN `GIAY_CHUYEN_TUYEN` với `HOC_VIEN`, `DON_VI`, `NGUOI_DUNG`, `LUOT_KHAM`, `BENH_AN`.
  - `OUTER APPLY` lấy kết quả tuyến trên (lượt khám có nhãn).
  - Lọc theo `trangThai`, `idLk`; phân trang/sort bằng `offsetOf/sapXep/tiengViet`.
  - Che CCCD: `********` + 4 số cuối.

- **`detail(user, id)`**: truy vấn 1 giấy; không có -> `NotFoundException`.

- **`nguon(user, idHv)`**:
  - Trả 20 lượt khám gần nhất và danh sách bệnh án của học viên.
  - Không trả chẩn đoán (chỉ dữ liệu chọn hồ sơ nguồn).

- **`create(user, dto)`**:
  - Bắt buộc có `idLk` hoặc `idBa` (khớp `CK_GCT_Nguon`).
  - `assertCungHocVien()` kiểm tra nguồn thuộc đúng học viên.
  - INSERT `GIAY_CHUYEN_TUYEN` (tạm `SoGiay`), sau đó UPDATE `SoGiay = CT-<năm>-<ID_GCT>`.
  - `ID_BS_DeNghi` và `ID_NguoiLap` = `user.idNd`.

- **`sua(user, id, dto)`**:
  - Chỉ UPDATE khi `TrangThai = 'CHO_DUYET'`, ngược lại `ConflictException`.

- **`duyet()` / `huy()` / `daChuyen()` / `ketQua()`**:
  - Đều đi qua `chuyen()` để đổi trạng thái có điều kiện.
  - `daChuyen()` còn đóng `BENH_AN` (`DANG_DIEU_TRI -> DA_CHUYEN_TUYEN`, set `NgayRaVien`, `TinhTrangRaVien = N'Chuyển tuyến'`) nếu giấy gắn bệnh án nội trú.
  - `ketQua()` thêm `LUOT_KHAM` kết quả với nhãn chuyển tuyến.

- **`chuyen(tx, id, tu, den, idDuyet)` (private)**:
  - `UPDATE ... WHERE ID_GCT=@id AND TrangThai=@tu`.
  - Nếu `rowsAffected == 0` -> `ConflictException` (sai trạng thái hoặc không tồn tại).

---

## 6. View chi tiết (Frontend)

### 6.1 Màn hình và trách nhiệm

- **`apps/web/src/routes.tsx`**: route `/chuyen-tuyen` -> `ChuyenTuyenPage`.
- **`ChuyenTuyenPage.tsx`**:
  - Đọc vai trò bằng `useAuth()`.
  - Dùng `QueryTable` gọi `GET /chuyen-tuyen` (`queryKey: "chuyen-tuyen"`, có filter `trangThai`, phân trang).
  - Chủ nhiệm mặc định lọc `CHO_DUYET`.
  - Bác sĩ có nút "Lập giấy" (`CreateGiay`).
  - Cột thao tác: chủ nhiệm dùng `HoSoDuyet`; vai trò khác dùng `ThaoTacGiay`.
  - Bác sĩ thấy nút in (`InGiay`) khi giấy đã `DA_DUYET/DA_CHUYEN/HOAN_THANH`.

- **`CreateGiay.tsx`**:
  - Form lập giấy (`FormModal` + `useApiAction` POST `/chuyen-tuyen`).
  - Nếu mở độc lập: chọn học viên (`HocVienSelect`) và chọn hồ sơ nguồn (`ChonHoSo` gọi `GET /chuyen-tuyen/nguon?idHv=...`).
  - Nếu mở từ ngữ cảnh khác (có `nguon`): khóa học viên/nguồn.
  - Export `NoiDungGiay` để form sửa tái dùng.

- **`ThaoTacGiay.tsx`**:
  - Hiển thị nút theo `TrangThai` + `vaiTro`.
  - Gọi API đổi trạng thái/sửa/ghi kết quả bằng `useApiAction`.
  - Sau thành công invalidate query liên quan: `chuyen-tuyen`, `benh-an`, `ca-dieu-tri`, `luot-kham` (tùy hành động).

- **`HoSoDuyet.tsx`**:
  - Drawer hiển thị chi tiết giấy + `TienSu` (`pages/kham-benh/TienSu.tsx`) theo `ID_HV`.
  - Footer có `ThaoTacGiay` cho chủ nhiệm.

- **`InGiay.tsx`**:
  - Render mẫu in MB08 từ dữ liệu `GiayChuyen` đã có (không gọi API mới).

### 6.2 Luồng View -> API (ví dụ: lập giấy)

```mermaid
sequenceDiagram
    autonumber
    actor BS as Bác sĩ
    participant V as View<br/>ChuyenTuyenPage/CreateGiay
    participant API as API client<br/>api() / useApiAction()
    participant C as Controller<br/>ChuyenTuyenController
    participant S as Service<br/>ChuyenTuyenService
    participant DB as SQL Server

    BS->>V: Chọn học viên
    V->>API: GET /api/chuyen-tuyen/nguon?idHv=...
    API->>C: GET /chuyen-tuyen/nguon
    C->>S: nguon(user, idHv)
    S->>DB: SELECT LUOT_KHAM/BENH_AN (withSession)
    DB-->>V: Danh sách hồ sơ nguồn

    BS->>V: Nhập nội dung + bấm Lưu
    V->>API: POST /api/chuyen-tuyen (DTO)
    API->>C: POST /chuyen-tuyen
    C->>S: create(user, dto)
    S->>DB: kiểm tra nguồn + INSERT GIAY + UPDATE SoGiay
    DB-->>S: ID_GCT
    S-->>C: { idGct }
    C-->>API: 200 JSON
    Note over C,DB: NhatKyInterceptor ghi NHAT_KY sau khi thành công
    API-->>V: toast thành công + invalidate ["chuyen-tuyen"]
    V->>API: refetch GET /chuyen-tuyen
```

---

## 7. Luồng hoạt động end-to-end (đi từng lớp)

### 7.1 Lập giấy (từ màn Chuyển tuyến)

1. **View** (`ChuyenTuyenPage.tsx` -> `CreateGiay.tsx`): bác sĩ chọn học viên, chọn hồ sơ nguồn (`GET /chuyen-tuyen/nguon?idHv`), nhập nội dung, submit.
2. **Controller** (`chuyen-tuyen.controller.ts`): `POST /chuyen-tuyen`, `@Roles('BAC_SI')`, `@GhiNhatKy('THEM','GIAY_CHUYEN_TUYEN')`, nhận `CreateGiayDto`.
3. **Service** (`chuyen-tuyen.service.ts#create`): `withSession` -> kiểm tra có `idLk/idBa` -> `assertCungHocVien` -> INSERT giấy -> sinh `SoGiay`.
4. **Model/DB**: ghi `GIAY_CHUYEN_TUYEN` trạng thái `CHO_DUYET`; sau thành công interceptor ghi `NHAT_KY`.
5. **View**: `useApiAction` toast + invalidate `chuyen-tuyen` -> `QueryTable` refetch.

### 7.2 Lập giấy từ ngữ cảnh khác (tái dùng View)

- **Từ ca khám**: `pages/kham-benh/useXuTri.ts` xác định hướng xử trí; `pages/kham-benh/XuTri.tsx` hiển thị `CreateGiay` với `nguon={idHv,idLk,ten}`.
- **Từ bệnh án**: `pages/benh-an/ChiTietBenhAn.tsx` hiển thị `CreateGiay` với `nguon={idHv,idBa,ten}`.
- Sau đó luồng đi tiếp như mục 7.1 (bỏ bước chọn hồ sơ vì đã có ngữ cảnh).

```mermaid
flowchart TD
    A[Ca khám / XuTri.tsx\nnguồn = lượt khám] --> D[CreateGiay.tsx]
    B[Chi tiết bệnh án\nChiTietBenhAn.tsx\nnguồn = bệnh án] --> D
    C[Màn /chuyen-tuyen\nChuyenTuyenPage.tsx] --> D
    D --> E[POST /api/chuyen-tuyen]
    E --> F[ChuyenTuyenService.create]
    F --> G[(GIAY_CHUYEN_TUYEN)]
```

### 7.3 Duyệt / Không duyệt

1. **View** (`HoSoDuyet.tsx` + `ThaoTacGiay.tsx`): chủ nhiệm xem chi tiết + tiền sử, bấm Duyệt/Không duyệt.
2. **Controller**: `POST /:id/duyet` (`CHU_NHIEM`, `DUYET`) hoặc `POST /:id/huy` (`CHU_NHIEM|BAC_SI`, `HUY`).
3. **Service**: `chuyen()` đổi `CHO_DUYET -> DA_DUYET` (gán `ID_CN_Duyet`) hoặc `CHO_DUYET -> HUY`.
4. **Model/DB**: UPDATE `GIAY_CHUYEN_TUYEN`; ràng buộc `CK_GCT_DaDuyet` đảm bảo giấy đã duyệt có người duyệt.
5. **View**: invalidate cache và refetch.

### 7.4 Sửa giấy chờ duyệt

1. **View**: `ThaoTacGiay.tsx` hiển thị "Sửa" khi `CHO_DUYET` và vai trò là `BAC_SI`; mở `SuaGiay` (tái dùng `NoiDungGiay`).
2. **Controller**: `PUT /:id` (`BAC_SI`, `SUA`).
3. **Service**: `UPDATE` chỉ khi `TrangThai = 'CHO_DUYET'`, ngược lại `ConflictException`.
4. **Model/DB**: chỉ bản ghi chờ duyệt được sửa nội dung.
5. **View**: toast + refetch.

### 7.5 Đánh dấu "Đã chuyển đi"

1. **View**: bác sĩ bấm "Đã chuyển đi" khi giấy đang `DA_DUYET`.
2. **Controller**: `POST /:id/da-chuyen` (`BAC_SI`, `SUA`).
3. **Service**: `chuyen(DA_DUYET -> DA_CHUYEN)`; nếu có bệnh án đang `DANG_DIEU_TRI` thì cập nhật `BENH_AN` -> `DA_CHUYEN_TUYEN`, set `NgayRaVien`, `TinhTrangRaVien`.
4. **Model/DB**: cập nhật `GIAY_CHUYEN_TUYEN` và có thể cập nhật `BENH_AN`.
5. **View**: invalidate `chuyen-tuyen`, `benh-an`, `ca-dieu-tri`.

### 7.6 Ghi kết quả từ tuyến trên

1. **View**: bác sĩ bấm "Ghi kết quả" khi `DA_CHUYEN`, nhập `chanDoan/loiDan/nhomBenh`.
2. **Controller**: `POST /:id/ket-qua` (`BAC_SI`, `SUA`), body `KetQuaChuyenDto`.
3. **Service**: `chuyen(DA_CHUYEN -> HOAN_THANH)`; INSERT `LUOT_KHAM` mới (`NGOAI_TRU`) với nhãn `[Kết quả chuyển tuyến <SoGiay>]`.
4. **Model/DB**: thêm lượt khám kết quả; `list/detail` ghép lại bằng `OUTER APPLY` theo nhãn.
5. **View**: invalidate `chuyen-tuyen`, `benh-an`, `ca-dieu-tri`, `luot-kham`; UI hiển thị kết quả.

### 7.7 Xem / In

- **Xem danh sách**: `QueryTable` -> `GET /chuyen-tuyen` -> `list()` -> DB.
- **Xem chi tiết (có audit)**: `HoSoDuyet`/truy cập chi tiết -> `GET /chuyen-tuyen/:id` (`@GhiNhatKy XEM`) -> `detail()`.
- **In**: `InGiay.tsx` render từ dữ liệu `GiayChuyen` có sẵn qua `PrintSheet` (không gọi API mới).

---

## 8. Kiểm soát an toàn & nhất quán

- **Xác thực/phân quyền ứng dụng**: `JwtAuthGuard` + `RolesGuard` (global) + `@Roles` tại controller.
- **RLS/ngữ cảnh DB**: `withSession()` set `SESSION_CONTEXT` trước truy vấn nghiệp vụ.
- **Audit**: `@GhiNhatKy` + `NhatKyInterceptor` ghi `NHAT_KY` sau khi thao tác thành công.
- **Nhất quán trạng thái**: điều kiện `WHERE TrangThai=@tu` trong `chuyen()` + CHECK constraint DB.
- **Nhất quán nguồn hồ sơ**: kiểm tra input ở DTO/service + `assertCungHocVien()` + FK/constraint DB.
- **Lỗi thân thiện**: `SqlErrorFilter` map lỗi SQL THROW/constraint thành thông điệp tiếng Việt.

---

## 9. Tóm tắt nhanh để báo cáo

- **1 cụm nghiệp vụ, nhiều luồng**: lập, duyệt/không duyệt, sửa, đã chuyển đi, ghi kết quả, xem/in.
- **MVC rõ**:
  - *Model*: schema SQL + DTO + type TS.
  - *Controller*: endpoint NestJS + RBAC + audit.
  - *Service*: transaction + SQL + luật trạng thái.
  - *View*: trang/form/table/action React.
- **State machine là trung tâm**: mọi chuyển trạng thái đi qua `chuyen()` với điều kiện trạng thái nguồn.
- **Liên module**: có thể lập giấy từ màn chuyển tuyến, từ ca khám (`XuTri`), hoặc từ bệnh án (`ChiTietBenhAn`).
- **Thiết kế kết quả tuyến trên**: không lưu cột riêng ở giấy; lưu bằng `LUOT_KHAM` gắn nhãn rồi JOIN ngược khi hiển thị.
- **Tác dụng phụ quan trọng**: `daChuyen()` có thể đóng `BENH_AN` nội trú liên quan.

## 10. Ghi chú kiểm tra khi demo/code review

- Trong `db/qlsk_schema_sqlserver.sql` hiện thấy grant `GIAY_CHUYEN_TUYEN` cho `r_van_thu` và `r_chu_nhiem` (chưa thấy grant trực tiếp cho `r_bac_si`), trong khi API/UI cho phép `BAC_SI` thao tác. Khi báo cáo/demo cần đối chiếu với migration/quyền thực tế trên môi trường DB đang chạy.
- Kết quả tuyến trên đang được "neo" bằng nhãn text trong `LUOT_KHAM.TrieuChung`; đây là quyết định thiết kế hiện tại của code, nên nêu rõ khi trình bày trade-off.
