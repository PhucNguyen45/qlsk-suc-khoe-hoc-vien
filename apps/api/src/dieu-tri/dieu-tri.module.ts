import { Module } from '@nestjs/common';
import { BenhAnController } from './benh-an.controller';
import { BenhAnService } from './benh-an.service';
import { ChuyenTuyenController } from './chuyen-tuyen.controller';
import { ChuyenTuyenService } from './chuyen-tuyen.service';

@Module({
  controllers: [BenhAnController, ChuyenTuyenController],
  providers: [BenhAnService, ChuyenTuyenService],
})
export class DieuTriModule {}
