import { Module } from '@nestjs/common';
import { DotKhamController, LichController } from './dot-kham.controller';
import { DotKhamService } from './dot-kham.service';
import { LichService } from './lich.service';

@Module({
  controllers: [DotKhamController, LichController],
  providers: [DotKhamService, LichService],
})
export class DotKhamModule {}
