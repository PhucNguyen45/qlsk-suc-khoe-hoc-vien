import { Tag } from 'antd';
import type { Label } from '../labels';

/** Hiển thị một mã CSDL bằng tên tiếng Việt; mã lạ giữ nguyên. */
export function StatusTag({ map, value }: { map: Record<string, Label>; value: string }) {
  const label = map[value];
  return <Tag color={label?.color}>{label?.text ?? value}</Tag>;
}
