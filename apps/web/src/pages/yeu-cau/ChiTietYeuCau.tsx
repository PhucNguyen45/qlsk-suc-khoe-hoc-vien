import { Alert, Descriptions, Drawer, Skeleton, Space, Timeline, Typography } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../api/client';
import { StatusTag } from '../../components/StatusTag';
import { formatDate, formatDateTime } from '../../format';
import { useList } from '../../hooks/useList';
import { MUC_DO, TRANG_THAI_YEU_CAU } from '../../labels';
import type { LuotKham, VTdKetQuaTomTat, YeuCauChiTiet } from '../../types/schema';
import { CreateLuotKham } from '../luot-kham/CreateLuotKham';
import { ThongTinLuotKham } from '../luot-kham/ThongTinLuotKham';
import { ThaoTacYeuCau } from './ThaoTacYeuCau';

const MAU_MOC: Record<string, string> = {
  DA_CO_KET_QUA: 'green',
  TRA_LAI: 'orange',
  DA_HUY: 'gray',
};

export function KetQua({ idYc }: { idYc: number }) {
  const q = useQuery({
    queryKey: ['yeu-cau', idYc, 'ket-qua'],
    queryFn: () => api<VTdKetQuaTomTat>(`/yeu-cau/${idYc}/ket-qua`),
    retry: false,
  });
  if (q.isLoading) return <Skeleton active />;
  if (!q.data) return <Alert type="info" title="Chưa có kết quả tóm tắt" showIcon />;
  return (
    <Descriptions column={1} bordered size="small" title="Kết quả tóm tắt">
      <Descriptions.Item label="Kết luận">{q.data.KetLuanChung}</Descriptions.Item>
      <Descriptions.Item label="Lời dặn">{q.data.LoiDan ?? 'Không'}</Descriptions.Item>
      <Descriptions.Item label="Cần theo dõi">
        {q.data.CanTheoDoi ? 'Có' : 'Không'}
      </Descriptions.Item>
      <Descriptions.Item label="Cần chuyển tuyến">
        {q.data.CanChuyenTuyen ? 'Có' : 'Không'}
      </Descriptions.Item>
      <Descriptions.Item label="Ngày trả">{formatDateTime(q.data.NgayTra)}</Descriptions.Item>
    </Descriptions>
  );
}

/** Bác sĩ ghi lượt khám và kê đơn ngay trong ngăn chi tiết của yêu cầu. */
function LuotKhamCuaYeuCau({ yc }: { yc: YeuCauChiTiet }) {
  const q = useList<LuotKham>('luot-kham', `/luot-kham?idYc=${yc.ID_YC}`);
  if (q.isLoading) return <Skeleton active />;
  const luotKham = q.data?.[0];
  if (luotKham) {
    return (
      <div>
        <Typography.Title level={5}>Lượt khám</Typography.Title>
        <ThongTinLuotKham luotKham={luotKham} />
      </div>
    );
  }
  if (yc.TrangThai !== 'DANG_KHAM') return null;
  return (
    <Alert
      type="info"
      showIcon
      title="Chưa ghi lượt khám cho yêu cầu này"
      action={<CreateLuotKham yeuCau={yc} />}
    />
  );
}

function NoiDung({ yc, quanYTd }: { yc: YeuCauChiTiet; quanYTd: boolean }) {
  const lyDo =
    yc.TrangThai === 'TRA_LAI' ? yc.LyDoTraLai : yc.TrangThai === 'DA_HUY' ? yc.LyDoHuy : null;
  return (
    <Space orientation="vertical" size="large" style={{ width: '100%' }}>
      <Space wrap>
        <StatusTag map={TRANG_THAI_YEU_CAU} value={yc.TrangThai} />
        <StatusTag map={MUC_DO} value={yc.MucDo} />
        <ThaoTacYeuCau yeuCau={yc} quanYTd={quanYTd} />
      </Space>
      {lyDo && <Alert type="warning" title={`Lý do: ${lyDo}`} showIcon />}

      {/* Triệu chứng và sinh hiệu chỉ trả cho bác sĩ */}
      {yc.TrieuChung && (
        <Descriptions column={2} bordered size="small" title="Thông tin khi lập yêu cầu">
          <Descriptions.Item label="Triệu chứng" span={2}>
            {yc.TrieuChung}
          </Descriptions.Item>
          <Descriptions.Item label="Từ ngày">
            {formatDate(yc.NgayBatDauTrieuChung) || '—'}
          </Descriptions.Item>
          <Descriptions.Item label="Nhiệt độ">
            {yc.NhietDo ? `${yc.NhietDo} °C` : '—'}
          </Descriptions.Item>
          <Descriptions.Item label="Mạch">{yc.Mach ?? '—'}</Descriptions.Item>
          <Descriptions.Item label="Huyết áp">{yc.HuyetAp || '—'}</Descriptions.Item>
          <Descriptions.Item label="Tiền sử bổ sung" span={2}>
            {yc.TienSuBoSung || '—'}
          </Descriptions.Item>
        </Descriptions>
      )}

      {yc.TrangThai === 'DA_CO_KET_QUA' && <KetQua idYc={yc.ID_YC} />}

      {!quanYTd && (yc.TrangThai === 'DANG_KHAM' || yc.TrangThai === 'DA_CO_KET_QUA') && (
        <LuotKhamCuaYeuCau yc={yc} />
      )}

      <div>
        <Typography.Title level={5}>Diễn biến</Typography.Title>
        <Timeline
          items={yc.lichSu.map((m, i) => ({
            key: i,
            color: MAU_MOC[m.TrangThaiMoi] ?? 'blue',
            content: (
              <>
                <Typography.Text strong>
                  {TRANG_THAI_YEU_CAU[m.TrangThaiMoi]?.text ?? m.TrangThaiMoi}
                </Typography.Text>
                <br />
                <Typography.Text type="secondary">{formatDateTime(m.ThoiDiem)}</Typography.Text>
              </>
            ),
          }))}
        />
      </div>
    </Space>
  );
}

/** Ngăn bên phải: toàn bộ thông tin và lịch sử của một yêu cầu khám. */
export function ChiTietYeuCau(props: {
  idYc: number | null;
  quanYTd: boolean;
  onClose: () => void;
}) {
  const q = useQuery({
    queryKey: ['yeu-cau', props.idYc, 'chi-tiet'],
    queryFn: () => api<YeuCauChiTiet>(`/yeu-cau/${props.idYc}`),
    enabled: props.idYc !== null,
  });
  return (
    <Drawer
      title={q.data ? `Yêu cầu ${q.data.ID_YC} · ${q.data.HoTen}` : 'Yêu cầu khám'}
      open={props.idYc !== null}
      onClose={props.onClose}
      size={560}
      destroyOnHidden
    >
      {q.isLoading && <Skeleton active />}
      {q.isError && <Alert type="error" title={q.error.message} showIcon />}
      {q.data && <NoiDung yc={q.data} quanYTd={props.quanYTd} />}
    </Drawer>
  );
}
