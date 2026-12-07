import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { DbModule } from './db/db.module';
import { SqlErrorFilter } from './db/sql-error.filter';
import { AuthModule } from './auth/auth.module';
import { DotKhamModule } from './dot-kham/dot-kham.module';
import { HocVienModule } from './hoc-vien/hoc-vien.module';
import { YeuCauModule } from './yeu-cau/yeu-cau.module';
import { KhamModule } from './kham/kham.module';
import { BaoCaoModule } from './bao-cao/bao-cao.module';
import { AdminModule } from './admin/admin.module';

@Module({
  imports: [
    DbModule,
    AuthModule,
    DotKhamModule,
    HocVienModule,
    YeuCauModule,
    KhamModule,
    BaoCaoModule,
    AdminModule,
  ],
  providers: [{ provide: APP_FILTER, useClass: SqlErrorFilter }],
})
export class AppModule {}
