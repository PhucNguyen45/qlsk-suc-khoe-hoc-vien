import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';

// Mã lỗi THROW trong db/qlsk_schema_sqlserver.sql → HTTP. Mã không liệt kê → 400.
const MAP: Record<number, HttpStatus> = {
  50020: HttpStatus.FORBIDDEN,
  50021: HttpStatus.NOT_FOUND,
  50030: HttpStatus.NOT_FOUND,
  50031: HttpStatus.CONFLICT,
  50032: HttpStatus.FORBIDDEN,
  50033: HttpStatus.FORBIDDEN,
  50034: HttpStatus.FORBIDDEN,
  50036: HttpStatus.UNAUTHORIZED,
  50041: HttpStatus.CONFLICT,
  50050: HttpStatus.FORBIDDEN,
  50051: HttpStatus.CONFLICT,
  50060: HttpStatus.FORBIDDEN,
  50061: HttpStatus.CONFLICT,
  50090: HttpStatus.FORBIDDEN,
};

// Lỗi ràng buộc của SQL Server: trùng UNIQUE (2627, 2601), CHECK hoặc khóa ngoại (547)
const CONSTRAINT_ERRORS = new Set([2627, 2601, 547]);

function statusFor(number: number, message: string): HttpStatus {
  // 50040 dùng chung cho hai trường hợp: phân biệt bằng nội dung thông báo
  if (number === 50040) {
    return message.includes('Chỉ bác sĩ') ? HttpStatus.FORBIDDEN : HttpStatus.CONFLICT;
  }
  return MAP[number] ?? HttpStatus.BAD_REQUEST;
}

@Catch()
export class SqlErrorFilter implements ExceptionFilter {
  private readonly logger = new Logger(SqlErrorFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const res = host.switchToHttp().getResponse();
    const send = (statusCode: number, message: string) =>
      res.status(statusCode).json({ statusCode, message });

    if (exception instanceof HttpException) {
      res.status(exception.getStatus()).json(exception.getResponse());
      return;
    }

    const e = exception as {
      number?: number;
      message?: string;
      originalError?: { number?: number };
    };
    const number = e?.number ?? e?.originalError?.number;
    if (typeof number === 'number' && number >= 50000 && number < 51000) {
      const message = e.message ?? 'Yêu cầu không hợp lệ';
      send(statusFor(number, message), message);
      return;
    }
    if (typeof number === 'number' && CONSTRAINT_ERRORS.has(number)) {
      send(HttpStatus.CONFLICT, 'Dữ liệu trùng hoặc vi phạm ràng buộc');
      return;
    }

    // Lỗi khác: ghi log để tra cứu, không lộ chi tiết kỹ thuật ra ngoài
    this.logger.error(exception instanceof Error ? exception.stack : String(exception));
    send(HttpStatus.INTERNAL_SERVER_ERROR, 'Lỗi hệ thống');
  }
}
