import { useState } from 'react';
import { Flex, Segmented, Typography } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useAuth } from '../../auth/useAuth';
import { QueryTable } from '../../components/QueryTable';
import { StatusTag } from '../../components/StatusTag';
import { formatDate } from '../../format';
import { TRANG_THAI_GIAY, toOptions } from '../../labels';
import type { GiayChuyen } from '../../types/schema';
import { CreateGiay } from './CreateGiay';
import { HoSoDuyet } from './HoSoDuyet';
import { InGiay } from './InGiay';
import { ThaoTacGiay } from './ThaoTacGiay';

const TAT_CA = '';
const DA_DUOC_DUYET = ['DA_DUYET', 'DA_CHUYEN', 'HOAN_THANH'];

export function ChuyenTuyenPage() {
  const { user } = useAuth();
  const chuNhiem = user?.vaiTro === 'CHU_NHIEM';
  const [trangThai, setTrangThai] = useState<string>(chuNhiem ? 'CHO_DUYET' : TAT_CA);

  const columns: ColumnsType<GiayChuyen> = [
    {
      title: 'Số giấy',
      dataIndex: 'SoGiay',
      render: (v) => <span style={{ whiteSpace: 'nowrap' }}>{v}</span>,
    },
    { title: 'Học viên', dataIndex: 'HoTen' },
    { title: 'Ngày viết', dataIndex: 'NgayViet', render: formatDate },
    { title: 'Nơi chuyển đến', dataIndex: 'NoiChuyenDen' },
    { title: 'Lý do', dataIndex: 'LyDoChuyen' },
    {
      title: 'Trạng thái',
      dataIndex: 'TrangThai',
      render: (v, r) => (
        <>
          <StatusTag map={TRANG_THAI_GIAY} value={v} />
          {r.KetQuaChanDoan && (
            <div>
              <Typography.Text type="secondary">{r.KetQuaChanDoan}</Typography.Text>
            </div>
          )}
        </>
      ),
    },
    {
      title: 'Thao tác',
      render: (_, r) => (
        <Flex gap={4} wrap>
          {chuNhiem ? <HoSoDuyet giay={r} /> : <ThaoTacGiay vaiTro={user!.vaiTro} giay={r} />}
          {/* Bác sĩ lập giấy nên cũng là người in */}
          {user?.vaiTro === 'BAC_SI' && DA_DUOC_DUYET.includes(r.TrangThai) && <InGiay giay={r} />}
        </Flex>
      ),
    },
  ];

  return (
    <QueryTable<GiayChuyen>
      title="Chuyển tuyến"
      subtitle="Giấy chuyển tuyến và kết quả từ tuyến trên"
      queryKey="chuyen-tuyen"
      path="/chuyen-tuyen"
      paged
      params={{ trangThai }}
      filters={
        <Segmented
          value={trangThai}
          onChange={setTrangThai}
          options={[{ value: TAT_CA, label: 'Tất cả' }, ...toOptions(TRANG_THAI_GIAY)]}
        />
      }
      columns={columns}
      rowKey="ID_GCT"
      emptyText="Chưa có giấy chuyển tuyến"
      toolbar={user?.vaiTro === 'BAC_SI' ? <CreateGiay /> : undefined}
    />
  );
}
