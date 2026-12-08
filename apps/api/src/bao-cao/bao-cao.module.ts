import { Module } from '@nestjs/common';
import { BaoCaoController } from './bao-cao.controller';
import { BaoCaoService } from './bao-cao.service';
import { CanhBaoController } from './canh-bao.controller';
import { CanhBaoService } from './canh-bao.service';

@Module({
  controllers: [BaoCaoController, CanhBaoController],
  providers: [BaoCaoService, CanhBaoService],
})
export class BaoCaoModule {}
