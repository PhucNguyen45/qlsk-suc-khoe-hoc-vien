import { useState } from 'react';
import { Alert, Button, Card, Drawer, Empty, Skeleton, Tag, Timeline, Typography } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { StatusTag } from '../../components/StatusTag';
import { TRANG_THAI_GIAY } from '../../labels';
import { ChiTietBenhAn } from '../benh-an/ChiTietBenhAn';
import { api } from '../../api/client';
import { formatDate, formatDateTime } from '../../format';
import type { TienSuBenh } from '../../types/schema';

/** Khai thác tiền sử khi khám: các lần khám, bệnh án cũ và phiếu định kỳ gần nhất. */
export function TienSu({
  idHv,
  boQuaIdLk,
  dayDu,
}: {
  idHv: number;
  boQuaIdLk?: number;
  /** Trang tra cứu: hiện hết, không thu trong khung cuộn như khi đang khám. */
  dayDu?: boolean;
}) {
  const q = useQuery({
    queryKey: ['tien-su', idHv],
    queryFn: () => api<TienSuBenh>(`/hoc-vien/${idHv}/tien-su`),
  });
  const luot = (q.data?.luotKham ?? []).filter((l) => l.ID_LK !== boQuaIdLk);
  const benhAn = q.data?.benhAn ?? [];
  const phieu = q.data?.phieu;
  const giay = q.data?.giayChuyen ?? [];
  // Trang tra cứu của chủ nhiệm: mở được bệnh án và xem các kỳ khám trước
  const [moBa, setMoBa] = useState<number | null>(null);
  const phieuTruoc = dayDu ? (q.data?.phieuCu ?? []).slice(1) : [];

  return (
    <Card size="small" title="Tiền sử bệnh">
      {q.isLoading ? (
        <Skeleton active />
      ) : q.isError ? (
        // Không tải được thì phải báo, đừng để bác sĩ tưởng chưa từng khám
        <Alert type="error" showIcon title={`Không tải được tiền sử: ${q.error.message}`} />
      ) : (
        <>
          {phieu && (
            <Typography.Paragraph>
              Khám định kỳ {formatDate(phieu.NgayKham)}: <b>loại {phieu.LoaiSucKhoe}</b>
              {phieu.KetLuan ? `, ${phieu.KetLuan}` : ''}
            </Typography.Paragraph>
          )}
          {phieuTruoc.map((p) => (
            <Typography.Paragraph key={p.ID_PK} type="secondary">
              Khám định kỳ {formatDate(p.NgayKham)}: loại {p.LoaiSucKhoe}
            </Typography.Paragraph>
          ))}
          {giay.map((g) => (
            <Typography.Paragraph key={g.SoGiay}>
              <Tag color="blue">Chuyển tuyến</Tag>
              {formatDate(g.NgayViet)}: {g.SoGiay} đến {g.NoiChuyenDen}{' '}
              <StatusTag map={TRANG_THAI_GIAY} value={g.TrangThai} />
            </Typography.Paragraph>
          ))}
          {benhAn.map((b) => (
            <Typography.Paragraph key={b.ID_BA}>
              <Tag color="purple">Nội trú</Tag>
              {formatDate(b.NgayVaoVien)}: {b.ChanDoanRaVien || b.ChanDoanVaoVien}
              {b.TrangThai === 'DANG_DIEU_TRI' && ' (đang điều trị)'}
              {dayDu && (
                <Button type="link" onClick={() => setMoBa(b.ID_BA)}>
                  Mở bệnh án
                </Button>
              )}
            </Typography.Paragraph>
          ))}
          {luot.length === 0 ? (
            <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Chưa có lần khám trước đây" />
          ) : (
            // Danh sách dài thì cuộn trong khung, không đẩy phần thao tác xuống quá xa
            <div style={{ maxHeight: dayDu ? undefined : 180, overflowY: 'auto', paddingTop: 6 }}>
              <Timeline
                items={luot.map((l) => ({
                  key: l.ID_LK,
                  content: (
                    <>
                      <Typography.Text strong>{l.ChanDoan || 'Chưa ghi chẩn đoán'}</Typography.Text>
                      <br />
                      <Typography.Text type="secondary">
                        {formatDateTime(l.ThoiDiem)}
                        {l.Thuoc ? ` · ${l.Thuoc}` : ''}
                      </Typography.Text>
                    </>
                  ),
                }))}
              />
            </div>
          )}
        </>
      )}
      <Drawer
        title={moBa && `Bệnh án ${moBa}`}
        open={moBa !== null}
        onClose={() => setMoBa(null)}
        size={760}
        destroyOnHidden
      >
        {moBa !== null && <ChiTietBenhAn idBa={moBa} />}
      </Drawer>
    </Card>
  );
}
