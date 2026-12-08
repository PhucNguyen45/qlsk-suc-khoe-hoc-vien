import { Select, type SelectProps } from 'antd';

// Danh mục chọn để số liệu theo nhóm bệnh không bị mỗi người gõ một kiểu.
// CSDL không có bảng danh mục nhóm bệnh nên danh sách đặt ở đây.
const NHOM_BENH = [
  'Hô hấp',
  'Tiêu hóa',
  'Cơ xương khớp',
  'Da liễu',
  'Chấn thương',
  'Mắt',
  'Răng hàm mặt',
  'Tai mũi họng',
  'Tim mạch',
  'Thần kinh',
  'Truyền nhiễm',
  'Khác',
].map((value) => ({ value, label: value }));

export function NhomBenhSelect(props: SelectProps<string>) {
  return <Select placeholder="Chọn nhóm bệnh" allowClear {...props} options={NHOM_BENH} />;
}
