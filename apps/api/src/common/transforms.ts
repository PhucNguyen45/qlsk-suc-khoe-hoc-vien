import { Transform } from 'class-transformer';

/** Cắt khoảng trắng đầu cuối trước khi kiểm tra: chuỗi toàn khoảng trắng coi như rỗng. */
export const Trim = () =>
  Transform(({ value }) => (typeof value === 'string' ? value.trim() : value));
