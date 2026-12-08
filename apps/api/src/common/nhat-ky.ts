import {
  CallHandler,
  ExecutionContext,
  Inject,
  Injectable,
  Logger,
  NestInterceptor,
  SetMetadata,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import sql from 'mssql';
import { mergeMap, type Observable } from 'rxjs';
import { DB_POOL } from '../db/db.module';

const KEY = 'nhatKy';

interface MoTa {
  hanhDong: string;
  bang: string;
}

/**
 * Đánh dấu thao tác cần ghi NHAT_KY. Không dùng cho thao tác mà thủ tục hoặc trigger
 * của schema đã tự ghi.
 */
export const GhiNhatKy = (hanhDong: string, bang: string) =>
  SetMetadata(KEY, { hanhDong, bang } satisfies MoTa);

/** Ghi sau khi thao tác thành công; thao tác bị từ chối hoặc lỗi thì không ghi. */
@Injectable()
export class NhatKyInterceptor implements NestInterceptor {
  private readonly logger = new Logger(NhatKyInterceptor.name);

  constructor(
    private readonly reflector: Reflector,
    @Inject(DB_POOL) private readonly pool: sql.ConnectionPool,
  ) {}

  intercept(ctx: ExecutionContext, next: CallHandler): Observable<unknown> {
    const moTa = this.reflector.get<MoTa | undefined>(KEY, ctx.getHandler());
    if (!moTa) return next.handle();
    const req = ctx.switchToHttp().getRequest();
    return next.handle().pipe(
      mergeMap(async (body) => {
        // Khóa: tham số :id, hoặc mã bản ghi vừa tạo (idBa, idHv, ...)
        const khoa = req.params?.id ?? Object.values(body ?? {})[0];
        try {
          await this.pool
            .request()
            .input('nd', sql.Int, req.user?.idNd ?? null)
            .input('hd', sql.NVarChar(40), moTa.hanhDong)
            .input('bang', sql.NVarChar(50), moTa.bang)
            .input('khoa', sql.NVarChar(50), khoa === undefined ? null : String(khoa))
            .query(`INSERT INTO dbo.NHAT_KY (ID_ND, HanhDong, BangDuLieu, KhoaDuLieu)
                    VALUES (@nd, @hd, @bang, @khoa)`);
        } catch (err) {
          // Dữ liệu đã được lưu: không báo lỗi cho người dùng, chỉ ghi log máy chủ
          this.logger.error(`Không ghi được nhật ký: ${(err as Error).message}`);
        }
        return body;
      }),
    );
  }
}
