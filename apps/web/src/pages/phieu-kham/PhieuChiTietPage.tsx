import { Alert, Button, Card, Result, Skeleton, Steps } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../../api/client';
import { useAuth } from '../../auth/useAuth';
import { PageHeader } from '../../components/PageHeader';
import { StatusTag } from '../../components/StatusTag';
import { TRANG_THAI_PHIEU } from '../../labels';
import type { PhieuKhamChiTiet, TrangThaiPhieu } from '../../types/schema';
import { DuyetPhieu } from './DuyetPhieu';
import { InPhieu } from './InPhieu';
import { TraLaiPhieu } from './TraLaiPhieu';
import { NhapKetQua } from './NhapKetQua';
import { SuaPhieuDaDuyet } from './SuaPhieuDaDuyet';
import { XemKetQuaPhieu } from './XemKetQuaPhieu';

const BUOC: Record<TrangThaiPhieu, number> = {
  DANG_KHAM: 0,
  TRA_LAI: 0,
  CHO_DUYET: 1,
  DA_DUYET: 3,
};

export function PhieuChiTietPage() {
  const idPk = Number(useParams().id);
  const navigate = useNavigate();
  const { user } = useAuth();
  const q = useQuery({
    queryKey: ['phieu-kham', idPk],
    queryFn: () => api<PhieuKhamChiTiet>(`/phieu-kham/${idPk}`),
  });

  if (q.isLoading) return <Skeleton active />;
  if (!q.data) {
    return <Result status="error" title={q.error?.message ?? 'Không tải được phiếu khám'} />;
  }

  const phieu = q.data;
  const tt = phieu.TrangThai;
  const dangNhap = user?.vaiTro === 'BAC_SI' && (tt === 'DANG_KHAM' || tt === 'TRA_LAI');

  return (
    <>
      <Button
        type="link"
        icon={<ArrowLeftOutlined />}
        style={{ padding: 0 }}
        onClick={() => navigate('/phieu-kham')}
      >
        Danh sách phiếu
      </Button>
      <PageHeader
        title={`${phieu.HoTen} · Phiếu ${phieu.ID_PK}`}
        subtitle={phieu.TenDot}
        extra={
          <>
            <StatusTag map={TRANG_THAI_PHIEU} value={tt} />
            {user?.vaiTro === 'CHU_NHIEM' && tt === 'CHO_DUYET' && (
              <>
                <TraLaiPhieu phieu={phieu} />
                <DuyetPhieu phieu={phieu} buttonType="primary" />
              </>
            )}
            {tt === 'DA_DUYET' && user?.vaiTro === 'CHU_NHIEM' && <SuaPhieuDaDuyet phieu={phieu} />}
            {tt === 'DA_DUYET' && user?.vaiTro !== 'BAC_SI' && <InPhieu phieu={phieu} />}
          </>
        }
      />
      {/* Tiến trình duyệt không liên quan tới việc in của văn thư */}
      {user?.vaiTro !== 'VAN_THU' && (
        <Card style={{ marginBottom: 16 }}>
          <Steps
            size="small"
            current={BUOC[tt]}
            items={[
              { title: 'Bác sĩ khám' },
              { title: 'Chủ nhiệm duyệt' },
              { title: 'Hoàn tất, khóa phiếu' },
            ]}
          />
        </Card>
      )}
      {tt === 'TRA_LAI' && phieu.LyDoTraLai && (
        <Alert
          type="warning"
          showIcon
          title={`Chủ nhiệm trả lại: ${phieu.LyDoTraLai}`}
          style={{ marginBottom: 16 }}
        />
      )}
      {phieu.DiUng && phieu.DiUng !== 'Không' && (
        <Alert
          type="error"
          showIcon
          title={`Dị ứng: ${phieu.DiUng}`}
          style={{ marginBottom: 16 }}
        />
      )}
      {dangNhap ? <NhapKetQua key={phieu.ID_PK} phieu={phieu} /> : <XemKetQuaPhieu phieu={phieu} />}
    </>
  );
}
