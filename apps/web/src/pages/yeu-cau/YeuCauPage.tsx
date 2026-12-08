import { useState } from 'react';
import { Button, Segmented, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { QueryTable } from '../../components/QueryTable';
import { StatusTag } from '../../components/StatusTag';
import { formatDateTime } from '../../format';
import { MUC_DO, TRANG_THAI_YEU_CAU, toOptions } from '../../labels';
import type { VTdYeuCau } from '../../types/schema';
import { ChiTietYeuCau } from './ChiTietYeuCau';
import { CreateYeuCau } from './CreateYeuCau';
import { hanTiepNhan } from './hanTiepNhan';
import { ThaoTacYeuCau } from './ThaoTacYeuCau';

const TAT_CA = '';

// Quân y tiểu đoàn lập và theo dõi yêu cầu khám (v_TD_YeuCau)
export function YeuCauPage({ title = 'Yêu cầu khám' }: { title?: string }) {
  const [trangThai, setTrangThai] = useState<string>(TAT_CA);
  const [dangXem, setDangXem] = useState<number | null>(null);

  const columns: ColumnsType<VTdYeuCau> = [
    { title: 'Mã', dataIndex: 'ID_YC' },
    {
      title: 'Học viên',
      dataIndex: 'HoTen',
      render: (hoTen, r) => (
        <Button type="link" style={{ padding: 0 }} onClick={() => setDangXem(r.ID_YC)}>
          {hoTen}
        </Button>
      ),
    },
    { title: 'Ngày lập', dataIndex: 'NgayTao', render: formatDateTime },
    { title: 'Mức độ', dataIndex: 'MucDo', render: (v) => <StatusTag map={MUC_DO} value={v} /> },
    {
      title: 'Trạng thái',
      dataIndex: 'TrangThai',
      render: (v) => <StatusTag map={TRANG_THAI_YEU_CAU} value={v} />,
    },
    {
      title: 'Hạn tiếp nhận',
      render: (_, r) => {
        if (r.TrangThai !== 'DA_GUI') return '—';
        const han = hanTiepNhan(r.NgayTao, r.MucDo);
        return han < new Date() ? (
          <Tag color="red">Quá hạn</Tag>
        ) : (
          formatDateTime(han.toISOString())
        );
      },
    },
    {
      title: 'Thao tác',
      render: (_, r) => <ThaoTacYeuCau yeuCau={r} onXem={() => setDangXem(r.ID_YC)} />,
    },
  ];

  return (
    <>
      <QueryTable<VTdYeuCau>
        title={title}
        subtitle="Bấm vào tên học viên để xem chi tiết và diễn biến"
        queryKey="yeu-cau"
        path="/yeu-cau"
        paged
        params={{ trangThai }}
        filters={
          <Segmented
            value={trangThai}
            onChange={setTrangThai}
            options={[{ value: TAT_CA, label: 'Tất cả' }, ...toOptions(TRANG_THAI_YEU_CAU)]}
          />
        }
        columns={columns}
        rowKey="ID_YC"
        emptyText="Không có yêu cầu nào"
        toolbar={<CreateYeuCau />}
      />
      <ChiTietYeuCau idYc={dangXem} onClose={() => setDangXem(null)} />
    </>
  );
}
