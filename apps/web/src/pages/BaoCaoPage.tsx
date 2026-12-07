import { Row, Space } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { PageHeader } from '../components/PageHeader';
import { QueryTable } from '../components/QueryTable';
import { StatusTag } from '../components/StatusTag';
import { LOAI_KHAM } from '../labels';
import type { BaoCaoLoaiSucKhoe, BaoCaoNhomBenh } from '../types/schema';
import { BieuDoSucKhoe } from './tong-quan/BieuDoSucKhoe';

const loaiColumns: ColumnsType<BaoCaoLoaiSucKhoe> = [
  { title: 'Đợt', dataIndex: 'TenDot' },
  { title: 'Tiểu đoàn', dataIndex: 'TenTieuDoan' },
  { title: 'Loại sức khỏe', dataIndex: 'LoaiSucKhoe', render: (v) => `Loại ${v}` },
  { title: 'Số học viên', dataIndex: 'SoHocVien' },
];

const nhomColumns: ColumnsType<BaoCaoNhomBenh> = [
  { title: 'Năm', dataIndex: 'Nam' },
  { title: 'Tháng', dataIndex: 'Thang' },
  { title: 'Nhóm bệnh', dataIndex: 'NhomBenh' },
  {
    title: 'Loại khám',
    dataIndex: 'LoaiKham',
    render: (v) => <StatusTag map={LOAI_KHAM} value={v} />,
  },
  { title: 'Số lượt khám', dataIndex: 'SoLuotKham' },
];

export function BaoCaoPage() {
  return (
    <Space orientation="vertical" size="large" style={{ width: '100%' }}>
      <div>
        <PageHeader title="Báo cáo" subtitle="Biểu đồ tổng hợp, bảng số liệu chi tiết ở dưới" />
        <Row gutter={[16, 16]}>
          <BieuDoSucKhoe />
        </Row>
      </div>
      <QueryTable<BaoCaoLoaiSucKhoe>
        title="Số liệu loại sức khỏe"
        queryKey="bc-loai"
        path="/bao-cao/loai-suc-khoe"
        columns={loaiColumns}
        rowKey={(r) => `${r.ID_DK}-${r.ID_TD}-${r.LoaiSucKhoe}`}
        emptyText="Chưa có phiếu khám nào được duyệt"
      />
      <QueryTable<BaoCaoNhomBenh>
        title="Số liệu nhóm bệnh"
        queryKey="bc-nhom"
        path="/bao-cao/nhom-benh"
        columns={nhomColumns}
        rowKey={(r) => `${r.Nam}-${r.Thang}-${r.NhomBenh}-${r.LoaiKham}`}
        emptyText="Chưa có lượt khám nào"
      />
    </Space>
  );
}
