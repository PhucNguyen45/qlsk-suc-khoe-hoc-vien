// Đọc biến môi trường một lần khi khởi động. Thiếu bí mật thì dừng ngay.
function required(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Thiếu biến môi trường ${name} (xem apps/api/.env.example)`);
  return v;
}

export const env = {
  port: Number(process.env.PORT ?? 3000),
  db: {
    server: process.env.DB_HOST ?? 'localhost',
    port: Number(process.env.DB_PORT ?? 1433),
    database: process.env.DB_NAME ?? 'QL_SucKhoe_HocVien',
    user: process.env.DB_USER ?? 'qlsk_app',
    password: required('DB_PASSWORD'),
  },
  jwtSecret: required('JWT_SECRET'),
  cookieName: 'qlsk_token',
  sessionSeconds: 8 * 60 * 60, // dùng chung cho hạn JWT và cookie
};
