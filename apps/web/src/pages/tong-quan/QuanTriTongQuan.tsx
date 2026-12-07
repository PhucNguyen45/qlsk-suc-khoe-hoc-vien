import { Card, Col, Empty, Row, Timeline, Typography } from 'antd';
import { LockOutlined, UserOutlined, WarningOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { StatCard } from '../../components/StatCard';
import { formatDateTime } from '../../format';
import { useList } from '../../hooks/useList';
import { HANH_DONG } from '../../labels';
import type { NguoiDung, NhatKy } from '../../types/schema';

export function QuanTriTongQuan() {
  const navigate = useNavigate();
  const taiKhoan = useList<NguoiDung>('tai-khoan', '/tai-khoan');
  const nhatKy = useList<NhatKy>('nhat-ky', '/nhat-ky?size=8');
  const khoa = taiKhoan.data?.filter((u) => u.TrangThai === 'KHOA').length;
  const nhapSai = taiKhoan.data?.filter((u) => u.SoLanDangNhapSai > 0).length;
  const denTaiKhoan = () => navigate('/tai-khoan');

  return (
    <Row gutter={[16, 16]}>
      <Col xs={24} md={8}>
        <StatCard
          label="Tài khoản"
          value={taiKhoan.data?.length}
          icon={<UserOutlined />}
          onClick={denTaiKhoan}
        />
      </Col>
      <Col xs={24} md={8}>
        <StatCard label="Đang bị khóa" value={khoa} icon={<LockOutlined />} onClick={denTaiKhoan} />
      </Col>
      <Col xs={24} md={8}>
        <StatCard
          label="Có lần nhập sai mật khẩu"
          value={nhapSai}
          attention={!!nhapSai}
          icon={<WarningOutlined />}
          onClick={denTaiKhoan}
        />
      </Col>
      <Col span={24}>
        <Card title="Hoạt động gần đây">
          {nhatKy.data?.length === 0 ? (
            <Empty description="Chưa có thao tác nào được ghi" />
          ) : (
            <Timeline
              items={nhatKy.data?.map((n) => ({
                key: n.ID_NK,
                content: (
                  <>
                    <Typography.Text strong>
                      {HANH_DONG[n.HanhDong]?.text ?? n.HanhDong}
                    </Typography.Text>{' '}
                    · {n.TenDangNhap}
                    <br />
                    <Typography.Text type="secondary">
                      {formatDateTime(n.ThoiDiem)}
                      {n.LyDo ? ` · Lý do: ${n.LyDo}` : ''}
                    </Typography.Text>
                  </>
                ),
              }))}
            />
          )}
        </Card>
      </Col>
    </Row>
  );
}
