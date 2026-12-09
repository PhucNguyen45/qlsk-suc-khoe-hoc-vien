import { useState } from 'react';
import { Button, Flex, Popconfirm, Typography } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useApiAction } from '../../api/mutate';
import { useAuth } from '../../auth/useAuth';
import { QueryTable } from '../../components/QueryTable';
import { StatusTag } from '../../components/StatusTag';
import { formatDate } from '../../format';
import { LOAI_DOT, TRANG_THAI_DOT, locCot } from '../../labels';
import type { DotKham } from '../../types/schema';
import { ChiTietDot } from './ChiTietDot';
import { coTheGuiLich } from './coTheGuiLich';
import { CreateDotKham, SuaDotKham } from './DotKhamForm';
import { GuiLich } from './GuiLich';

function ChuyenDot(props: { id: number; viec: string; nhan: string; hoi: string }) {
  const mut = useApiAction<void>({
    method: 'POST',
    path: () => `/dot-kham/${props.id}/${props.viec}`,
    invalidate: ['dot-kham'],
    successText: 'Đã cập nhật đợt khám',
  });
  return (
    <Popconfirm title={props.hoi} okText="Đồng ý" cancelText="Không" onConfirm={() => mut.mutate()}>
      <Button type="link" loading={mut.isPending}>
        {props.nhan}
      </Button>
    </Popconfirm>
  );
}

function XoaDot({ dot }: { dot: DotKham }) {
  const mut = useApiAction<void>({
    method: 'DELETE',
    path: () => `/dot-kham/${dot.ID_DK}`,
    invalidate: ['dot-kham'],
    successText: 'Đã xóa đợt khám',
  });
  return (
    <Popconfirm
      title={`Xóa đợt "${dot.TenDot}"? Không khôi phục được.`}
      okText="Xóa đợt"
      okButtonProps={{ danger: true }}
      cancelText="Không"
      onConfirm={() => mut.mutate()}
    >
      <Button type="link" danger loading={mut.isPending}>
        Xóa
      </Button>
    </Popconfirm>
  );
}

export function DotKhamPage() {
  const { user } = useAuth();
  // Chủ nhiệm xem tiến độ và xác nhận, việc lập và gửi lịch là của văn thư
  const vanThu = user?.vaiTro === 'VAN_THU';
  const [dangXem, setDangXem] = useState<DotKham | null>(null);

  const columns: ColumnsType<DotKham> = [
    { title: 'Mã', dataIndex: 'ID_DK' },
    {
      title: 'Tên đợt',
      dataIndex: 'TenDot',
      width: 200,
      render: (ten, r) => (
        <Button
          type="link"
          style={{ padding: 0, height: 'auto', whiteSpace: 'normal', textAlign: 'left' }}
          onClick={() => setDangXem(r)}
        >
          {ten}
        </Button>
      ),
    },
    {
      title: 'Loại',
      dataIndex: 'LoaiDot',
      render: (v) => <StatusTag map={LOAI_DOT} value={v} />,
      ...locCot<DotKham>(LOAI_DOT, 'LoaiDot'),
    },
    // Gộp ngày bắt đầu và kết thúc để bảng vừa màn hình, cột Thao tác không bị khuất
    {
      title: 'Thời gian',
      dataIndex: 'NgayBatDau',
      render: (v, r) => (
        <>
          <div style={{ whiteSpace: 'nowrap' }}>{formatDate(v)}</div>
          <div style={{ whiteSpace: 'nowrap' }}>đến {formatDate(r.NgayKetThuc)}</div>
        </>
      ),
    },
    {
      title: 'Xác nhận',
      dataIndex: 'SoXacNhan',
      render: (v, r) => (
        <>
          <div>{r.SoLich ? `${v}/${r.SoLich}` : '—'}</div>
          {r.ThoiHanXacNhan && (
            <Typography.Text type="secondary" style={{ whiteSpace: 'nowrap' }}>
              hạn {formatDate(r.ThoiHanXacNhan)}
            </Typography.Text>
          )}
        </>
      ),
    },
    {
      title: 'Trạng thái',
      dataIndex: 'TrangThai',
      render: (v) => <StatusTag map={TRANG_THAI_DOT} value={v} />,
      ...locCot<DotKham>(TRANG_THAI_DOT, 'TrangThai'),
    },
  ];
  if (vanThu) {
    columns.push({
      title: 'Thao tác',
      render: (_, r) => (
        <Flex vertical align="flex-start">
          {coTheGuiLich(r.TrangThai) && (
            <>
              <SuaDotKham dot={r} />
              <GuiLich idDk={r.ID_DK} tenDot={r.TenDot} />
              <XoaDot dot={r} />
            </>
          )}
          {r.TrangThai === 'DA_GUI' && (
            <ChuyenDot id={r.ID_DK} viec="bat-dau" nhan="Bắt đầu khám" hoi="Bắt đầu đợt khám?" />
          )}
          {r.TrangThai === 'DANG_KHAM' && (
            <ChuyenDot
              id={r.ID_DK}
              viec="dong"
              nhan="Đóng đợt"
              hoi="Đóng đợt? Không mở lại được."
            />
          )}
          {r.TrangThai === 'DA_DONG' && '—'}
        </Flex>
      ),
    });
  }

  return (
    <>
      <QueryTable<DotKham>
        title="Đợt khám"
        subtitle={
          vanThu
            ? 'Lập đợt, gửi lịch và theo dõi tiểu đoàn xác nhận'
            : 'Kế hoạch khám và tiểu đoàn đã xác nhận'
        }
        queryKey="dot-kham"
        path="/dot-kham"
        columns={columns}
        rowKey="ID_DK"
        toolbar={vanThu ? <CreateDotKham /> : undefined}
      />
      <ChiTietDot dot={dangXem} onClose={() => setDangXem(null)} />
    </>
  );
}
