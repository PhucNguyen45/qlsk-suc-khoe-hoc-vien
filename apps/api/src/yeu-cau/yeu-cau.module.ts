import { Module } from '@nestjs/common';
import { YeuCauController } from './yeu-cau.controller';
import { YeuCauService } from './yeu-cau.service';

@Module({ controllers: [YeuCauController], providers: [YeuCauService] })
export class YeuCauModule {}
