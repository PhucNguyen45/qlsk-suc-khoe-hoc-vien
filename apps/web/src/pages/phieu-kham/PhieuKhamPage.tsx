import { useState } from 'react';
import { Button, Flex, Segmented } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/useAuth';
import { QueryTable } from '../../components/QueryTable';
import { StatusTag } from '../../components/StatusTag';
import { formatDate } from '../../format';
import { TRANG_THAI_PHIEU, toOptions } from '../../labels';
import type { PhieuKhamRow } from '../../types/schema';
import { CreatePhieu } from './CreatePhieu';
import { DuyetPhieu } from './DuyetPhieu';

const TAT_CA = '';

export function PhieuKhamPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const bacSi = user?.vaiTro === 'BAC_SI';
  const vanThu = user?.vaiTro === 'VAN_THU';
  const chuNhiem = user?.vaiTro === 'CHU_NHIEM';
  // Chủ nhiệm vào trang là để duyệt nên mở sẵn phiếu đang chờ
  const [trangThai, setTrangThai] = useState<string>(chuNhiem ? 'CHO_DUYET' : TAT_CA);

  const columns: ColumnsType<PhieuKhamRow> = [
    { title: 'Mã', dataIndex: 'ID_PK' },
    {
      title: 'Học viên',
      dataIndex: 'HoTen',
      render: (hoTen, r) => <Link to={`/phieu-kham/${r.ID_PK}`}>{hoTen}</Link>,
    },
    { title: 'Đợt khám', dataIndex: 'TenDot' },
    { title: 'Ngày khám', dataIndex: 'NgayKham', render: formatDate },
    { title: 'Loại sức khỏe', dataIndex: 'LoaiSucKhoe', render: (v) => (v ? `Loại ${v}` : '—') },
    // Văn thư chỉ nhận phiếu đã duyệt nên không cần cột trạng thái
    ...(vanThu
      ? []
      : [
          {
            title: 'Trạng thái',
            dataIndex: 'TrangThai',
            render: (v: string) => <StatusTag map={TRANG_THAI_PHIEU} value={v} />,
          },
        ]),
    {
      title: 'Thao tác',
      render: (_, r) => (
        <Flex gap={4} wrap>
          {chuNhiem && r.TrangThai === 'CHO_DUYET' && <DuyetPhieu phieu={r} />}
          <Button type="link" onClick={() => navigate(`/phieu-kham/${r.ID_PK}`)}>
            {vanThu
              ? 'In phiếu'
              : bacSi && (r.TrangThai === 'DANG_KHAM' || r.TrangThai === 'TRA_LAI')
                ? 'Nhập kết quả'
                : 'Xem phiếu'}
          </Button>
        </Flex>
      ),
    },
  ];

  return (
    <QueryTable<PhieuKhamRow>
      title={vanThu ? 'In phiếu khám' : 'Phiếu khám'}
      subtitle={
        vanThu
          ? 'Phiếu khám đã được chủ nhiệm duyệt'
          : 'Phiếu khám theo đợt: chỉ tiêu, điểm chuyên khoa, phân loại sức khỏe'
      }
      queryKey="phieu-kham"
      path="/phieu-kham"
      paged
      params={{ trangThai }}
      filters={
        vanThu ? undefined : (
          <Segmented
            value={trangThai}
            onChange={setTrangThai}
            options={[{ value: TAT_CA, label: 'Tất cả' }, ...toOptions(TRANG_THAI_PHIEU)]}
          />
        )
      }
      columns={columns}
      rowKey="ID_PK"
      emptyText="Chưa có phiếu khám"
      toolbar={bacSi ? <CreatePhieu /> : undefined}
    />
  );
}
