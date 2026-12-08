import { coSapXep } from '../components/sapXep';
import { Alert, Card, Flex, Progress, Skeleton, Table, Tag } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../auth/useAuth';
import { XemTienSu } from '../components/XemTienSu';
import { PageHeader } from '../components/PageHeader';
import { StatusTag } from '../components/StatusTag';
import { formatDateTime } from '../format';
import { MUC_DO } from '../labels';
import type { CanhBao } from '../types/schema';

const bang = {
  size: 'small' as const,
  scroll: { x: 560 },
  pagination: { pageSize: 8, hideOnSinglePage: true },
};

export function CanhBaoPage() {
  const { user } = useAuth();
  const bacSi = user?.vaiTro === 'BAC_SI';
  const q = useQuery({ queryKey: ['canh-bao'], queryFn: () => api<CanhBao>('/canh-bao') });
  if (q.isLoading) return <Skeleton active />;
  if (!q.data) return <Alert type="error" showIcon title={q.error?.message} />;
  const { quaHan, chiSo, cumBenh, tienDo } = q.data;

  return (
    <Flex vertical gap={16}>
      <PageHeader
        title="Cảnh báo"
        subtitle="Gợi ý để xem xét, quyết định thuộc người có thẩm quyền"
      />
      {cumBenh.map((c) => (
        <Alert
          key={`${c.TenTieuDoan}-${c.NhomBenh}`}
          type="error"
          showIcon
          title={`${c.TenTieuDoan}: ${c.SoCa} học viên mắc "${c.NhomBenh}" trong 3 ngày`}
        />
      ))}
      {!bacSi && (
        <Card title={`Tiến độ đợt khám: kế hoạch và thực tế`}>
          <Table
            {...bang}
            rowKey={(r) => `${r.ID_DK}-${r.ID_TD}`}
            dataSource={tienDo}
            locale={{ emptyText: 'Không có đợt khám đang chạy' }}
            columns={coSapXep<CanhBao['tienDo'][number]>([
              { title: 'Đợt', dataIndex: 'TenDot' },
              { title: 'Tiểu đoàn', dataIndex: 'TenTieuDoan' },
              {
                title: 'Đã duyệt',
                dataIndex: 'DaKham',
                render: (_, r) => `${r.DaKham}/${r.DuKien}`,
              },
              { title: 'Kế hoạch', dataIndex: 'KeHoach', render: (v) => `${v}%` },
              {
                title: 'Thực tế',
                dataIndex: 'ThucTe',
                width: 180,
                render: (v, r) => (
                  <Progress
                    percent={v}
                    size="small"
                    format={(p) => `${p}%`}
                    status={r.Cham ? 'exception' : 'normal'}
                  />
                ),
              },
              { title: '', render: (_, r) => r.Cham && <Tag color="red">Chậm</Tag> },
            ])}
          />
        </Card>
      )}
      <Card title={`Yêu cầu khám quá hạn tiếp nhận (${quaHan.length})`}>
        <Table
          {...bang}
          rowKey="ID_YC"
          dataSource={quaHan}
          locale={{ emptyText: 'Không có yêu cầu quá hạn' }}
          columns={coSapXep<CanhBao['quaHan'][number]>([
            { title: 'Học viên', dataIndex: 'HoTen' },
            { title: 'Tiểu đoàn', dataIndex: 'TenTieuDoan' },
            {
              title: 'Mức độ',
              dataIndex: 'MucDo',
              render: (v) => <StatusTag map={MUC_DO} value={v} />,
            },
            { title: 'Gửi lúc', dataIndex: 'NgayTao', render: formatDateTime },
            { title: 'Đã chờ', dataIndex: 'SoGio', render: (v) => `${v} giờ` },
            ...(bacSi
              ? [
                  {
                    title: 'Thao tác',
                    render: (_: unknown, r: CanhBao['quaHan'][number]) => (
                      <Link to={`/kham-benh?yc=${r.ID_YC}`}>Mở ca khám</Link>
                    ),
                  },
                ]
              : []),
          ])}
        />
      </Card>
      <Card title={`Chỉ số cần theo dõi (${chiSo.length})`}>
        <Table
          {...bang}
          rowKey="ID_HV"
          dataSource={chiSo}
          locale={{ emptyText: 'Không có chỉ số bất thường' }}
          columns={coSapXep<CanhBao['chiSo'][number]>([
            {
              title: 'Học viên',
              dataIndex: 'HoTen',
              render: (_, r) => <Link to={`/phieu-kham/${r.ID_PK}`}>{r.HoTen}</Link>,
            },
            { title: 'Tiểu đoàn', dataIndex: 'TenTieuDoan' },
            {
              title: 'BMI',
              dataIndex: 'BMI',
              render: (v) =>
                v === null ? (
                  '—'
                ) : (
                  <Tag color={v < 18.5 || v >= 25 ? 'orange' : undefined}>{v}</Tag>
                ),
            },
            { title: 'Huyết áp', dataIndex: 'HuyetAp' },
            // Bác sĩ chỉ xem tiền sử người đang khám, nên chỉ chủ nhiệm có nút này
            ...(bacSi
              ? []
              : [
                  {
                    title: 'Bối cảnh',
                    render: (_: unknown, r: CanhBao['chiSo'][number]) => (
                      <XemTienSu idHv={r.ID_HV} hoTen={r.HoTen} />
                    ),
                  },
                ]),
          ])}
        />
      </Card>
    </Flex>
  );
}
