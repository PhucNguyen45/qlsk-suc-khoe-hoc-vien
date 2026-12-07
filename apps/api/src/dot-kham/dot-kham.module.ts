import { Module } from '@nestjs/common';
import { DotKhamController } from './dot-kham.controller';
import { LichController } from './lich.controller';
import { DotKhamService } from './dot-kham.service';
import { LichService } from './lich.service';

@Module({
  controllers: [DotKhamController, LichController],
  providers: [DotKhamService, LichService],
})
export class DotKhamModule {}
