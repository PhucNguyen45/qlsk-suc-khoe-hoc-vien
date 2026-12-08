import { Space, Tabs } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useAuth } from '../auth/useAuth';
import { PageHeader } from '../components/PageHeader';
import { QueryTable } from '../components/QueryTable';
import { StatusTag } from '../components/StatusTag';
import { LOAI_KHAM } from '../labels';
import { formatDateTime } from '../format';
import type { BaoCaoNhomBenh, CaDieuTri } from '../types/schema';
import { BaoCaoDinhKy } from './BaoCaoDinhKy';
import { BieuDoNhomBenh } from './tong-quan/BieuDoSucKhoe';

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

const caColumns: ColumnsType<CaDieuTri> = [
  { title: 'Tiểu đoàn', dataIndex: 'TenTieuDoan' },
  { title: 'Nhóm bệnh', dataIndex: 'NhomBenhChinh' },
  { title: 'Học viên', dataIndex: 'HoTen', key: 'hocVien' },
  { title: 'Vào viện', dataIndex: 'NgayVaoVien', render: formatDateTime },
  { title: 'Số ngày', dataIndex: 'SoNgay' },
];

export function BaoCaoPage() {
  const { user } = useAuth();
  const muc = [
    {
      key: 'dinh-ky',
      label: 'Khám định kỳ',
      children: <BaoCaoDinhKy />,
    },
    {
      key: 'kham-benh',
      label: 'Khám bệnh',
      children: (
        <Space orientation="vertical" size="large" style={{ width: '100%' }}>
          <BieuDoNhomBenh />
          <QueryTable<BaoCaoNhomBenh>
            title="Số liệu theo tháng và nhóm bệnh"
            queryKey="bc-nhom"
            path="/bao-cao/nhom-benh"
            columns={nhomColumns}
            rowKey={(r) => `${r.Nam}-${r.Thang}-${r.NhomBenh}-${r.LoaiKham}`}
            emptyText="Chưa có lượt khám nào"
          />
        </Space>
      ),
    },
    {
      key: 'dieu-tri',
      label: 'Đang điều trị',
      children: (
        <QueryTable<CaDieuTri>
          title="Ca đang điều trị"
          queryKey="ca-dieu-tri"
          path="/bao-cao/ca-dieu-tri"
          // Văn thư chỉ cần số liệu theo đơn vị, nhóm bệnh nên không có họ tên
          columns={
            user?.vaiTro === 'CHU_NHIEM' ? caColumns : caColumns.filter((c) => c.key !== 'hocVien')
          }
          rowKey="ID_BA"
          emptyText="Không có ca đang điều trị"
        />
      ),
    },
  ];
  return (
    <>
      <PageHeader title="Báo cáo" />
      <Tabs items={muc} />
    </>
  );
}
