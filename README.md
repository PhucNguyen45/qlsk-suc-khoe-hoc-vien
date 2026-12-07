# QLSK — Quản lý hồ sơ sức khỏe học viên

Hệ thống thông tin quản lý hồ sơ sức khỏe học viên tại Bệnh xá Khu A — Học viện Kỹ thuật Quân sự.

![Node.js](https://img.shields.io/badge/Node.js-22_LTS-339933?logo=node.js&logoColor=white)
![NestJS](https://img.shields.io/badge/NestJS-11-E0234E?logo=nestjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![SQL Server](https://img.shields.io/badge/SQL_Server-2022-CC2927?logo=microsoftsqlserver&logoColor=white)
![Trạng thái](https://img.shields.io/badge/status-in%20progress-yellow)

> **Trạng thái hiện tại:** cơ sở dữ liệu và dữ liệu mẫu đã hoàn chỉnh; API và giao diện web **chưa có mã nguồn**, đang được triển khai theo kế hoạch 16 task trong [`docs/superpowers/plans/2026-12-07-qlsk-demo.md`](docs/superpowers/plans/2026-12-07-qlsk-demo.md). Báo cáo bài tập lớn ghi nhận cả 16 mô đun ở trạng thái "chưa làm (đã thiết kế)"; repo này bổ sung phần CSDL, dữ liệu seed và kế hoạch để bắt đầu lập trình.

## Mục lục

- [Giới thiệu](#giới-thiệu)
- [Trạng thái dự án](#trạng-thái-dự-án)
- [Phân tích nghiệp vụ](#phân-tích-nghiệp-vụ)
- [Phạm vi](#phạm-vi)
- [Kiến trúc](#kiến-trúc)
- [Công nghệ](#công-nghệ)
- [Cấu trúc thư mục](#cấu-trúc-thư-mục)
- [Yêu cầu hệ thống](#yêu-cầu-hệ-thống)
- [Cài đặt và chạy cơ sở dữ liệu](#cài-đặt-và-chạy-cơ-sở-dữ-liệu)
- [Biến môi trường](#biến-môi-trường)
- [Tài khoản demo](#tài-khoản-demo)
- [Kiểm thử](#kiểm-thử)
- [Kịch bản demo](#kịch-bản-demo)
- [Lộ trình](#lộ-trình)
- [Giới hạn và điểm chưa hoàn thành](#giới-hạn-và-điểm-chưa-hoàn-thành)
- [Tài liệu](#tài-liệu)
- [Đóng góp](#đóng-góp)
- [Bảo mật và dữ liệu](#bảo-mật-và-dữ-liệu)
- [Giấy phép](#giấy-phép)

## Giới thiệu

Tại Học viện Kỹ thuật Quân sự, học viên học tập và huấn luyện với cường độ cao, nên công tác theo dõi sức khỏe cần được thực hiện thường xuyên và chính xác. Hiện nay hồ sơ phần lớn vẫn là giấy: quân y tiểu đoàn lập giấy đề nghị khám, chuyển đến Bệnh xá, rồi theo dõi tiến độ bằng liên hệ trực tiếp; kết quả khám quay về đơn vị qua giấy tờ; báo cáo định kỳ phải đối chiếu nhiều nguồn.

Dự án nghiên cứu, phân tích và thiết kế một hệ thống thông tin hỗ trợ số hóa công tác quản lý hồ sơ sức khỏe học viên, tập trung vào phối hợp giữa **quân y tiểu đoàn** và **Bệnh xá**:

- Quản lý tập trung hồ sơ học viên: thông tin cá nhân, tiền sử dị ứng, kết quả khám, quá trình điều trị.
- Số hóa luồng yêu cầu khám và trả kết quả tóm tắt giữa tiểu đoàn và Bệnh xá.
- Thống kê, báo cáo tình hình sức khỏe theo đơn vị và nhóm bệnh.
- Phân quyền theo vai trò, giới hạn dữ liệu theo tiểu đoàn và ghi nhật ký phục vụ truy vết.

Đây là bài tập lớn học phần **Hệ thống thông tin hỗ trợ quản lý trong quân đội**. Bản demo chạy được là minh chứng cho chuẩn đầu ra **CLO2** (xây dựng ứng dụng đáp ứng yêu cầu cơ bản của bài toán quản lý) và kiểm chứng các giải pháp kiểm soát **K1–K8** ở Chương 4 của báo cáo.

## Trạng thái dự án

| Thành phần | Trạng thái | Ghi chú |
|---|---|---|
| Thiết kế hệ thống | ✅ Hoàn chỉnh | [`docs/superpowers/specs/2026-12-07-qlsk-demo-design.md`](docs/superpowers/specs/2026-12-07-qlsk-demo-design.md) |
| Kế hoạch triển khai | ✅ Hoàn chỉnh | 16 task, có tiêu chí kiểm thử từng task |
| CSDL SQL Server | ✅ Hoàn chỉnh | 21 bảng, 6 view, 5 thủ tục, 2 trigger, RLS, 5 role |
| Dữ liệu seed | ✅ Hoàn chỉnh | 40 học viên, 6 tài khoản, danh mục, đợt khám mẫu |
| API NestJS (`apps/api`) | ⬜ Chưa có mã | Thư mục mới chỉ có `.gitkeep`; Task 3–12 |
| Web React (`apps/web`) | ⬜ Chưa có mã | Thư mục mới chỉ có `.gitkeep`; Task 13–15 |
| Docker Compose, script bootstrap | ⬜ Chưa có | Task 1; hiện chạy CSDL thủ công bằng `docker run` |
| Login ứng dụng (`db/setup_login.sql`) | ⬜ Chưa có | Task 2; tạm dùng `sa` để nạp CSDL, không dùng cho ứng dụng |
| Kiểm thử tự động | ⬜ Chưa có | Jest + supertest, Vitest, Playwright; Task 3–16 |

Bảng đối chiếu 16 mô đun với trạng thái trong báo cáo nằm ở Bảng 5.2; README này không tuyên bố mô đun nào đã hoàn thành khi chưa có mã chạy được.

## Phân tích nghiệp vụ

Hệ thống có năm vai trò:

| Vai trò | Trách nhiệm chính |
|---|---|
| Văn thư bệnh xá | Lập đợt khám, gửi lịch theo tiểu đoàn, quản lý hồ sơ học viên, giấy chuyển tuyến, báo cáo |
| Bác sĩ | Tiếp nhận và khám yêu cầu, lập phiếu khám, ghi lượt khám, kê đơn, trả kết quả tóm tắt |
| Chủ nhiệm quân y | Duyệt kết luận khám, xem báo cáo; phiếu đã duyệt bị khóa, chỉ sửa được khi có lý do |
| Quân y tiểu đoàn | Lập yêu cầu khám cho học viên của tiểu đoàn mình, xác nhận lịch đợt, xem kết quả tóm tắt |
| Quản trị viên | Tạo/khóa tài khoản, gán vai trò và phạm vi đơn vị, xem nhật ký; không xem dữ liệu y tế |

Hai quy trình chính:

1. **Khám sức khỏe định kỳ:** văn thư lập đợt và gửi lịch → quân y tiểu đoàn xác nhận → bác sĩ nhập chỉ tiêu, điểm chuyên khoa, phân loại sức khỏe → chủ nhiệm duyệt → phiếu bị khóa, số liệu vào báo cáo.
2. **Khám và điều trị:** quân y tiểu đoàn lập yêu cầu kèm triệu chứng, sinh hiệu, mức độ → bác sĩ tiếp nhận, ghi lượt khám, kê đơn → trả kết quả tóm tắt → tiểu đoàn theo dõi. Mỗi lần đổi trạng thái đều ghi vào lịch sử yêu cầu và nhật ký.

![Sơ đồ phân rã chức năng](docs/bao-cao/so_do_phan_ra_chuc_nang.jpg)

*Sơ đồ phân rã chức năng (BFD): 5 chức năng cấp 1, 16 chức năng cấp 2 — trích báo cáo, Chương 2.*

## Phạm vi

Bản demo tập trung vào luồng nghiệp vụ chính và các kiểm soát bảo mật, không dựng toàn bộ 16 mô đun:

| Mã CN | Mô đun | Trong bản demo | Ghi chú |
|---|---|---|---|
| 1.1 | M01 — Quản lý đợt khám | ✅ | Tạo đợt, gửi lịch, tiểu đoàn xác nhận |
| 1.2 | M02 — Quản lý kết quả khám | ✅ | Phiếu khám, chỉ tiêu, điểm chuyên khoa |
| 1.3 | M03 — Duyệt kết luận khám | ✅ | Duyệt, khóa phiếu, sửa có lý do |
| 1.4 | M04 — In phiếu khám | ❌ | Không thuộc phạm vi demo |
| 2.1 | M05 — Quản lý yêu cầu khám | ✅ | Tạo, theo dõi trạng thái, lịch sử |
| 2.2 | M06 — Quản lý lượt khám | ✅ | Lượt khám ngoại trú, kết quả tóm tắt |
| 2.3 | M07 — Quản lý bệnh án | ❌ | Nội trú, để giai đoạn sau (schema đã có bảng) |
| 2.4 | M08 — Diễn biến điều trị | ❌ | Nội trú, để giai đoạn sau |
| 2.5 | M09 — Quản lý đơn thuốc | ✅ | Đơn thuốc và chi tiết dòng thuốc |
| 2.6 | M10 — Kết thúc điều trị | ❌ | Nội trú, để giai đoạn sau |
| 3.1 | M11 — Lập giấy chuyển tuyến | ❌ | Schema đã có bảng, chưa làm |
| 3.2 | M12 — Kết quả chuyển tuyến | ❌ | Schema đã có bảng, chưa làm |
| 4.1 | M13 — Thống kê khám định kỳ | ✅ | Đọc `v_BaoCao_LoaiSucKhoe` |
| 4.2 | M14 — Thống kê ca đang điều trị | 🟡 Một phần | View `v_BaoCao_NhomBenh` thống kê lượt khám theo nhóm bệnh, chưa phải danh sách ca đang điều trị |
| 5.1 | M15 — Tài khoản và phân quyền | ✅ | Tạo, khóa, mở khóa tài khoản |
| 5.2 | M16 — Nhật ký hoạt động | ✅ | Chỉ đọc; bảng nhật ký không sửa/xóa được |

**Ngoài phạm vi giai đoạn này:** bệnh án nội trú và diễn biến điều trị (M07, M08, M10), giấy chuyển tuyến (M11, M12), in phiếu (M04), các mô đun hỗ trợ ra quyết định DSS01–DSS05, tự động hóa chỉ huy (Chương 6–8), triển khai thật trên LAN của Học viện, sao lưu và HA.

## Kiến trúc

```
Trình duyệt (React 19 + Vite + TypeScript)
    │  HTTPS nội bộ, cookie httpOnly (JWT 8 giờ)
    ▼
NestJS 11 API  (/api)
  ├─ AuthModule       đăng nhập, khóa sau 5 lần sai, JWT
  ├─ Guards           JwtAuthGuard → RolesGuard → ScopeGuard (ID_TD)
  ├─ DbModule         pool mssql; withSession() đặt SESSION_CONTEXT
  ├─ Nghiệp vụ        đợt khám, lịch, học viên, yêu cầu khám
  ├─ Khám             lượt khám, kết quả tóm tắt, phiếu khám, đơn thuốc
  └─ Báo cáo · Nhật ký · Quản trị
    │  mssql (login qlsk_app, quyền hẹp theo role r_*)
    ▼
SQL Server 2022 (Docker) — database QL_SucKhoe_HocVien
  ├─ 21 bảng, 6 view, 5 thủ tục usp_*, 2 trigger
  ├─ RLS theo tiểu đoàn: Security.ChinhSachLocTieuDoan
  └─ 5 role: r_quan_y_td, r_van_thu, r_bac_si, r_chu_nhiem, r_quan_tri
```

Nguyên tắc bảo vệ dữ liệu:

- **Hai lớp chặn quyền.** RLS chỉ là lớp thứ hai; lớp thứ nhất là code NestJS: `RolesGuard` chặn theo vai trò trên từng route, `ScopeGuard` kiểm tra mọi tham số `ID_HV`, `ID_YC`, `ID_LICH` thuộc `ID_TD` của người dùng. Ngoài phạm vi trả **404** thay vì 403 để không lộ sự tồn tại của hồ sơ.
- **`SESSION_CONTEXT` theo từng request.** `SESSION_CONTEXT` gắn với connection, còn pool đổi connection giữa các request. Vì vậy mỗi request mở một transaction, đặt `ID_ND`, `VAI_TRO`, `ID_TD` ngay đầu transaction rồi mới gọi thủ tục/truy vấn. Không dùng `@read_only = 1` để connection trả về pool vẫn đặt lại được.
- **Nghiệp vụ nằm trong thủ tục.** Backend gọi `usp_*` cho các chuyển trạng thái thay vì viết lại logic; thủ tục kiểm tra vai trò, cặp chuyển trạng thái hợp lệ và ghi lịch sử + nhật ký trong cùng giao dịch.
- **Nhật ký chỉ ghi thêm.** Trigger `trg_NhatKy_ChanSuaXoa` chặn `UPDATE`/`DELETE` trên `NHAT_KY`; trigger `trg_PhieuKham_KhoaSauDuyet` chặn sửa phiếu đã duyệt trừ khi có `LY_DO_SUA` trong session context.

Ánh xạ mã lỗi `THROW 500xx` của CSDL sang HTTP (thực hiện ở `SqlErrorFilter`):

| Mã lỗi | HTTP | Ý nghĩa |
|---|---|---|
| 50020, 50032–50034, 50050, 50060 | 403 | Vai trò không được phép |
| 50021, 50030 | 404 | Không thuộc phạm vi hoặc không tìm thấy |
| 50031, 50041, 50051, 50061 | 409 | Sai trạng thái |
| 50036 | 401 | Tài khoản không hợp lệ hoặc bị khóa |
| 50040 | 403 hoặc 409 | "Chỉ bác sĩ…" → 403; phiếu đã duyệt thiếu lý do → 409 |
| 50090 | 403 | Nhật ký không được sửa hoặc xóa |
| 500xx khác | 400 | Lỗi nghiệp vụ, trả nguyên văn thông báo tiếng Việt |

## Công nghệ

| Lớp | Công nghệ | Ghi chú |
|---|---|---|
| Giao diện | React 19, Vite, TypeScript strict, React Router, TanStack Query, Ant Design | Route guard chỉ để ẩn menu, không phải lớp bảo mật |
| API | Node.js 22 LTS, NestJS 11, `mssql` (tedious) | Gọi trực tiếp thủ tục và view; không dùng ORM vì schema dựa vào RLS và `SESSION_CONTEXT` |
| Xác thực | `@nestjs/jwt`, cookie-parser, `@node-rs/argon2` | JWT `HttpOnly; SameSite=Strict`, hết hạn 8 giờ; mật khẩu băm argon2id |
| CSDL | SQL Server 2022 (Docker) | Yêu cầu SQL Server 2016 SP1+; database `QL_SucKhoe_HocVien` |
| Kiểm thử | Jest + supertest, Vitest + Testing Library, Playwright | E2E chạy trên CSDL Docker; Playwright chạy kịch bản demo |

## Cấu trúc thư mục

```
health-management/
├─ apps/
│  ├─ api/                         NestJS API            ⬜ chưa có mã (Task 3–12)
│  └─ web/                         React + Vite          ⬜ chưa có mã (Task 13–15)
├─ db/
│  ├─ qlsk_schema_sqlserver.sql    ✅ schema CSDL: bảng, view, thủ tục, trigger, RLS, role
│  └─ seed.sql                     ✅ dữ liệu giả lập: đơn vị, tài khoản, 40 học viên, danh mục
├─ docs/
│  ├─ superpowers/specs/           ✅ thiết kế web app demo
│  ├─ superpowers/plans/           ✅ kế hoạch triển khai 16 task
│  └─ bao-cao/                     ✅ báo cáo bài tập lớn (docx, pdf), sơ đồ BFD
├─ .gitignore
└─ README.md
```

Các file hạ tầng dự kiến (chưa có): `docker-compose.yml`, `db/bootstrap.sh`, `db/setup_login.sql`, `apps/api/...`, `apps/web/...`, `apps/web/e2e/demo.spec.ts`.

## Yêu cầu hệ thống

| Thành phần | Yêu cầu |
|---|---|
| Hệ điều hành | Linux, macOS hoặc Windows + WSL2 |
| Node.js | 22 LTS trở lên (kèm npm 9+) |
| Docker | Docker Engine 24+ hoặc Docker Desktop |
| SQL Server | Image `mcr.microsoft.com/mssql/server:2022-latest` (đã kiểm thử với `16.0.4315.2`, CU27-GDR) |
| Bộ nhớ | Tối thiểu 2 GB cấp cho container SQL Server (khuyến nghị 4 GB) |
| Cổng | `1433` cho SQL Server; `3000` cho API; `5173` cho Vite (dự kiến) |
| Công cụ | `sqlcmd` nằm sẵn trong image SQL Server; không cần cài trên máy |

## Cài đặt và chạy cơ sở dữ liệu

Phần này chỉ dùng những file **đang có trong repo**. Khi Task 1–2 hoàn thành, thay bằng `docker compose up -d && ./db/bootstrap.sh`.

### 1. Lấy mã nguồn

```bash
git clone <URL-của-repo>
cd qlsk-suc-khoe-hoc-vien
```

### 2. Khởi động SQL Server 2022

Đặt mật khẩu SA mạnh (tối thiểu 8 ký tự, có chữ hoa, chữ thường, số và ký hiệu) trong biến môi trường của shell, **không ghi vào file được commit**:

```bash
export MSSQL_SA_PASSWORD='DoiMatKhauNay123!'

docker run -d --name qlsk-mssql \
  -e ACCEPT_EULA=Y \
  -e MSSQL_SA_PASSWORD="$MSSQL_SA_PASSWORD" \
  -e MSSQL_PID=Developer \
  -p 1433:1433 \
  -v qlsk-mssql-data:/var/opt/mssql \
  mcr.microsoft.com/mssql/server:2022-latest
```

### 3. Chờ SQL Server sẵn sàng

```bash
for i in $(seq 1 60); do
  docker exec qlsk-mssql /opt/mssql-tools18/bin/sqlcmd \
    -C -S localhost -U sa -P "$MSSQL_SA_PASSWORD" -Q "SELECT 1" >/dev/null 2>&1 && break
  sleep 2
done
```

### 4. Nạp schema và dữ liệu seed

Thứ tự bắt buộc: schema trước, seed sau. `seed.sql` tự dừng nếu bảng `DON_VI` đã có dữ liệu.

```bash
sed '1s/^\xEF\xBB\xBF//' db/qlsk_schema_sqlserver.sql | \
docker exec -i qlsk-mssql /opt/mssql-tools18/bin/sqlcmd \
  -C -I -S localhost -U sa -P "$MSSQL_SA_PASSWORD" -b

docker exec -i qlsk-mssql /opt/mssql-tools18/bin/sqlcmd \
  -C -I -S localhost -U sa -P "$MSSQL_SA_PASSWORD" -b \
  < db/seed.sql
```

Hai điểm cần lưu ý:

- `qlsk_schema_sqlserver.sql` được lưu bằng UTF-8 **có BOM**; nếu đưa thẳng vào `sqlcmd` sẽ báo `Incorrect syntax near '﻿'`. Lệnh `sed` ở trên bỏ 3 byte BOM đầu file. Nếu file được lưu lại không BOM thì bỏ `sed`. Trên macOS/BSD, `sed` không hiểu `\xEF`; thay bằng `perl -CSD -pe 's/^\x{FEFF}//' db/qlsk_schema_sqlserver.sql`.
- Cần cờ `-I` để bật `QUOTED_IDENTIFIER`; thiếu cờ này `CREATE INDEX` thất bại với lỗi `SET options ... QUOTED_IDENTIFIER`.

`qlsk_schema_sqlserver.sql` tự tạo database `QL_SucKhoe_HocVien` nếu chưa có, nên chỉ chạy trên một database trống để ID `IDENTITY` khớp với seed.

### 5. Kiểm tra kết quả

```bash
docker exec -i qlsk-mssql /opt/mssql-tools18/bin/sqlcmd \
  -C -I -S localhost -U sa -P "$MSSQL_SA_PASSWORD" -d QL_SucKhoe_HocVien -W -s '|' \
  -Q "EXEC sp_set_session_context N'VAI_TRO', N'BAC_SI';
      SELECT 'HOC_VIEN' AS Bang, COUNT(*) AS SoDong FROM dbo.HOC_VIEN
      UNION ALL SELECT 'NGUOI_DUNG', COUNT(*) FROM dbo.NGUOI_DUNG;"
```

Kỳ vọng: `HOC_VIEN` = 40, `NGUOI_DUNG` = 6.

Lưu ý: `HOC_VIEN` chịu RLS nên phải đặt `SESSION_CONTEXT` trong **cùng phiên** mới đếm được. Khối `SELECT` kiểm tra ở cuối `db/seed.sql` chạy khi chưa có context, vì vậy nó hiển thị `HOC_VIEN` và `LICH_DOT_KHAM` bằng 0 — đó là hành vi đúng của RLS, không phải seed lỗi.

### 6. Thử nhanh RLS theo tiểu đoàn

Chạy cả hai lệnh trong **cùng một phiên** `sqlcmd` (cùng một `-Q`):

```bash
docker exec -i qlsk-mssql /opt/mssql-tools18/bin/sqlcmd \
  -C -I -S localhost -U sa -P "$MSSQL_SA_PASSWORD" -d QL_SucKhoe_HocVien -W \
  -Q "EXEC sp_set_session_context N'VAI_TRO', N'QUAN_Y_TD';
      EXEC sp_set_session_context N'ID_TD', 1;
      SELECT COUNT(*) AS SoHocVienTD1 FROM dbo.HOC_VIEN;"
```

Kỳ vọng: `20` (mỗi tiểu đoàn 20 học viên). Nếu chưa đặt context, truy vấn trả `0` dòng vì RLS lọc hết.

> Thử nghiệm trên SQL Server 2022 cho thấy FILTER predicate áp dụng cho **mọi** kết nối, kể cả `sa` (`dbo`, `db_owner`, `sysadmin`): không có `SESSION_CONTEXT` thì `HOC_VIEN` trả 0 dòng. Tuy vậy `sa` vẫn bỏ qua toàn bộ `GRANT` của các role `r_*`, nên ứng dụng phải dùng login riêng `qlsk_app` (Task 2) để giới hạn cả quyền trên đối tượng lẫn phạm vi dòng.

### Ghi chú vận hành

- Image cũ dùng `/opt/mssql-tools/bin/sqlcmd` và không hỗ trợ `-C`; khi đó bỏ `-C` và đổi đường dẫn.
- `2022-latest` là **tag động**: khi Docker báo image out-of-date, chạy `docker pull mcr.microsoft.com/mssql/server:2022-latest` rồi làm lại bước 2–4. Bản đã kiểm thử: `16.0.4315.2 (CU27-GDR)`.
- Reset toàn bộ CSDL: `docker rm -f qlsk-mssql && docker volume rm qlsk-mssql-data`, rồi làm lại bước 2–4.
- Chạy lại `seed.sql` trên CSDL đã có dữ liệu sẽ bị chặn bởi `THROW 51000`, tránh nhân đôi dữ liệu.
- Các lệnh `npm run start:dev` (API) và `npm run dev` (web) chỉ dùng được **sau khi** Task 3 và Task 13 hoàn thành.

## Biến môi trường

Chưa có `.env.example` trong repo; danh sách dưới đây là hợp đồng dự kiến giữa API và hạ tầng (Task 3). `.env` đã nằm trong `.gitignore`.

| Biến | Ý nghĩa | Ghi chú |
|---|---|---|
| `DB_HOST`, `DB_PORT` | Địa chỉ SQL Server | Mặc định `localhost`, `1433` |
| `DB_NAME` | Tên database | `QL_SucKhoe_HocVien` |
| `DB_USER`, `DB_PASSWORD` | Login ứng dụng | Là `qlsk_app`, **không phải** `sa`/`db_owner` |
| `JWT_SECRET` | Khóa ký JWT | Chuỗi ngẫu nhiên đủ dài, không commit |
| `PORT` | Cổng API | Mặc định `3000` |
| `MSSQL_SA_PASSWORD` | Mật khẩu SA | Chỉ dùng khi khởi động/nạp CSDL, không cấp cho API |
| `FIELD_ENC_KEY`, `HMAC_KEY` | Khóa mã hóa CCCD/BHYT (K5) | **Chưa dùng** vì K5 bị bỏ khỏi phạm vi |

## Tài khoản demo

`db/seed.sql` tạo sẵn 6 tài khoản, mật khẩu chung `Demo@2026` (băm argon2id, không lưu dạng rõ):

| Tên đăng nhập | Vai trò | Tiểu đoàn | Ghi chú |
|---|---|---|---|
| `vanthu` | `VAN_THU` | — | Lập đợt khám, quản lý hồ sơ |
| `bacsi` | `BAC_SI` | — | Khám, phiếu khám, đơn thuốc |
| `chunhiem` | `CHU_NHIEM` | — | Duyệt phiếu, xem báo cáo |
| `admin` | `QUAN_TRI` | — | Tài khoản, nhật ký |
| `qytd1` | `QUAN_Y_TD` | 1 (Tiểu đoàn 1) | Chỉ thấy dữ liệu TD1 |
| `qytd2` | `QUAN_Y_TD` | 2 (Tiểu đoàn 2) | Chỉ thấy dữ liệu TD2 |

> Đây là mật khẩu cho **dữ liệu giả lập**, không dùng cho triển khai thật. Luồng đăng nhập chỉ hoạt động sau khi Task 4 hoàn thành. Dữ liệu seed gồm 40 học viên (20 mỗi tiểu đoàn), CCCD 12 chữ số giả lập, không phải dữ liệu thật.

## Kiểm thử

Khung kiểm thử chưa được dựng (⬜). Khi triển khai, các ca sau là **bắt buộc** vì chúng kiểm chứng trực tiếp các kiểm soát trong báo cáo:

| Ca kiểm thử | Kỳ vọng | Kiểm chứng |
|---|---|---|
| `qytd1` gọi `GET /api/hoc-vien/:id` của học viên TD2 | 404 | K2, RLS + ScopeGuard |
| `qytd1` tạo yêu cầu khám cho học viên TD2 | 404 (mã 50021) | K2 |
| Quân y tiểu đoàn gọi route tiếp nhận yêu cầu | 403 | K1, phân vai |
| Hai request liên tiếp dùng chung connection, vai trò khác nhau | Không rò quyền của request trước | `SESSION_CONTEXT` + pool |
| Sửa phiếu đã duyệt không có lý do | 409, không sinh bản ghi lỗi | K3, K8, trigger |
| Sửa phiếu đã duyệt có lý do | 200 và `NHAT_KY` có dòng `SUA_PHIEU_DA_DUYET` | K3, K4 |
| `UPDATE`/`DELETE` trực tiếp trên `NHAT_KY` | 403 (mã 50090) | K4, trigger |
| Chuyển trạng thái không hợp lệ (ví dụ `DA_GUI → DANG_KHAM`) | 409, thông báo tiếng Việt | `CHUYEN_TRANG_THAI_YC` |
| Lập hai phiếu khám cùng học viên và đợt | 409, không 500 | `UQ_PHIEU_HV_DK` |
| CCCD 11 chữ số hoặc 13 chữ số | 400 trước khi xuống CSDL | Kiểm tra đầu vào |
| Họ tên tiếng Việt có dấu ghi rồi đọc lại | Không mất dấu | `NVARCHAR` + driver |

Lệnh dự kiến sau khi có mã: `cd apps/api && npm test` (Jest + supertest trên CSDL Docker), `cd apps/web && npm test` (Vitest), `cd apps/web && npx playwright test` (kịch bản demo).

## Kịch bản demo

Kịch bản nghiệm thu theo thiết kế, dự kiến chạy bằng Playwright:

1. `qytd1` tạo yêu cầu khám cho học viên thuộc TD1; yêu cầu ở trạng thái `DA_GUI`.
2. `bacsi` tiếp nhận, ghi chỉ tiêu và điểm chuyên khoa, kê đơn, trả kết quả tóm tắt; yêu cầu chuyển `DA_CO_KET_QUA`.
3. `chunhiem` duyệt phiếu khám. Thử sửa phiếu đã duyệt: bị chặn; nhập lý do thì sửa được và có dòng nhật ký.
4. `qytd2` đăng nhập, tìm học viên của TD1: không thấy (404 hoặc danh sách rỗng).
5. `admin` xem nhật ký: thấy thao tác thêm yêu cầu, trả kết quả, sửa phiếu có lý do.
6. `chunhiem` xem báo cáo theo loại sức khỏe: có số liệu của đợt khám mẫu.

## Lộ trình

Kế hoạch chi tiết từng bước nằm ở [`docs/superpowers/plans/2026-12-07-qlsk-demo.md`](docs/superpowers/plans/2026-12-07-qlsk-demo.md). Tóm tắt:

| Nhóm | Task | Nội dung | Trạng thái |
|---|---|---|---|
| Hạ tầng | 1 | `docker-compose.yml`, `db/bootstrap.sh` | ⬜ |
| Hạ tầng | 2 | `db/setup_login.sql` (login `qlsk_app` + 5 role) | 🟡 seed xong, thiếu login |
| API | 3 | Khung NestJS, pool `mssql`, `withSession`, test rò session | ⬜ |
| API | 4 | Đăng nhập, khóa sau 5 lần sai, JWT, guard | ⬜ |
| API | 5 | Ánh xạ lỗi CSDL → HTTP, validator dùng chung | ⬜ |
| API | 6 | Đợt khám và xác nhận lịch (M01) | ⬜ |
| API | 7 | Học viên, phạm vi theo tiểu đoàn (K2) | ⬜ |
| API | 8 | Yêu cầu khám và chuyển trạng thái (M05) | ⬜ |
| API | 9 | Lượt khám, kết quả tóm tắt, đơn thuốc (M06, M09) | ⬜ |
| API | 10 | Phiếu khám, gửi duyệt, sửa có lý do (M02, M03) | ⬜ |
| API | 11 | Báo cáo loại sức khỏe, nhóm bệnh (M13, M14) | ⬜ |
| API | 12 | Tài khoản, nhật ký (M15, M16) | ⬜ |
| Web | 13 | Khung Vite, đăng nhập, layout theo vai trò | ⬜ |
| Web | 14 | Màn hình văn thư, quân y tiểu đoàn | ⬜ |
| Web | 15 | Màn hình bác sĩ, chủ nhiệm, quản trị | ⬜ |
| E2E | 16 | Playwright cho kịch bản demo, hoàn thiện README | 🟡 README đã có |

Thứ tự ưu tiên theo báo cáo: M01 + M05 trước, sau đó M02/M03/M06/M09, rồi báo cáo và quản trị.

## Giới hạn và điểm chưa hoàn thành

Đối chiếu trung thực với báo cáo và phạm vi đã chốt:

- **Chưa có chương trình chạy được.** API và web chưa có mã; 16/16 mô đun vẫn ở trạng thái "chưa làm (đã thiết kế)" như Bảng 5.2.
- **K3–K6 bị bỏ khỏi phạm vi** theo yêu cầu "dựng theo schema, không thêm bớt": không thêm cột `NgayCapNhat`/`ID_NguoiCapNhat`, không có bảng nhật ký truy cập riêng, không mã hóa CCCD/BHYT, không thêm `HanXuLy`.
- **Dữ liệu định danh đang ở dạng rõ:** `HOC_VIEN.SoCCCD` là `CHAR(12)` có `UNIQUE`, `SoBHYT` là `VARCHAR(15)`. Chỉ được coi là dữ liệu giả lập.
- **Nhật ký chỉ ghi thao tác ghi.** Schema không có bảng ghi lượt xem; đăng nhập cũng không được ghi nhật ký (schema không có hành động tương ứng). Đây là điểm cần ghi vào mục "Hạn chế" của báo cáo.
- **M14 chưa đầy đủ:** `v_BaoCao_NhomBenh` đếm lượt khám theo nhóm bệnh, không phải danh sách ca đang điều trị.
- **Chưa có sao lưu/khôi phục (K7), chưa đo hiệu năng, chưa có cảnh báo quá hạn (K6/DSS).** Bảng 10.1 của báo cáo cũng mới ghi mục tiêu thời gian phản hồi.
- **Mã lỗi 50040 dùng chung** cho hai tình huống ("chỉ bác sĩ" ở `usp_TraKetQuaTomTat` và "phiếu đã duyệt" ở trigger), nên filter phải phân biệt bằng nội dung thông báo — rủi ro đã ghi trong thiết kế.
- **RLS lọc cả `sa`.** Cả schema và thiết kế ghi "db_owner không bị lọc", nhưng thử nghiệm trên SQL Server 2022 cho thấy FILTER predicate vẫn áp dụng: không đặt `SESSION_CONTEXT` thì `HOC_VIEN` trả 0 dòng (xem mục [Cài đặt và chạy cơ sở dữ liệu](#cài-đặt-và-chạy-cơ-sở-dữ-liệu)). Cần sửa ghi chú này trong báo cáo.
- **Khác biệt với báo cáo:** báo cáo mô tả 18 bảng + 2 bảng kiểm soát; schema có 21 bảng (thêm `CHUYEN_TRANG_THAI_YC`, dùng `NHAT_KY` thay `NHAT_KY_TRUY_CAP`), dùng `NGUOI_DUNG.ID_TD` + RLS thay cho lọc ở tầng nghiệp vụ.

## Tài liệu

- [Thiết kế web app demo](docs/superpowers/specs/2026-12-07-qlsk-demo-design.md) — phạm vi, kiến trúc, API, phân quyền, ánh xạ lỗi.
- [Kế hoạch triển khai 16 task](docs/superpowers/plans/2026-12-07-qlsk-demo.md) — từng bước, tiêu chí kiểm thử, Review Focus.
- [Schema SQL Server](db/qlsk_schema_sqlserver.sql) — nguồn sự thật về bảng, view, thủ tục, trigger, RLS.
- [Dữ liệu seed](db/seed.sql) — tài khoản, đơn vị, học viên, danh mục, đợt khám mẫu.
- [Báo cáo bài tập lớn (docx)](<docs/bao-cao/Bao_Cao_Bai_Tap_Lon_Quan_Ly_Suc_Khoe_Hoc_Vien.docx>) · [bản chi tiết (pdf)](docs/bao-cao/2_BanChitiet.pdf)
- [Sơ đồ phân rã chức năng](docs/bao-cao/so_do_phan_ra_chuc_nang.jpg)

## Đóng góp

Repo phục vụ bài tập lớn của nhóm. Nếu bạn là thành viên:

1. Tạo nhánh theo tính năng: `feat/api-yeu-cau-kham`, `fix/rls-session-context`.
2. Commit theo Conventional Commits, mô tả tiếng Việt: `feat(api): thêm yêu cầu khám`, `test(web): smoke kịch bản demo`.
3. Chạy test liên quan trước khi mở pull request; mỗi task trong kế hoạch đã có tiêu chí "chạy test, xác nhận đạt".
4. Không commit `.env`, mật khẩu thật, khóa mã hóa hay dữ liệu học viên thật.
5. Không sửa `db/qlsk_schema_sqlserver.sql` khi chưa thống nhất — mọi thay đổi cấu trúc phải cập nhật đồng thời thiết kế và báo cáo.

## Bảo mật và dữ liệu

- Toàn bộ dữ liệu trong repo là **giả lập**; không đưa dữ liệu sức khỏe thật vào mã nguồn, seed, log hay công cụ AI.
- Ứng dụng **không được** kết nối bằng `sa` hoặc tài khoản `db_owner`: tài khoản này bỏ qua toàn bộ `GRANT` của các role `r_*`, dù RLS vẫn lọc theo `SESSION_CONTEXT`.
- Không commit `.env`; mật khẩu SA và `JWT_SECRET` chỉ tồn tại trong môi trường chạy.
- Trả 404 thay vì 403 khi dữ liệu ngoài phạm vi, để không tiết lộ hồ sơ có tồn tại.
- `NHAT_KY` là bảng chỉ ghi thêm; mọi nỗ lực sửa/xóa bị trigger chặn.
- Không dùng dịch vụ đám mây công cộng cho dữ liệu sức khỏe; hệ thống thiết kế cho mạng LAN nội bộ.
- Trước khi triển khai thật cần bổ sung tối thiểu: mã hóa CCCD/BHYT (K5), nhật ký lượt xem (K4), sao lưu và kiểm tra khôi phục (K7), quy định về duyệt điện tử và chữ ký số.

## Giấy phép

Chưa có giấy phép (`UNLICENSED`). Mã nguồn và tài liệu phục vụ mục đích học tập của nhóm; không sử dụng cho mục đích thương mại khi chưa có sự đồng ý của nhóm và Học viện.
