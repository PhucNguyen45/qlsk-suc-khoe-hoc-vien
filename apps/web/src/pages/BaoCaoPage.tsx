import { Space } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { QueryTable } from '../components/QueryTable';
import type { BaoCaoLoaiSucKhoe, BaoCaoNhomBenh } from '../types/schema';

const loaiColumns: ColumnsType<BaoCaoLoaiSucKhoe> = [
  { title: 'Đợt', dataIndex: 'TenDot' },
  { title: 'Tiểu đoàn', dataIndex: 'TenTieuDoan' },
  { title: 'Loại sức khỏe', dataIndex: 'LoaiSucKhoe' },
  { title: 'Số học viên', dataIndex: 'SoHocVien' },
];

const nhomColumns: ColumnsType<BaoCaoNhomBenh> = [
  { title: 'Năm', dataIndex: 'Nam' },
  { title: 'Tháng', dataIndex: 'Thang' },
  { title: 'Nhóm bệnh', dataIndex: 'NhomBenh' },
  { title: 'Loại khám', dataIndex: 'LoaiKham' },
  { title: 'Số lượt khám', dataIndex: 'SoLuotKham' },
];

export function BaoCaoPage() {
  return (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      <QueryTable<BaoCaoLoaiSucKhoe>
        title="Báo cáo loại sức khỏe"
        queryKey="bc-loai"
        path="/bao-cao/loai-suc-khoe"
        columns={loaiColumns}
        rowKey={(r) => `${r.ID_DK}-${r.ID_TD}-${r.LoaiSucKhoe}`}
      />
      <QueryTable<BaoCaoNhomBenh>
        title="Báo cáo nhóm bệnh"
        queryKey="bc-nhom"
        path="/bao-cao/nhom-benh"
        columns={nhomColumns}
        rowKey={(r) => `${r.Nam}-${r.Thang}-${r.NhomBenh}-${r.LoaiKham}`}
      />
    </Space>
  );
}
