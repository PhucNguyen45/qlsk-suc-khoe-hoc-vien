# Thiết kế web app demo: Quản lý hồ sơ sức khỏe học viên

Ngày: 2026-12-07
Trạng thái: **Đã duyệt phạm vi, cập nhật theo yêu cầu "dựng theo schema, không thêm bớt"**
Người đọc: nhóm sinh viên triển khai (đọc được báo cáo và schema SQL Server)

> **Cập nhật phạm vi:** Không sửa `db/qlsk_schema_sqlserver.sql`. Mục 6 (K3–K6 thêm cột, mã hóa, bảng nhật ký truy cập) **bị bỏ**: các mục này được ghi nhận là điểm chưa hoàn thành so với báo cáo. Chỉ được thêm dữ liệu seed và script tạo login ứng dụng (không đổi cấu trúc bảng). Kế hoạch triển khai: `docs/superpowers/plans/2026-12-07-qlsk-demo.md`.

## 1. Mục đích và lý do

Báo cáo bài tập lớn (Bảng 5.2) ghi cả 16 mô đun ở trạng thái "chưa làm". Web app này là bản demo chạy được, làm bằng chứng cho CLO2 (xây dựng ứng dụng đáp ứng yêu cầu cơ bản của bài toán quản lý) và kiểm chứng các kiểm soát ở Chương 4 (K1–K8).

Thành công nghĩa là: chạy được kịch bản demo ở mục 8 trên một máy, với đủ 5 vai trò, dữ liệu giả lập, và các kiểm soát phân quyền/RLS/nhật ký hoạt động thật, không chỉ mô tả trên giấy.

## 2. Mục tiêu, không mục tiêu, phản mục tiêu

**Mục tiêu**

- Luồng chính: quân y tiểu đoàn lập yêu cầu → bác sĩ tiếp nhận, khám, trả kết quả tóm tắt → chủ nhiệm duyệt phiếu → quân y tiểu đoàn xem kết quả.
- Phân quyền theo vai trò và theo tiểu đoàn (RLS) được thực thi, không chỉ hiển thị trên giao diện.
- Báo cáo thống kê theo loại sức khỏe và nhóm bệnh.

**Không mục tiêu (giai đoạn này)**

- Bệnh án nội trú, diễn biến điều trị, kết thúc điều trị (M07, M08, M10).
- Giấy chuyển tuyến (M11, M12). Schema đã có bảng, để giai đoạn sau.
- ISR và phần tự động hóa chỉ huy (Chương 6–8).
- Triển khai thật trên LAN của Học viện, sao lưu, HA.
- Hệ thống có hạn xử lý và cảnh báo quá hạn tự động (K6) ở mức giao diện đầy đủ. Chỉ thêm cột và hiển thị.

**Phản mục tiêu** (thất bại dù chạy được)

- Quân y tiểu đoàn thấy được hồ sơ tiểu đoàn khác.
- Sửa được phiếu đã duyệt mà không có lý do và không có dấu vết.
- Dữ liệu CCCD/BHYT ở dạng rõ trong CSDL sau khi đã chọn mã hóa (xem mục 6).

## 3. Ràng buộc

- Schema: `db/qlsk_schema_sqlserver.sql`, yêu cầu SQL Server 2016 SP1+. Dùng SQL Server 2022 trong Docker trên WSL2.
- Nghiệp vụ nằm trong các thủ tục `usp_*`. Backend gọi thủ tục, không viết lại logic chuyển trạng thái.
- Stack đã chọn: NestJS + React + TypeScript.
- Tài khoản kết nối CSDL của ứng dụng không được là `sa` hoặc `db_owner`, vì RLS sẽ bị bỏ qua (schema, mục phần 12).
- Không dùng dịch vụ đám mây công cộng (báo cáo mục 4.1.1).

## 4. Các lựa chọn đã cân nhắc

| Phương án                                     | Ưu                                                                                                       | Nhược                                                       | Kết luận |
| ------------------------------------------------ | --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- | ---------- |
| **NestJS + React + TS** (nhóm đã chọn) | Một ngôn ngữ xuyên suốt; module/guard/pipe rõ ràng cho phân quyền; hợp với yêu cầu chia lớp | Nhiều boilerplate; cần viết lớp gọi thủ tục thủ công | Dùng      |
| ASP.NET Core + React                             | Khớp SQL Server nhất                                                                                    | Nhóm không chọn                                            | Không     |
| FastAPI + React                                  | Gọn, nhanh dựng                                                                                         | Không còn là lựa chọn của nhóm                         | Không     |

Chọn lớp truy cập CSDL: driver `mssql` (tedious) gọi trực tiếp thủ tục và view. Không dùng TypeORM/Prisma vì schema dựa vào thủ tục, RLS và `SESSION_CONTEXT`, các ORM không biểu diễn tốt những thứ này. *(Quyết định của mình, nhóm có thể đổi.)*

## 5. Kiến trúc

```
Trình duyệt (React + Vite + TS)
    │  HTTPS nội bộ, cookie httpOnly (JWT ngắn hạn)
    ▼
NestJS API
  ├─ AuthModule        đăng nhập, khóa sau 5 lần sai, JWT
  ├─ Guards            RolesGuard + ScopeGuard (ID_TD)
  ├─ DbModule          pool mssql; SessionContextInterceptor
  ├─ DotKhamModule     M01
  ├─ YeuCauModule      M05 (gọi usp_TaoYeuCauKham, usp_CapNhatTrangThaiYeuCau)
  ├─ KhamModule        M02, M03, M06 (usp_TraKetQuaTomTat, usp_DuyetPhieuKham)
  ├─ DonThuocModule    M09
  ├─ HocVienModule     đọc qua v_TD_HocVien / HOC_VIEN
  ├─ BaoCaoModule      M13, M14 (v_BaoCao_*)
  ├─ NhatKyModule      M16 (đọc NHAT_KY, ghi lượt xem)
  └─ AdminModule       M15 tài khoản, đơn vị
    │  mssql (một tài khoản ứng dụng có quyền hẹp)
    ▼
SQL Server 2022 (Docker)  ←  db/qlsk_schema_sqlserver.sql, db/seed.sql
```

### 5.1 Cấu trúc thư mục

```
health-management/
  db/
    qlsk_schema_sqlserver.sql  (schema gốc, không sửa)
    seed.sql                 dữ liệu giả lập, đơn vị, tài khoản, bảng chuyển trạng thái
  backend/                   NestJS
  frontend/                  React + Vite + TS
  docker-compose.yml         SQL Server 2022
  docs/superpowers/specs/    tài liệu này
```

### 5.2 Hai lớp xác thực và phân quyền (bắt buộc)

Hệ thống có đúng hai lớp xác thực và phân quyền:

- **Lớp 1: backend NestJS.** Xác thực người dùng và kiểm tra vai trò, phạm vi trên mọi request. Đây là lớp chính.
- **Lớp 2: CSDL SQL Server.** RLS, thủ tục `usp_*` và trigger, dựa vào `SESSION_CONTEXT` mà backend đặt cho mỗi request.

Frontend không phải lớp xác thực. Route guard và menu theo vai trò chỉ để hiển thị, có thể bị vượt qua.

Chi tiết lớp 1:

1. `JwtAuthGuard` đọc `ID_ND`, `VaiTro`, `ID_TD` từ token, và kiểm tra `TrangThai = 'HOAT_DONG'` trong CSDL.
2. `RolesGuard` chặn theo vai trò trên từng route.
3. `ScopeGuard` với quân y tiểu đoàn: mọi tham số `ID_HV`, `ID_YC`, `ID_LICH` phải thuộc `ID_TD` của người dùng. Không đủ điều kiện thì trả 404, không trả 403, để không lộ sự tồn tại của hồ sơ.

### 5.3 Đặt SESSION_CONTEXT với connection pool (điểm dễ sai)

`SESSION_CONTEXT` gắn với một connection, còn pool thì đổi connection giữa các request. Quy tắc:

- Mỗi request mở một `sql.Transaction` (hoặc giữ một connection) và đặt ngữ cảnh ngay đầu transaction đó:
  `EXEC sp_set_session_context N'ID_ND', @id;` `N'VAI_TRO'`, `N'ID_TD'` (không dùng `@read_only = 1`, vì không reset được khi connection trở lại pool).
- Sau đó mới gọi thủ tục hoặc truy vấn trong cùng transaction.
- Test bắt buộc: hai request liên tiếp cùng một connection, vai trò khác nhau, không lộ quyền của request trước.

### 5.4 Ánh xạ mã lỗi CSDL sang HTTP

Thủ tục ném `THROW 500xx`. Một exception filter ánh xạ:

| Mã                                 | HTTP | Ý nghĩa                                                            |
| ----------------------------------- | ---- | -------------------------------------------------------------------- |
| 50020, 50032–50034, 50050, 50060   | 403  | Vai trò không được phép                                        |
| 50021, 50030                        | 404  | Không thuộc phạm vi hoặc không tìm thấy                       |
| 50031, 50041, 50051, 50061          | 409  | Sai trạng thái                                                     |
| 50036                               | 401  | Tài khoản không hợp lệ hoặc bị khóa                          |
| 50040, 50090                        | 403  | Chỉ bác sĩ được trả kết quả / nhật ký không được sửa |
| 50040 (trigger, phiếu đã duyệt) | 409  | Phiếu đã duyệt, cần lý do                                      |

Lưu ý: `50040` được dùng ở cả `usp_TraKetQuaTomTat` và trigger `trg_PhieuKham_KhoaSauDuyet`. Filter cần dựa vào nội dung thông báo hoặc đổi mã một trong hai (việc của nhóm, xem mục 11).

## 6. Quyết định mở: các mục K3–K6 trong báo cáo (Bảng 4.1, 4.2)

Schema hiện chưa có các mục này. Mình đề xuất mặc định như dưới, và **chờ nhóm xác nhận**:

| Mã | Việc                                                                                                  | Mặc định đề xuất                                                                                                                                                                                                  | Lý do                                                   |
| --- | ------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| K3  | `NgayCapNhat`, `ID_NguoiCapNhat` trên PHIEU_KHAM, BENH_AN, DON_THUOC, GIAY_CHUYEN_TUYEN, HOC_VIEN | Làm, chỉ thêm cột, qua `bo_sung_K3_K6.sql`                                                                                                                                                                        | Rẻ, rõ, khớp báo cáo                                |
| K4  | Ghi lượt xem hồ sơ                                                                                 | Làm ở backend: bảng `NHAT_KY_TRUY_CAP` (chỉ ghi thêm, có trigger chặn UPDATE/DELETE giống `NHAT_KY`)                                                                                                        | Schema hiện chỉ ghi thao tác ghi                      |
| K5  | Mã hóa CCCD, BHYT                                                                                    | Làm ở tầng app, AES-256-GCM, khóa đọc từ biến môi trường, không lưu trong CSDL. Thêm cột `SoCCCD_Hash` (HMAC-SHA256) để giữ UNIQUE và tra cứu. `SoCCCD` và `SoBHYT` đổi sang `VARBINARY` | Khớp K5. Cần đổi `UQ_HOC_VIEN_CCCD` sang cột hash |
| K6  | Hạn xử lý yêu cầu                                                                                 | Thêm `YEU_CAU_KHAM.HanXuLy`; hiển thị quá hạn trên hàng đợi bác sĩ. Không làm job cảnh báo tự động                                                                                                  | Giữ phạm vi nhỏ                                       |

Nếu nhóm chọn không làm K5, cần ghi rõ đây là điểm chưa hoàn thành trong báo cáo (mục "Hạn chế").

## 7. Thiết kế chi tiết

### 7.1 API (tiền tố `/api`)

| Nhóm               | Route                                                                                                                                     | Vai trò                                                                       |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Auth                | `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`                                                                             | tất cả                                                                       |
| Đơn vị           | `GET /don-vi`                                                                                                                           | QUAN_TRI, VAN_THU, CHU_NHIEM                                                   |
| Đợt khám         | `POST /dot-kham`, `GET /dot-kham`, `POST /dot-kham/:id/gui-lich`                                                                    | VAN_THU                                                                        |
| Lịch               | `GET /lich/cua-toi`, `POST /lich/:id/xac-nhan` (`usp_XacNhanLichDot`)                                                               | QUAN_Y_TD                                                                      |
| Học viên          | `GET /hoc-vien` (theo phạm vi), `GET /hoc-vien/:id`                                                                                  | QUAN_Y_TD (scope), VAN_THU, BAC_SI, CHU_NHIEM                                  |
| Yêu cầu khám     | `POST /yeu-cau`, `GET /yeu-cau`, `PATCH /yeu-cau/:id/trang-thai`                                                                    | QUAN_Y_TD (tạo, gửi lại/hủy), BAC_SI (tiếp nhận, trả lại, đang khám) |
| Kết quả tóm tắt | `POST /yeu-cau/:id/ket-qua` (`usp_TraKetQuaTomTat`), `GET /yeu-cau/:id/ket-qua`                                                     | BAC_SI; QUAN_Y_TD đọc (qua `v_TD_KetQuaTomTat`)                            |
| Phiếu khám        | `POST /phieu-kham`, `PUT /phieu-kham/:id` (khi chưa duyệt), `POST /phieu-kham/:id/chi-tieu`, `POST /phieu-kham/:id/chuyen-khoa` | BAC_SI                                                                         |
| Duyệt              | `GET /phieu-kham/cho-duyet`, `POST /phieu-kham/:id/duyet` (`usp_DuyetPhieuKham`)                                                    | CHU_NHIEM                                                                      |
| Đơn thuốc        | `POST /don-thuoc`, `GET /don-thuoc?hocVienId=`                                                                                        | BAC_SI                                                                         |
| Báo cáo           | `GET /bao-cao/loai-suc-khoe`, `GET /bao-cao/nhom-benh`                                                                                | CHU_NHIEM, VAN_THU                                                             |
| Admin               | `GET/POST/PATCH /tai-khoan`, `GET /nhat-ky`                                                                                           | QUAN_TRI                                                                       |

Ghi chú:

- `POST /phieu-kham` và `PUT` không có thủ tục riêng trong schema. Ghi trực tiếp qua bảng được cấp quyền `r_bac_si`. Trong demo, giữ trong cùng một transaction với kiểm tra `TrangThai`.
- Khi sửa phiếu đã duyệt, backend đặt `SESSION_CONTEXT N'LY_DO_SUA'` để trigger cho phép và ghi nhật ký. Đây là đường duy nhất để sửa.
- Chỉ có `usp_TaoYeuCauKham`, `usp_CapNhatTrangThaiYeuCau`, `usp_TraKetQuaTomTat`, `usp_XacNhanLichDot`, `usp_DuyetPhieuKham` là thủ tục. Các route khác là truy vấn/ghi trực tiếp, nên ràng buộc phải có trong code hoặc trong CHECK của schema.

### 7.2 Frontend

- Đăng nhập một màn hình; sau đăng nhập chuyển đến giao diện theo vai trò. Route guard ở React chỉ để ẩn menu, không phải lớp bảo mật.
- Thư viện: React Router, TanStack Query, một bộ UI (Ant Design, *mình chọn*, giúp dựng bảng và form nhanh).
- Các màn hình:
  - Văn thư: đợt khám, lịch theo tiểu đoàn.
  - Quân y TD: học viên của tiểu đoàn, tạo yêu cầu, xác nhận lịch, xem kết quả tóm tắt.
  - Bác sĩ: hàng đợi yêu cầu (có cột hạn xử lý), form phiếu khám (chỉ tiêu, điểm chuyên khoa), đơn thuốc, trả kết quả.
  - Chủ nhiệm: hàng đợi chờ duyệt, báo cáo.
  - Quản trị: tài khoản, nhật ký.

### 7.3 Dữ liệu seed (`db/seed.sql`)

- `DON_VI`: 1 Tiểu đoàn 1, 1 Tiểu đoàn 2 (mỗi tiểu đoàn 2 đại đội, 2 lớp), để demo RLS.
- `NGUOI_DUNG`: một tài khoản mỗi vai trò, và hai quân y TD (TD1, TD2). Mật khẩu băm bằng argon2, mật khẩu demo ghi trong README, không commit vào repo ngoài file này.
- `CHUYEN_TRANG_THAI_YC`: **schema không có dữ liệu này, và thiếu nó thì mọi chuyển trạng thái đều lỗi 50031.** Mình đề xuất bộ tối thiểu, *mình tự quyết*:
  DA_GUI→DA_TIEP_NHAN, DA_GUI→DA_HUY, DA_GUI→TRA_LAI, TRA_LAI→DA_GUI, TRA_LAI→DA_HUY, DA_TIEP_NHAN→DANG_KHAM, DA_TIEP_NHAN→TRA_LAI, DANG_KHAM→DA_CO_KET_QUA.
- `DANH_MUC_CHUYEN_KHOA`, `DANH_MUC_CHI_TIEU`: danh mục tối thiểu (ví dụ thị lực, thính lực, huyết áp; các chuyên khoa theo Phụ lục I của báo cáo).
- Học viên giả lập: khoảng 40 người, số CCCD giả, không trùng dữ liệu thật.

### 7.4 Kiểm thử

- Backend: Jest + supertest chạy trên SQL Server trong Docker. Bắt buộc có:
  - Quân y TD1 gọi `GET /hoc-vien/:id` của TD2 → 404.
  - Sửa phiếu đã duyệt không có `LY_DO_SUA` → 409, không sinh bản ghi lỗi.
  - Thử tiếp nhận yêu cầu bằng quân y TD → 403.
  - Hai request liên tiếp cùng connection, vai trò khác nhau (mục 5.3).
  - Nhật ký: `NHAT_KY` không sửa/xóa được.
- Frontend: một bộ Playwright chạy kịch bản demo mục 8 (smoke test).

### 7.5 Vận hành demo

- `docker compose up -d` (SQL Server), `db/qlsk_schema_sqlserver.sql` → `seed.sql` → `setup_login.sql`.
- `npm run start:dev` ở `backend/`, `npm run dev` ở `frontend/`.
- Biến môi trường: `DB_*`, `JWT_SECRET`, `FIELD_ENC_KEY` (K5), `HMAC_KEY` (K5). Không commit `.env`.

## 8. Kịch bản demo (chấp nhận)

1. Quân y TD1 tạo yêu cầu khám cho học viên thuộc TD1.
2. Bác sĩ tiếp nhận, ghi chỉ tiêu, điểm chuyên khoa, kê đơn, trả kết quả tóm tắt.
3. Chủ nhiệm duyệt phiếu. Thử sửa phiếu đã duyệt: bị chặn, có lý do thì được và ghi nhật ký.
4. Quân y TD2 đăng nhập, không thấy học viên TD1 (404).
5. Quản trị xem nhật ký lượt xem và thao tác.
6. Chủ nhiệm xem báo cáo theo loại sức khỏe.

## 9. Điểm rủi ro

- SESSION_CONTEXT và pool (mục 5.3): sai là lộ quyền. Có test bắt buộc.
- Nhiều thủ tục dùng chung mã lỗi 50040 (mục 5.4).
- Schema thiếu dữ liệu seed: phải có `seed.sql` trước khi chạy được luồng nào.
- Một số ràng buộc trong báo cáo chỉ đúng khi app kết nối bằng tài khoản hẹp (`r_*`). Nếu kết nối bằng `db_owner`, RLS và GRANT đều không có hiệu lực. Nhóm cần tạo login riêng, hoặc chấp nhận và ghi nhận trong báo cáo.

## 10. Phần để builder tự quyết (mình chọn, ghi rõ)

- Cấu trúc module NestJS theo mục 5, tên file theo chuẩn NestJS CLI.
- Dùng argon2 cho băm mật khẩu.
- Ant Design làm UI.
- Phân trang bằng `OFFSET/FETCH`, mặc định 20 dòng.
- Định dạng ngày giờ theo `Asia/Ho_Chi_Minh` ở frontend.

## 11. Cần nhóm xác nhận

1. Mặc định K3, K4, K5, K6 ở mục 6 có được chấp nhận không? Nếu không, mục nào bỏ.
2. Mã lỗi `50040` trùng nhau: đổi mã trong trigger hay trong thủ tục?
3. Bộ chuyển trạng thái ở mục 7.3 có đúng với nghiệp vụ không?

Sau khi nhóm duyệt tài liệu này, bước tiếp theo là lập kế hoạch triển khai (writing-plans) trước khi viết mã.
