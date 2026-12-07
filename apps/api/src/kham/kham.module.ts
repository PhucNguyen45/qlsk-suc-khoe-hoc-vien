import { Module } from '@nestjs/common';
import { DonThuocController } from './don-thuoc.controller';
import { DonThuocService } from './don-thuoc.service';
import { LuotKhamController } from './luot-kham.controller';
import { LuotKhamService } from './luot-kham.service';
import { PhieuKhamController } from './phieu-kham.controller';
import { PhieuKhamService } from './phieu-kham.service';

@Module({
  controllers: [LuotKhamController, PhieuKhamController, DonThuocController],
  providers: [LuotKhamService, PhieuKhamService, DonThuocService],
})
export class KhamModule {}
