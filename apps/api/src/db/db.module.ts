import { Global, Module, OnApplicationShutdown, Inject } from '@nestjs/common';
import sql from 'mssql';
import { env } from '../config/env';

export const DB_POOL = Symbol('DB_POOL');

@Global()
@Module({
  providers: [
    {
      provide: DB_POOL,
      useFactory: async () => {
        const pool = new sql.ConnectionPool({
          server: env.db.server,
          port: env.db.port,
          database: env.db.database,
          user: env.db.user,
          password: env.db.password,
          options: { encrypt: true, trustServerCertificate: true },
          pool: { max: 10, min: 0, idleTimeoutMillis: 30000 },
        });
        return pool.connect();
      },
    },
  ],
  exports: [DB_POOL],
})
export class DbModule implements OnApplicationShutdown {
  constructor(@Inject(DB_POOL) private readonly pool: sql.ConnectionPool) {}
  async onApplicationShutdown(): Promise<void> {
    await this.pool.close();
  }
}
