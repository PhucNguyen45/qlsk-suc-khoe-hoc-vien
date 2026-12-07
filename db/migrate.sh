#!/bin/sh
# Chạy trong container mssql-init (xem docker-compose.yml).
# 1. Nếu database chưa có: chạy schema gốc (một lần) và ghi nhận 0000_schema_goc.
# 2. Chạy mọi file trong db/migrations/ theo thứ tự tên mà chưa có trong dbo.schema_migrations.
set -eu

DB=QL_SucKhoe_HocVien
# Trích dẫn từng tham số: mật khẩu có khoảng trắng hay ký tự đặc biệt không bị shell tách.
# SQLCMDPASSWORD thay cho -P để mật khẩu sa không nằm trên dòng lệnh.
export SQLCMDPASSWORD="$MSSQL_SA_PASSWORD"
run_sql() {
  /opt/mssql-tools18/bin/sqlcmd -C -I -S mssql -U sa -b -v MSSQL_APP_PASSWORD="$MSSQL_APP_PASSWORD" "$@"
}

scalar() {
  run_sql -d "$1" -h -1 -W -Q "SET NOCOUNT ON; $2" | tr -d '[:space:]'
}

record() {
  run_sql -d "$DB" -Q "INSERT INTO dbo.schema_migrations (ten_file) VALUES (N'$1');"
}

FRESH=0
if [ "$(scalar master "SELECT COUNT(*) FROM sys.databases WHERE name = N'$DB';")" = "0" ]; then
  FRESH=1
  echo "Database chưa có: chạy schema gốc"
  run_sql -i /db/qlsk_schema_sqlserver.sql
fi

run_sql -d "$DB" -Q "IF OBJECT_ID(N'dbo.schema_migrations', N'U') IS NULL
CREATE TABLE dbo.schema_migrations (
    ten_file   NVARCHAR(200) NOT NULL CONSTRAINT PK_schema_migrations PRIMARY KEY,
    ap_dung_luc DATETIME2 NOT NULL CONSTRAINT DF_schema_migrations_luc DEFAULT SYSDATETIME()
);"

if [ "$FRESH" = "1" ]; then
  record "0000_schema_goc"
fi

for f in /db/migrations/*.sql; do
  [ -e "$f" ] || continue
  ten=$(basename "$f" .sql)
  if [ "$(scalar "$DB" "SELECT COUNT(*) FROM dbo.schema_migrations WHERE ten_file = N'$ten';")" = "0" ]; then
    echo "Áp dụng $ten"
    run_sql -d "$DB" -i "$f"
    record "$ten"
  fi
done

echo "Migration hoàn tất."
