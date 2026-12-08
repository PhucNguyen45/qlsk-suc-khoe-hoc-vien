import { Alert, Card, Empty, Skeleton, Tag, Timeline, Typography } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../api/client';
import { formatDateTime } from '../../format';
import type { VTdKetQuaTomTat } from '../../types/schema';

/** Quân y tiểu đoàn: các kết quả Bệnh xá đã gửi về, không có chẩn đoán chi tiết hay đơn thuốc. */
export function KetQuaDonVi({ idHv }: { idHv: number }) {
  const q = useQuery({
    queryKey: ['ket-qua-don-vi', idHv],
    queryFn: () => api<VTdKetQuaTomTat[]>(`/hoc-vien/${idHv}/ket-qua-tom-tat`),
  });
  return (
    <Card size="small" title="Lịch sử khám (kết quả gửi về đơn vị)">
      {q.isLoading ? (
        <Skeleton active />
      ) : q.isError ? (
        <Alert type="error" showIcon title={q.error.message} />
      ) : !q.data?.length ? (
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Chưa có lần khám nào" />
      ) : (
        <Timeline
          style={{ paddingTop: 6 }}
          items={q.data.map((k) => ({
            key: k.ID_YC,
            content: (
              <>
                <Typography.Text strong>{k.KetLuanChung}</Typography.Text>{' '}
                {k.CanTheoDoi && <Tag color="gold">Cần theo dõi</Tag>}
                {k.CanChuyenTuyen && <Tag color="purple">Chuyển tuyến</Tag>}
                <br />
                <Typography.Text type="secondary">
                  {formatDateTime(k.NgayTra)}
                  {k.LoiDan ? ` · ${k.LoiDan}` : ''}
                </Typography.Text>
              </>
            ),
          }))}
        />
      )}
    </Card>
  );
}
