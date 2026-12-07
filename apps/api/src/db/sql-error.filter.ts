import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from '@nestjs/common';

// Mã lỗi THROW trong db/qlsk_schema_sqlserver.sql → HTTP
const MAP: Record<number, HttpStatus> = {
  50020: HttpStatus.FORBIDDEN,
  50032: HttpStatus.FORBIDDEN,
  50033: HttpStatus.FORBIDDEN,
  50034: HttpStatus.FORBIDDEN,
  50050: HttpStatus.FORBIDDEN,
  50060: HttpStatus.FORBIDDEN,
  50090: HttpStatus.FORBIDDEN,
  50021: HttpStatus.NOT_FOUND,
  50030: HttpStatus.NOT_FOUND,
  50031: HttpStatus.CONFLICT,
  50041: HttpStatus.CONFLICT,
  50051: HttpStatus.CONFLICT,
  50061: HttpStatus.CONFLICT,
  50036: HttpStatus.UNAUTHORIZED,
};

// 50040 dùng chung cho hai trường hợp: phân biệt bằng nội dung thông báo
function statusFor(number: number, message: string): HttpStatus {
  if (number === 50040) {
    return message.includes('Chỉ bác sĩ') ? HttpStatus.FORBIDDEN : HttpStatus.CONFLICT;
  }
  if (number === 2627 || number === 2601) return HttpStatus.CONFLICT; // vi phạm UNIQUE
  if (number === 547) return HttpStatus.CONFLICT; // vi phạm CHECK / khóa ngoại
  return MAP[number] ?? HttpStatus.BAD_REQUEST;
}

@Catch()
export class SqlErrorFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const res = host.switchToHttp().getResponse();

    if (exception instanceof HttpException) {
      res.status(exception.getStatus()).json(exception.getResponse());
      return;
    }

    const e = exception as { number?: number; message?: string; originalError?: { number?: number } };
    const number = e?.number ?? e?.originalError?.number;
    if (typeof number === 'number' && number >= 50000 && number < 51000) {
      const message = e.message ?? 'Yêu cầu không hợp lệ';
      res.status(statusFor(number, message)).json({ statusCode: statusFor(number, message), message });
      return;
    }
    if (typeof number === 'number' && (number === 2627 || number === 2601 || number === 547)) {
      res.status(HttpStatus.CONFLICT).json({ statusCode: 409, message: 'Dữ liệu trùng hoặc vi phạm ràng buộc' });
      return;
    }

    // Lỗi khác: không lộ chi tiết kỹ thuật ra ngoài
    res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({ statusCode: 500, message: 'Lỗi hệ thống' });
  }
}
