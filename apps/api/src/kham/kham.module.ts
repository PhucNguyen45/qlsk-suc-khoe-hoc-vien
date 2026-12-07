import { Module } from '@nestjs/common';
import { KhamController } from './kham.controller';
import { KhamService } from './kham.service';

@Module({ controllers: [KhamController], providers: [KhamService] })
export class KhamModule {}
