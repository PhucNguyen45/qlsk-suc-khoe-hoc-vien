<img src="apps/web/public/logo-mta.png" alt="Logo Học viện Kỹ thuật Quân sự" width="110">

# Hệ thống quản lý sức khỏe học viên

Hệ thống thông tin quản lý hồ sơ sức khỏe học viên tại Bệnh xá Khu A — Học viện Kỹ thuật Quân sự.

![Node.js](https://img.shields.io/badge/Node.js-22_LTS-339933?logo=node.js&logoColor=white)
![NestJS](https://img.shields.io/badge/NestJS-11-E0234E?logo=nestjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![SQL Server](https://img.shields.io/badge/SQL_Server-2022-CC2927?logo=microsoftsqlserver&logoColor=white)
![Trạng thái](https://img.shields.io/badge/status-in%20progress-yellow)

> **Trạng thái hiện tại:** CSDL, Docker Compose, API và giao diện web chạy được cả 16 mô đun: đợt khám, phiếu khám, yêu cầu khám, bệnh án, đơn thuốc, chuyển tuyến, báo cáo, tài khoản và nhật ký. Chi tiết ở mục [Trạng thái dự án](#trạng-thái-dự-án).

## Mục lục

- [Giới thiệu](#giới-thiệu)
- [Trạng thái dự án](#trạng-thái-dự-án)
- [Ảnh demo](#ảnh-demo)
- [Phân tích nghiệp vụ](#phân-tích-nghiệp-vụ)
- [Phạm vi](#phạm-vi)
- [Kiến trúc](#kiến-trúc)
- [Công nghệ](#công-nghệ)
- [Cấu trúc thư mục](#cấu-trúc-thư-mục)
- [Yêu cầu hệ thống](#yêu-cầu-hệ-thống)
- [Cài đặt và chạy](#cài-đặt-và-chạy)
- [Biến môi trường](#biến-môi-trường)
- [Tài khoản demo](#tài-khoản-demo)
- [Giao diện](#giao-diện)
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
| Thiết kế hệ thống | ✅ | [`docs/superpowers/specs/2026-12-07-qlsk-demo-design.md`](docs/superpowers/specs/2026-12-07-qlsk-demo-design.md) |
| Kế hoạch triển khai | ✅ | 16 task, có tiêu chí kiểm thử từng task |
| CSDL SQL Server | ✅ | 21 bảng, 6 view, 5 thủ tục, 2 trigger, RLS, 5 role; schema trong `db/qlsk_schema_sqlserver.sql` không chỉnh sửa |
| Migration và seed | ✅ | `0001`–`0005` trong `db/migrations/` (seed demo, login `qlsk_app`, dữ liệu thao tác, quyền ghi nhật ký, quyền xóa đợt nháp) |
| Docker Compose | ✅ | Service `mssql` và `mssql-init` (chạy migration); không cần shell trên máy Windows |
| API NestJS (`apps/api`) | ✅ | Auth, phạm vi tiểu đoàn, khám, bệnh án, chuyển tuyến, cảnh báo, nhật ký; có test e2e |
| Web React (`apps/web`) | ✅ | Tổng quan theo vai trò, khám, bệnh án, chuyển tuyến, in phiếu và giấy chuyển, cảnh báo, báo cáo, duyệt |
| Kiểm thử tự động | 🟡 | Jest e2e (API): 101/101 đạt. Vitest (web): 61/61 đạt. Chưa có kịch bản trình duyệt trong repo |

Bảng đối chiếu 16 mô đun với báo cáo nằm ở Bảng 5.2; README này không tuyên bố mô đun nào hoàn thành khi chưa chạy được.

## Ảnh demo

Ảnh chụp trực tiếp từ bản demo đang chạy, đăng nhập bằng các tài khoản ở mục [Tài khoản demo](#tài-khoản-demo).

| Đăng nhập | Đợt khám (M01) | Kết quả khám (M02) |
|---|---|---|
| ![Đăng nhập](docs/bao-cao/anh-demo/Hinh-5.01-dang-nhap.png) | ![Đợt khám](docs/bao-cao/anh-demo/Hinh-5.02-M01-dot-kham.png) | ![Kết quả khám](docs/bao-cao/anh-demo/Hinh-5.03-M02-ket-qua-kham.png) |

| Duyệt kết luận (M03) | In phiếu khám (M04) | Yêu cầu khám (M05) |
|---|---|---|
| ![Duyệt kết luận](docs/bao-cao/anh-demo/Hinh-5.04-M03-duyet.png) | ![In phiếu khám](docs/bao-cao/anh-demo/Hinh-5.05-M04-in-phieu.png) | ![Yêu cầu khám](docs/bao-cao/anh-demo/Hinh-5.06-M05-yeu-cau.png) |

| Lượt khám (M06) | Bệnh án (M07) | Diễn biến điều trị (M08) |
|---|---|---|
| ![Lượt khám](docs/bao-cao/anh-demo/Hinh-5.07-M06-luot-kham.png) | ![Bệnh án](docs/bao-cao/anh-demo/Hinh-5.08-M07-benh-an.png) | ![Diễn biến điều trị](docs/bao-cao/anh-demo/Hinh-5.09-M08-dien-bien.png) |

| Đơn thuốc (M09) | Kết thúc điều trị (M10) | Chuyển tuyến (M11) |
|---|---|---|
| ![Đơn thuốc](docs/bao-cao/anh-demo/Hinh-5.10-M09-ke-don.png) | ![Kết thúc điều trị](docs/bao-cao/anh-demo/Hinh-5.11-M10-ket-thuc.png) | ![Chuyển tuyến](docs/bao-cao/anh-demo/Hinh-5.12-M11-chuyen-tuyen.png) |

| Kết quả chuyển tuyến (M12) | Báo cáo định kỳ (M13) | Ca đang điều trị (M14) |
|---|---|---|
| ![Kết quả chuyển tuyến](docs/bao-cao/anh-demo/Hinh-5.13-M12-ket-qua-chuyen-tuyen.png) | ![Báo cáo định kỳ](docs/bao-cao/anh-demo/Hinh-5.14-M13-thong-ke.png) | ![Ca đang điều trị](docs/bao-cao/anh-demo/Hinh-5.15-M14-ca-dieu-tri.png) |

| Tài khoản (M15) | Nhật ký (M16) | Cảnh báo |
|---|---|---|
| ![Tài khoản](docs/bao-cao/anh-demo/Hinh-5.16-M15-tai-khoan.png) | ![Nhật ký](docs/bao-cao/anh-demo/Hinh-5.17-M16-nhat-ky.png) | ![Cảnh báo](docs/bao-cao/anh-demo/canh-bao.png) |

Ảnh bổ sung: [danh sách bệnh án](docs/bao-cao/anh-demo/ds-benh-an.png), [mẫu giấy chuyển tuyến](docs/bao-cao/anh-demo/mau-giay-chuyen-tuyen.png).

> Toàn bộ ảnh nằm trong [`docs/bao-cao/anh-demo/`](docs/bao-cao/anh-demo/), đặt tên theo số hình tương ứng trong báo cáo.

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

![Sơ đồ phân rã chức năng](docs/bao-cao/so_do_phan_ra_chuc_nang.png)

*Sơ đồ phân rã chức năng (BFD): 5 chức năng cấp 1, 16 chức năng cấp 2 — trích báo cáo, Chương 2.*

## Phạm vi

Bản demo hiện đã có đủ 16 mô đun nghiệp vụ trong báo cáo (M01–M16), tập trung vào luồng chính và các kiểm soát bảo mật:

| Mã CN | Mô đun | Trong bản demo | Ghi chú |
|---|---|---|---|
| 1.1 | M01 — Quản lý đợt khám | ✅ | Tạo đợt, gửi lịch, tiểu đoàn xác nhận |
| 1.2 | M02 — Quản lý kết quả khám | ✅ | Phiếu khám, chỉ tiêu, điểm chuyên khoa |
| 1.3 | M03 — Duyệt kết luận khám | ✅ | Duyệt, khóa phiếu, sửa có lý do |
| 1.4 | M04 — In phiếu khám | ✅ | Xem/in phiếu khám từ giao diện |
| 2.1 | M05 — Quản lý yêu cầu khám | ✅ | Tạo, theo dõi trạng thái, lịch sử |
| 2.2 | M06 — Quản lý lượt khám | ✅ | Lượt khám, kết quả tóm tắt |
| 2.3 | M07 — Quản lý bệnh án | ✅ | Bệnh án nội trú |
| 2.4 | M08 — Diễn biến điều trị | ✅ | Diễn biến điều trị hằng ngày |
| 2.5 | M09 — Quản lý đơn thuốc | ✅ | Đơn thuốc và chi tiết dòng thuốc |
| 2.6 | M10 — Kết thúc điều trị | ✅ | Kết thúc điều trị/ra viện |
| 3.1 | M11 — Lập giấy chuyển tuyến | ✅ | Lập và theo dõi giấy chuyển tuyến |
| 3.2 | M12 — Kết quả chuyển tuyến | ✅ | Cập nhật kết quả từ tuyến trên |
| 4.1 | M13 — Thống kê khám định kỳ | ✅ | Báo cáo phân loại sức khỏe / view thống kê |
| 4.2 | M14 — Thống kê ca đang điều trị | ✅ | Danh sách/thống kê ca đang điều trị, nhóm bệnh |
| 5.1 | M15 — Tài khoản và phân quyền | ✅ | Tạo, khóa, mở khóa tài khoản |
| 5.2 | M16 — Nhật ký hoạt động | ✅ | Chỉ đọc; bảng nhật ký không sửa/xóa được |

**Ngoài phạm vi giai đoạn này:** các mô đun hỗ trợ ra quyết định DSS nâng cao (ngoài cảnh báo/thống kê hiện có), tự động hóa chỉ huy (Chương 6–8 của báo cáo), triển khai thật trên LAN của Học viện, sao lưu/khôi phục tự động và HA.

## Kiến trúc

```
Trình duyệt (React 19 + Vite + TypeScript)
    │  HTTPS nội bộ, cookie httpOnly (JWT 8 giờ)
    ▼
NestJS 11 API  (/api)
  ├─ AuthModule       đăng nhập, khóa sau 5 lần sai, JWT
  ├─ Guards           JwtAuthGuard → RolesGuard (vai trò)
  ├─ DbModule         pool mssql; withSession() đặt SESSION_CONTEXT
  ├─ Nghiệp vụ        đợt khám, lịch, học viên, yêu cầu khám
  ├─ Khám             lượt khám, kết quả tóm tắt, phiếu khám, đơn thuốc
  ├─ Điều trị         bệnh án, diễn biến, kết thúc điều trị, chuyển tuyến
  └─ Báo cáo · Cảnh báo · Nhật ký · Quản trị
    │  mssql (login qlsk_app, thành viên của cả 5 role r_*)
    ▼
SQL Server 2022 (Docker) — database QL_SucKhoe_HocVien
  ├─ 21 bảng, 6 view, 5 thủ tục usp_*, 2 trigger
  ├─ RLS theo tiểu đoàn: Security.ChinhSachLocTieuDoan
  └─ 5 role: r_quan_y_td, r_van_thu, r_bac_si, r_chu_nhiem, r_quan_tri
```

Nguyên tắc bảo vệ dữ liệu:

- **Hai lớp chặn quyền.** Backend (`RolesGuard`) chặn theo vai trò trên từng route. Phạm vi tiểu đoàn do CSDL chặn: RLS lọc theo `SESSION_CONTEXT`, quân y tiểu đoàn đọc qua view `v_TD_*`, và thủ tục `usp_*` kiểm tra lại. Hồ sơ ngoài phạm vi bị RLS ẩn nên API trả **404**, không lộ sự tồn tại. Vì `qlsk_app` thuộc cả 5 role, các `GRANT` theo role chưa tạo ra giới hạn riêng cho từng người dùng.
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
| Kiểm thử | Jest + supertest, Vitest + Testing Library | E2E chạy trên CSDL Docker |

## Cấu trúc thư mục

```
health-management/
├─ apps/
│  ├─ api/                         NestJS 11 (TypeScript)
│  │  ├─ src/                      auth, db (pool + withSession), common, các module nghiệp vụ
│  │  ├─ test/                     Jest + supertest (e2e trên CSDL Docker)
│  │  └─ .env.example              mẫu cấu hình API
│  └─ web/                         React 19 + Vite (TypeScript)
│     └─ src/                      auth, api, components, hooks, layout, pages, routes.tsx, types/
├─ db/
│  ├─ qlsk_schema_sqlserver.sql    schema gốc, không chỉnh sửa (migration 0000)
│  ├─ migrate.sh                   runner chạy trong container mssql-init
│  └─ migrations/
│     ├─ 0001_seed_demo.sql        dữ liệu giả lập
│     ├─ 0002_login_app.sql        login qlsk_app và quyền tối thiểu
│     ├─ 0003_seed_hoat_dong.sql   đợt khám, yêu cầu, phiếu, bệnh án, chuyển tuyến, nhật ký giả lập
│     ├─ 0004_quyen_ghi_nhat_ky.sql  quyền ghi nhật ký
│     └─ 0005_quyen_xoa_dot_nhap.sql  quyền văn thư xóa đợt nháp
├─ docs/
│  ├─ superpowers/specs/           thiết kế web app demo
│  ├─ superpowers/plans/           kế hoạch triển khai 16 task
│  └─ bao-cao/                     báo cáo, sơ đồ, ảnh demo (anh-demo/)
├─ docker-compose.yml              service mssql + mssql-init
├─ .env.example                    khai báo hai biến mật khẩu (không chứa giá trị)
├─ .prettierrc.json                kiểu trình bày mã chung (npm run format)
├─ requirements.txt                môi trường cần có và phiên bản đã kiểm thử
└─ README.md
```

`db/migrate.sh` nằm trong `db/` vì Compose mount thư mục này vào container `mssql-init` và chạy nó ở đó, cạnh các file migration mà nó áp dụng. Script chạy bằng `sh` trong Linux container, nên máy host (Windows) không cần shell; `.gitattributes` buộc file `*.sh` dùng LF để chạy được.

## Yêu cầu hệ thống

| Thành phần | Yêu cầu |
|---|---|
| Hệ điều hành | Linux, macOS hoặc Windows + WSL2 |
| Node.js | 22 LTS trở lên (kèm npm 9+) |
| Docker | Docker Engine 24+ hoặc Docker Desktop |
| SQL Server | Image `mcr.microsoft.com/mssql/server:2022-latest` (đã kiểm thử với `16.0.4315.2`, CU27-GDR) |
| Bộ nhớ | Tối thiểu 2 GB cấp cho container SQL Server (khuyến nghị 4 GB) |
| Cổng | `1433` cho SQL Server; `3000` cho API; `5173` cho Vite |
| Công cụ | `sqlcmd` nằm sẵn trong image SQL Server; không cần cài trên máy |

## Cài đặt và chạy

Chạy trên Windows (Docker Desktop, WSL2) hoặc Linux. Lệnh dùng PowerShell hoặc bash đều được vì chỉ có `docker compose` và `npm`.

### 1. Lấy mã nguồn

```bash
git clone git@github.com:PhucNguyen45/qlsk-suc-khoe-hoc-vien.git
cd qlsk-suc-khoe-hoc-vien
```

### 2. Tạo file `.env` ở thư mục gốc

Sao chép `.env.example` thành `.env` và điền hai mật khẩu. `.env` không được commit.

| Biến | Dùng để |
|---|---|
| `MSSQL_SA_PASSWORD` | Mật khẩu `sa` của SQL Server (chỉ dùng cho `mssql` và migration). Phải đủ mạnh theo chính sách SQL Server |
| `MSSQL_APP_PASSWORD` | Mật khẩu login `qlsk_app` mà API dùng |

### 3. Khởi động CSDL và áp dụng migration

```bash
docker compose up -d
docker compose logs -f mssql-init
```

- `mssql` khởi động SQL Server 2022 và có healthcheck.
- `mssql-init` đợi `mssql` khỏe, rồi chạy `db/migrate.sh`. Script tạo database từ schema gốc nếu chưa có, tạo bảng `dbo.schema_migrations`, và chỉ áp dụng các file trong `db/migrations/` chưa được ghi nhận. Container này thoát sau khi xong (`restart: no`).
- Chạy lại `docker compose up -d` là an toàn: migration đã áp dụng sẽ bị bỏ qua.

Để thêm thay đổi CSDL sau này, thêm file `db/migrations/0004_ten_mo_ta.sql` (đánh số tiếp theo). Không sửa file migration đã áp dụng. DDL trong SQL Server không nằm trong một transaction chung giữa các file, nên viết mỗi file sao cho chạy lại an toàn hoặc kiểm tra trước khi chạy.

Reset toàn bộ CSDL: `docker compose down -v`, rồi làm lại bước 3.

### 4. Cấu hình API

Sao chép `apps/api/.env.example` thành `apps/api/.env` (không commit), rồi điền:

- `DB_PASSWORD`: đúng bằng `MSSQL_APP_PASSWORD` ở file `.env` gốc.
- `JWT_SECRET`: chuỗi ngẫu nhiên dài.

API dừng ngay khi khởi động nếu thiếu một trong hai.

### 5. Chạy API

```bash
cd apps/api
npm install
npm run build
npm start
```

API chạy tại `http://localhost:3000/api`. `npm start` đọc `apps/api/.env` nếu có; biến đã đặt trong môi trường được ưu tiên. Sau khi sửa mã, chạy lại `npm run build`.

### 6. Chạy giao diện

```bash
cd apps/web
npm install
npm run dev
```

Vite chạy tại `http://localhost:5173` và proxy `/api` sang `localhost:3000`.

### Ghi chú vận hành

- `HOC_VIEN`, `LICH_DOT_KHAM` và `YEU_CAU_KHAM` chịu RLS nên cần `SESSION_CONTEXT` trong cùng phiên. Khi kiểm tra bằng `sqlcmd` tay, phải đặt context trong cùng một phiên (cùng một file `-i` hoặc cùng `-Q`), nếu không bảng sẽ trả 0 dòng.
- `2022-latest` là tag động. Khi cần cập nhật: `docker compose pull mssql`, rồi `docker compose up -d`. Bản đã kiểm thử: `16.0.4315.2 (CU27-GDR)`.
- Thời điểm (`DATETIME2`) được lưu theo **UTC** (container SQL Server chạy giờ UTC); giao diện đổi sang giờ máy người xem. Xem bằng SSMS sẽ thấy giờ UTC.
- Dữ liệu seed chỉ nạp một lần; `0001_seed_demo.sql` dừng bằng `THROW 51000` nếu `DON_VI` đã có dữ liệu.
- Giờ của hai lịch khám mẫu trong seed đã đổi sang UTC. CSDL tạo trước thay đổi này giữ giá trị cũ (giao diện hiện 15:00 thay vì 08:00) cho tới khi reset.

## Biến môi trường

| File | Biến | Ý nghĩa |
|---|---|---|
| `.env` (gốc) | `MSSQL_SA_PASSWORD` | Mật khẩu `sa`, chỉ dùng cho `mssql` và `mssql-init` |
| `.env` (gốc) | `MSSQL_APP_PASSWORD` | Mật khẩu login `qlsk_app`, truyền vào migration |
| `apps/api/.env` | `DB_HOST`, `DB_PORT`, `DB_NAME` | Địa chỉ và tên database |
| `apps/api/.env` | `DB_USER`, `DB_PASSWORD` | `qlsk_app` và mật khẩu của nó. API **không** dùng `sa` |
| `apps/api/.env` | `JWT_SECRET` | Khóa ký JWT, không commit |
| `apps/api/.env` | `PORT` | Cổng API, mặc định `3000` |

Các khóa `FIELD_ENC_KEY`/`HMAC_KEY` của thiết kế cũ không được dùng vì K5 đã bị bỏ khỏi phạm vi.

## Tài khoản demo

`db/migrations/0001_seed_demo.sql` tạo sẵn 6 tài khoản đang dùng và 1 tài khoản đã khóa, mật khẩu chung `Demo@2026` (băm argon2id, không lưu dạng rõ):

| Tên đăng nhập | Vai trò | Tiểu đoàn | Ghi chú |
|---|---|---|---|
| `vanthu` | `VAN_THU` | — | Lập đợt khám, quản lý hồ sơ |
| `bacsi` | `BAC_SI` | — | Khám, phiếu khám, đơn thuốc |
| `chunhiem` | `CHU_NHIEM` | — | Duyệt phiếu, xem báo cáo |
| `admin` | `QUAN_TRI` | — | Tài khoản, nhật ký |
| `qytd1` | `QUAN_Y_TD` | 1 (Tiểu đoàn 1) | Chỉ thấy dữ liệu TD1 |
| `qytd2` | `QUAN_Y_TD` | 2 (Tiểu đoàn 2) | Chỉ thấy dữ liệu TD2 |
| `qytd2cu` | `QUAN_Y_TD` | 2 (Tiểu đoàn 2) | Đã khóa, để thử mở khóa |

> Đây là mật khẩu cho **dữ liệu giả lập**, không dùng cho triển khai thật. Dữ liệu seed gồm 40 học viên (20 mỗi tiểu đoàn), CCCD 12 chữ số giả lập, không phải dữ liệu thật.

### Dữ liệu có sẵn để thao tác

`0003_seed_hoat_dong.sql` tạo công việc đang dở cho từng vai trò (thời điểm tính lùi từ lúc nạp):

| Đăng nhập | Có sẵn để thử |
|---|---|
| `qytd1`, `qytd2` | Lịch khám mắt chờ xác nhận; yêu cầu bị trả lại (gửi lại hoặc hủy); yêu cầu đang xử lý và đã có kết quả |
| `bacsi` | Yêu cầu chờ tiếp nhận (có ca khẩn), đã tiếp nhận, đang khám (một ca chưa ghi lượt khám, một ca chờ trả kết quả); phiếu đang khám dở và một phiếu bị trả lại; ba bệnh án đang điều trị |
| `chunhiem` | Bốn phiếu chờ duyệt; phiếu đã duyệt để thử sửa có lý do; báo cáo loại sức khỏe và nhóm bệnh |
| `vanthu` | Một đợt nháp để gửi lịch; giấy chuyển tuyến đã duyệt và đã chuyển đi để làm thủ tục; phiếu đã duyệt để in |
| `admin` | Nhật ký lập, cập nhật yêu cầu và duyệt phiếu |

Cột chỉ để trống khi nghiệp vụ chưa có giá trị (ngày ra viện của ca đang điều trị, lý do hủy của yêu cầu không bị hủy…).

Muốn làm lại từ đầu: `docker compose down -v` rồi `docker compose up -d` (xóa toàn bộ dữ liệu đang có).

Khi chạy `npm run dev`, màn đăng nhập có nút **đăng nhập nhanh** cho sáu tài khoản trên. Bản build (`npm run build`) không chứa các nút này.

## Giao diện

- **Tổng quan** theo vai trò là trang đầu tiên và chỉ để xem: số việc đang chờ (thẻ viền vàng), danh sách hoặc biểu đồ; bấm vào thẻ để sang trang làm việc.
- **Văn thư** (không còn phần chuyển tuyến): Đợt khám (lập, sửa đợt nháp, gửi lịch, theo dõi tiểu đoàn xác nhận, đổi giờ, in thông báo MB01, bắt đầu và đóng đợt); In phiếu khám; Học viên (thêm, sửa hồ sơ; CCCD chỉ hiện 4 số cuối; mỗi lần mở hồ sơ ghi nhật ký); Báo cáo (in báo cáo tổng hợp MB10; ca đang điều trị không kèm họ tên).
- **Danh sách** có tìm kiếm, lọc theo trạng thái, nút tải lại; bấm tiêu đề cột để sắp tăng, bấm lần nữa để sắp giảm (bảng phân trang sắp trên toàn bộ dữ liệu). Bấm tên học viên để mở ngăn chi tiết: hồ sơ, hoặc yêu cầu khám kèm diễn biến và kết quả (bác sĩ thấy thêm triệu chứng, sinh hiệu).
- **Thao tác** chỉ hiện nút hợp lệ với trạng thái hiện tại; khóa tài khoản và xác nhận lịch phải bấm xác nhận lần nữa.
- **Bác sĩ** (theo Bảng 4.4): **Khám bệnh** là nơi làm mọi việc của một ca: tiếp nhận, khám có xem tiền sử bệnh, rồi chọn cho về (kê đơn), nhập viện (lập bệnh án, diễn biến, y lệnh) hoặc chuyển tuyến (lập giấy, xem trạng thái duyệt), cuối cùng trả kết quả về tiểu đoàn. Đơn thuốc in được theo mẫu MB07; lời dặn trên đơn được lấy sẵn sang phần gửi tiểu đoàn. Phiếu khám đã duyệt bác sĩ không sửa được. Nhóm bệnh chọn từ danh sách. **Sổ khám** chỉ tra cứu; **Bệnh án** theo dõi người đang nằm; **Chuyển tuyến** là của riêng bác sĩ (lập, sửa, hủy, in, ghi đã chuyển đi và kết quả tuyến trên); **Khám định kỳ** lập phiếu trong đợt đang khám (đánh dấu huyết áp từ 140/90); **Cảnh báo** gồm yêu cầu quá hạn (mở thẳng ca khám), chỉ số bất thường và nhóm bệnh đang tăng.
- **Chủ nhiệm quân y** (theo Bảng 4.4): duyệt phiếu ở **Phiếu khám** (mở sẵn phiếu chờ duyệt); duyệt giấy ở **Chuyển tuyến** sau khi mở hồ sơ xem lý do và tiền sử; duyệt báo cáo của đợt đã đóng (ghi trong nhật ký vì CSDL không có bảng báo cáo); xem Đợt khám, Sổ khám, Bệnh án, Cảnh báo.
- **Quân y tiểu đoàn** (theo Bảng 4.4, chỉ trong tiểu đoàn mình): xác nhận lịch (đánh dấu quá hạn); lập yêu cầu khám theo mẫu MB04, thấy hạn tiếp nhận, bổ sung khi bị trả lại; xem kết quả tóm tắt và danh sách học viên cần theo dõi (gồm lời dặn từ tuyến trên); xem quân số.
- **Tiền sử bệnh:** bác sĩ chỉ xem được người đang được khám, điều trị (API cưỡng chế), ngay trong ca khám; chủ nhiệm tra được mọi học viên, mở bệnh án và xem cả chuyển tuyến, các kỳ khám trước; quân y tiểu đoàn chỉ xem kết quả tóm tắt của người trong đơn vị; văn thư chỉ xem hồ sơ hành chính. Mỗi lần xem ghi nhật ký.
- **Phiếu khám đợt:** bác sĩ nhập thể lực (tự tính BMI), chỉ tiêu, điểm chuyên khoa, rồi gửi duyệt với loại sức khỏe gợi ý theo điểm kém nhất. Chủ nhiệm mở phiếu xem kết quả trước khi duyệt; phiếu đã duyệt chỉ sửa được khi nêu lý do.
- **Bệnh án / chuyển tuyến / cảnh báo:** có màn hình bệnh án và diễn biến điều trị, lập/cập nhật giấy chuyển tuyến, và trang cảnh báo phục vụ theo dõi.
- **Thanh bên** thu gọn bằng nút cạnh logo; khi đã thu gọn, bấm vào logo để mở lại.

## Kiểm thử

| Bộ test | Lệnh | Trạng thái |
|---|---|---|
| Jest e2e (API) | `cd apps/api && npm test` | 101/101 đạt. Cần CSDL đang chạy |
| Vitest (web) | `cd apps/web && npm test` | 61/61 đạt |
| Kịch bản trình duyệt | — | Chưa có trong repo |

> Test e2e **ghi dữ liệu thật** (đợt khám, phiếu, yêu cầu, tài khoản) vào CSDL đang cấu hình. Muốn giữ CSDL demo sạch thì trỏ `DB_*` sang một SQL Server khác trước khi chạy.

Test e2e gồm: đăng nhập và khóa tài khoản, phân quyền theo vai trò, phạm vi tiểu đoàn, kiểm tra đầu vào, liên kết hồ sơ phải cùng một học viên, xác nhận lịch, phiếu khám, lượt khám, đơn thuốc, duyệt và sửa phiếu, nhật ký.

Các ca nghiệm thu trong thiết kế **chưa có test tự động**:

| Ca | Kỳ vọng | Kiểm chứng |
|---|---|---|
| Quân y tiểu đoàn tự tiếp nhận yêu cầu | 403 (mã 50032) | Thủ tục kiểm tra vai trò |
| `UPDATE`/`DELETE` trực tiếp trên `NHAT_KY` | Bị chặn (mã 50090) | Trigger |
| Sửa phiếu đã duyệt trực tiếp trên CSDL, không có `LY_DO_SUA` | Bị chặn (mã 50040) | Trigger (đã thử tay) |
| Chuyển trạng thái yêu cầu không hợp lệ | 409 | `CHUYEN_TRANG_THAI_YC` |
| Hai request liên tiếp dùng chung connection, vai trò khác nhau | Không rò quyền | `SESSION_CONTEXT` |

## Kịch bản demo

Kịch bản nghiệm thu theo thiết kế, làm được trên giao diện (chưa tự động hóa trong repo):

1. `qytd1` tạo yêu cầu khám cho học viên thuộc TD1; yêu cầu ở trạng thái `DA_GUI`.
2. `bacsi` tiếp nhận, bắt đầu khám, ghi lượt khám, kê đơn, trả kết quả tóm tắt; yêu cầu chuyển `DA_CO_KET_QUA`. Sau đó lập phiếu khám đợt, ghi chỉ tiêu, điểm chuyên khoa và gửi duyệt.
3. `chunhiem` duyệt phiếu khám. Thử sửa phiếu đã duyệt: bị chặn; nhập lý do thì sửa được và có dòng nhật ký.
4. `qytd2` đăng nhập, tìm học viên của TD1: không thấy (404 hoặc danh sách rỗng).
5. `admin` xem nhật ký: thấy thao tác thêm yêu cầu, trả kết quả, sửa phiếu có lý do.
6. `chunhiem` xem báo cáo theo loại sức khỏe: có số liệu của đợt khám mẫu.

## Lộ trình

Kế hoạch chi tiết nằm ở [`docs/superpowers/plans/2026-12-07-qlsk-demo.md`](docs/superpowers/plans/2026-12-07-qlsk-demo.md).

| Nhóm | Task | Nội dung | Trạng thái |
|---|---|---|---|
| Hạ tầng | 1 | Docker Compose, `mssql-init` chạy migration | ✅ |
| Hạ tầng | 2 | Seed và login `qlsk_app` (migration 0001–0003; bổ sung 0004–0005) | ✅ |
| API | 3 | Khung NestJS, pool `mssql`, `withSession` | ✅ (chưa có test rò session riêng) |
| API | 4 | Đăng nhập, khóa sau 5 lần sai, JWT, guard | ✅ |
| API | 5 | Ánh xạ lỗi CSDL → HTTP, validator | ✅ |
| API | 6 | Đợt khám và xác nhận lịch (M01) | ✅ |
| API | 7 | Học viên, phạm vi tiểu đoàn (K2) | ✅ |
| API | 8 | Yêu cầu khám và chuyển trạng thái (M05) | 🟡 chưa kiểm thử đủ các chuyển trạng thái |
| API | 9 | Lượt khám, kết quả tóm tắt, đơn thuốc (M06, M09) | ✅ |
| API | 10 | Phiếu khám, gửi duyệt, sửa có lý do (M02, M03) | ✅ luồng chính |
| API | 11 | Báo cáo (M13, M14) | 🟡 test quyền và tham số, chưa đối chiếu số liệu |
| API | 12 | Tài khoản, nhật ký (M15, M16) | ✅ |
| Web | 13 | Khung Vite, đăng nhập, layout theo vai trò | ✅ |
| Web | 14 | Màn hình văn thư, quân y tiểu đoàn | ✅ |
| Web | 15 | Màn hình bác sĩ, chủ nhiệm, quản trị | ✅ |
| Test | — | Jest e2e (API), Vitest (web) | ✅ 101/101, 61/61 |
| E2E | 16 | Playwright cho kịch bản demo | ⬜ |

Thứ tự ưu tiên theo báo cáo: M01 + M05 trước, sau đó M02/M03/M06/M09, rồi báo cáo và quản trị.

## Giới hạn và điểm chưa hoàn thành

Đối chiếu trung thực với báo cáo và phạm vi đã chốt:

- **Hai chỗ schema không có cột:** lý do trả lại phiếu khám nằm trong `NHAT_KY.LyDo`; kết quả chuyển tuyến được ghi thành một lượt khám có nhãn số giấy.
- **Một login cho mọi vai trò.** `qlsk_app` thuộc cả 5 role `r_*`, nên giới hạn theo vai trò chỉ dựa vào backend, thủ tục và RLS.
- **Chưa giới hạn tần suất đăng nhập.** Ai biết tên đăng nhập cũng khóa được tài khoản đó bằng 5 lần nhập sai.
- **Một số quy tắc nghiệp vụ API chưa chặn:** đặt yêu cầu sang "đã có kết quả" mà không trả kết quả tóm tắt và quản trị tự khóa tài khoản của mình (giao diện không cho, gọi API trực tiếp thì được); gán `idTd` không phải tiểu đoàn cho tài khoản hoặc lịch.
- **Báo cáo theo tháng tính theo giờ UTC,** nên lượt khám trước 07:00 ngày đầu tháng rơi vào tháng trước.
- **Cấu hình chỉ hợp cho demo:** cookie chưa đặt `Secure`, tin mọi chứng chỉ của SQL Server, cổng 1433 mở trên mọi giao diện mạng.
- **Không thêm cột so với schema:** không có `NgayCapNhat`/`ID_NguoiCapNhat`, không mã hóa CCCD/BHYT (K5), không có `HanXuLy`.
- **Dữ liệu định danh đang ở dạng rõ:** `HOC_VIEN.SoCCCD` là `CHAR(12)` có `UNIQUE`, `SoBHYT` là `VARCHAR(15)`. Chỉ được coi là dữ liệu giả lập.
- **Nhật ký không ghi xem danh sách** (chỉ ghi khi mở một hồ sơ) và không ghi đăng nhập.
- **Ngưỡng cảnh báo là giả định** (`apps/api/src/bao-cao/canh-bao.service.ts`): yêu cầu khẩn quá 4 giờ, thường quá 24 giờ; 5 ca cùng nhóm bệnh trong 3 ngày; tiến độ đợt chậm hơn 10 điểm phần trăm.
- **Chưa có sao lưu/khôi phục (K6), chưa đo hiệu năng, chưa có chế độ nháp khi mất kết nối.** Bảng 10.1 của báo cáo cũng mới ghi mục tiêu thời gian phản hồi.
- **Mã lỗi 50040 dùng chung** cho hai tình huống ("chỉ bác sĩ" ở `usp_TraKetQuaTomTat` và "phiếu đã duyệt" ở trigger), nên filter phải phân biệt bằng nội dung thông báo — rủi ro đã ghi trong thiết kế.
- **RLS lọc cả `sa`.** Cả schema và thiết kế ghi "db_owner không bị lọc", nhưng thử nghiệm trên SQL Server 2022 cho thấy FILTER predicate vẫn áp dụng: không đặt `SESSION_CONTEXT` thì `HOC_VIEN` trả 0 dòng (xem mục [Cài đặt và chạy](#cài-đặt-và-chạy)). Cần sửa ghi chú này trong báo cáo.
- **Khác biệt với báo cáo:** báo cáo mô tả 18 bảng + 2 bảng kiểm soát; schema có 21 bảng (thêm `CHUYEN_TRANG_THAI_YC`, dùng `NHAT_KY` thay `NHAT_KY_TRUY_CAP`), dùng `NGUOI_DUNG.ID_TD` + RLS thay cho lọc ở tầng nghiệp vụ.

## Tài liệu

- [Thiết kế web app demo](docs/superpowers/specs/2026-12-07-qlsk-demo-design.md) — phạm vi, kiến trúc, API, phân quyền, ánh xạ lỗi.
- [Kế hoạch triển khai 16 task](docs/superpowers/plans/2026-12-07-qlsk-demo.md) — từng bước, tiêu chí kiểm thử, Review Focus.
- [Schema SQL Server](db/qlsk_schema_sqlserver.sql) — nguồn sự thật về bảng, view, thủ tục, trigger, RLS.
- [Dữ liệu seed](db/migrations/0001_seed_demo.sql) — tài khoản, đơn vị, học viên, danh mục, đợt khám mẫu.
- [Dữ liệu để thao tác](db/migrations/0003_seed_hoat_dong.sql) — yêu cầu, lịch, phiếu, lượt khám, đơn thuốc giả lập.
- [Migration và runner](db/migrate.sh) — áp dụng schema, seed và login theo thứ tự.
- [Báo cáo đang chỉnh sửa (docx)](docs/bao-cao/BC_hiu_sua.docx) · [bản chi tiết (pdf)](docs/bao-cao/2_BanChitiet.pdf)
- [Ảnh demo giao diện](docs/bao-cao/anh-demo/)
- [Sơ đồ phân rã chức năng](docs/bao-cao/so_do_phan_ra_chuc_nang.png)

## Đóng góp

Repo phục vụ bài tập lớn của nhóm. Nếu bạn là thành viên:

1. Tạo nhánh theo tính năng: `feat/api-yeu-cau-kham`, `fix/rls-session-context`.
2. Commit theo Conventional Commits, mô tả tiếng Việt: `feat(api): thêm yêu cầu khám`, `test(web): smoke kịch bản demo`.
3. Chạy `npm run format` trong `apps/api` và `apps/web` (Prettier, cấu hình ở `.prettierrc.json`), rồi chạy test liên quan trước khi mở pull request; mỗi task trong kế hoạch đã có tiêu chí "chạy test, xác nhận đạt".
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

Logo `apps/web/public/logo-mta.png` thuộc về Học viện Kỹ thuật Quân sự, lấy từ [Wikipedia tiếng Việt](https://vi.wikipedia.org/wiki/T%E1%BA%ADp_tin:Logo_MTA_new.png) (ghi giấy phép "Sử dụng hợp lý"). Logo chỉ dùng cho bài tập lớn này và không thuộc phạm vi giấy phép của mã nguồn.

Chưa có giấy phép (`UNLICENSED`). Mã nguồn và tài liệu phục vụ mục đích học tập của nhóm; không sử dụng cho mục đích thương mại khi chưa có sự đồng ý của nhóm và Học viện.
