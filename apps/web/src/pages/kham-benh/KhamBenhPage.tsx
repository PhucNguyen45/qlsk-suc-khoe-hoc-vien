import { useState } from 'react';
import { Card, Col, Empty, Flex, Row, Segmented, Skeleton, Tag, Typography } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../api/client';
import { PageHeader } from '../../components/PageHeader';
import { formatDateTime } from '../../format';
import type { TrangThaiYeuCau, VTdYeuCau } from '../../types/schema';
import { CreateLuotKham } from '../luot-kham/CreateLuotKham';
import { CaKham } from './CaKham';

// Cách gọi theo việc bác sĩ phải làm tiếp
const VIEC: Partial<Record<TrangThaiYeuCau, { text: string; color: string }>> = {
  DA_GUI: { text: 'Chờ tiếp nhận', color: 'blue' },
  DA_TIEP_NHAN: { text: 'Chờ khám', color: 'cyan' },
  DANG_KHAM: { text: 'Đang khám', color: 'gold' },
  DA_CO_KET_QUA: { text: 'Đã trả kết quả', color: 'green' },
};

/** Một màn hình cho cả ca khám: bên trái chọn người, bên phải làm lần lượt từng bước. */
export function KhamBenhPage() {
  const [tab, setTab] = useState<'cho' | 'xong'>('cho');
  const [chon, setChon] = useState<number | null>(null);
  const q = useQuery({
    queryKey: ['yeu-cau', '/yeu-cau?size=100'],
    queryFn: () => api<VTdYeuCau[]>('/yeu-cau?size=100'),
  });

  // Máy chủ đã xếp yêu cầu khẩn lên đầu, rồi đến yêu cầu chờ lâu nhất
  const cho = q.data?.filter((y) => ['DA_GUI', 'DA_TIEP_NHAN', 'DANG_KHAM'].includes(y.TrangThai));
  const xong = q.data?.filter((y) => y.TrangThai === 'DA_CO_KET_QUA').reverse();
  const ds = (tab === 'cho' ? cho : xong) ?? [];
  // Ca vừa khám xong vẫn mở để xem lại, dù đã rời danh sách chờ
  const idYc = chon ?? ds[0]?.ID_YC ?? null;

  return (
    <>
      <PageHeader
        title="Khám bệnh"
        subtitle="Chọn học viên bên trái, làm lần lượt các bước bên phải"
        extra={<CreateLuotKham nhan="Khám không qua yêu cầu" />}
      />
      <Row gutter={[16, 16]} align="top">
        <Col xs={24} lg={8} xl={7}>
          <Card styles={{ body: { padding: 12 } }}>
            <Segmented<'cho' | 'xong'>
              block
              value={tab}
              onChange={(v) => {
                setTab(v);
                setChon(null);
              }}
              options={[
                { value: 'cho', label: `Cần khám (${cho?.length ?? 0})` },
                { value: 'xong', label: 'Đã xong' },
              ]}
              style={{ marginBottom: 12 }}
            />
            {q.isLoading && <Skeleton active />}
            {!q.isLoading && ds.length === 0 && (
              <Empty description={tab === 'cho' ? 'Không còn ai chờ khám' : 'Chưa có ca nào'} />
            )}
            <Flex vertical gap={8} className="ds-ca-kham">
              {ds.map((y) => (
                <button
                  key={y.ID_YC}
                  type="button"
                  className={y.ID_YC === idYc ? 'ca-kham dang-chon' : 'ca-kham'}
                  onClick={() => setChon(y.ID_YC)}
                >
                  <Flex justify="space-between" align="center" gap={8}>
                    <Typography.Text strong>{y.HoTen}</Typography.Text>
                    {y.MucDo === 'KHAN' && <Tag color="red">Khẩn</Tag>}
                  </Flex>
                  <Flex justify="space-between" align="center" gap={8}>
                    <Typography.Text type="secondary">{formatDateTime(y.NgayTao)}</Typography.Text>
                    <Tag color={VIEC[y.TrangThai]?.color}>{VIEC[y.TrangThai]?.text}</Tag>
                  </Flex>
                </button>
              ))}
            </Flex>
          </Card>
        </Col>
        <Col xs={24} lg={16} xl={17}>
          {idYc === null ? (
            <Card>
              <Empty description="Chưa chọn học viên" />
            </Card>
          ) : (
            // key: đổi người thì form bắt đầu lại từ đầu
            <CaKham key={idYc} idYc={idYc} onTiepNhan={() => setChon(idYc)} />
          )}
        </Col>
      </Row>
    </>
  );
}
