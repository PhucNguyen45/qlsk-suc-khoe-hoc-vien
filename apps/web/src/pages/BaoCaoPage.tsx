import { Space, Tabs } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useAuth } from '../auth/useAuth';
import { PageHeader } from '../components/PageHeader';
import { QueryTable } from '../components/QueryTable';
import { StatusTag } from '../components/StatusTag';
import { LOAI_KHAM } from '../labels';
import { formatDateTime } from '../format';
import type { BaoCaoLoaiSucKhoe, BaoCaoNhomBenh, CaDieuTri } from '../types/schema';
import { BieuDoLoaiSucKhoe, BieuDoNhomBenh } from './tong-quan/BieuDoSucKhoe';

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

const caColumns: ColumnsType<CaDieuTri> = [
  { title: 'Tiểu đoàn', dataIndex: 'TenTieuDoan' },
  { title: 'Nhóm bệnh', dataIndex: 'NhomBenhChinh' },
  { title: 'Học viên', dataIndex: 'HoTen' },
  { title: 'Vào viện', dataIndex: 'NgayVaoVien', render: formatDateTime },
  { title: 'Số ngày', dataIndex: 'SoNgay' },
];

export function BaoCaoPage() {
  const { user } = useAuth();
  const muc = [
    {
      key: 'dinh-ky',
      label: 'Khám định kỳ',
      children: (
        <Space orientation="vertical" size="large" style={{ width: '100%' }}>
          <BieuDoLoaiSucKhoe />
          <QueryTable<BaoCaoLoaiSucKhoe>
            title="Số liệu theo đợt và tiểu đoàn"
            queryKey="bc-loai"
            path="/bao-cao/loai-suc-khoe"
            columns={loaiColumns}
            rowKey={(r) => `${r.ID_DK}-${r.ID_TD}-${r.LoaiSucKhoe}`}
            emptyText="Chưa có phiếu khám nào được duyệt"
          />
        </Space>
      ),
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
    // Danh sách người bệnh chỉ dành cho chủ nhiệm quân y (chức năng 4.2)
    ...(user?.vaiTro === 'CHU_NHIEM'
      ? [
          {
            key: 'dieu-tri',
            label: 'Đang điều trị',
            children: (
              <QueryTable<CaDieuTri>
                title="Ca đang điều trị"
                queryKey="ca-dieu-tri"
                path="/bao-cao/ca-dieu-tri"
                columns={caColumns}
                rowKey="ID_BA"
                emptyText="Không có ca đang điều trị"
              />
            ),
          },
        ]
      : []),
  ];
  return (
    <>
      <PageHeader title="Báo cáo" />
      <Tabs items={muc} />
    </>
  );
}
