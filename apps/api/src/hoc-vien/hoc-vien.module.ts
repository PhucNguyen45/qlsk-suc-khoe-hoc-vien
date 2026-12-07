import { Module } from '@nestjs/common';
import { HocVienController } from './hoc-vien.controller';
import { HocVienService } from './hoc-vien.service';

@Module({ controllers: [HocVienController], providers: [HocVienService] })
export class HocVienModule {}
