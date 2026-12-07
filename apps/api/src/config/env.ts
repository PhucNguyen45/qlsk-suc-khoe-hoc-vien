// Đọc biến môi trường một lần, kiểm tra thiếu thì dừng ngay khi khởi động.
function required(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Thiếu biến môi trường ${name}`);
  return v;
}

export const env = {
  port: Number(process.env.PORT ?? 3000),
  db: {
    server: process.env.DB_HOST ?? 'localhost',
    port: Number(process.env.DB_PORT ?? 1433),
    database: process.env.DB_NAME ?? 'QL_SucKhoe_HocVien',
    user: process.env.DB_USER ?? 'qlsk_app',
    password: process.env.DB_PASSWORD ?? '',
  },
  jwtSecret: process.env.JWT_SECRET ?? '',
  cookieName: 'qlsk_token',
  cookieMaxAgeMs: 8 * 60 * 60 * 1000,
  required,
};
