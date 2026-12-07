// Nạp apps/api/.env vào process.env của môi trường Jest.
// process.loadEnvFile không dùng được ở đây: Jest chạy test trong bản sao process.env riêng,
// nên các biến nạp bằng loadEnvFile không tới được src/config/env.ts.
import fs from 'node:fs';
import path from 'node:path';

const file = path.join(__dirname, '..', '.env');
if (fs.existsSync(file)) {
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = /^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*)\s*$/.exec(line);
    if (!m || line.trim().startsWith('#')) continue;
    if (!process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}
