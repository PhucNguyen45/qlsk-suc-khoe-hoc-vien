import { coSapXep } from '../../components/sapXep';
import { Card, Descriptions, Empty, Flex, Table, Tag } from 'antd';
import { formatDate, formatDateTime } from '../../format';
import type { PhieuKhamChiTiet } from '../../types/schema';
import { Bmi } from './Bmi';

/** Kết quả khám ở chế độ chỉ xem (chờ duyệt, đã duyệt, hoặc người xem là chủ nhiệm). */
export function XemKetQuaPhieu({ phieu }: { phieu: PhieuKhamChiTiet }) {
  const chiTieu = phieu.chiTieu.filter((c) => c.GiaTri);
  const chuyenKhoa = phieu.chuyenKhoa.filter((c) => c.DiemSo !== null);
  return (
    <Flex vertical gap={16}>
      <Card title="Kết luận">
        <Descriptions column={{ xs: 1, md: 2 }} size="small">
          <Descriptions.Item label="Loại sức khỏe">
            {phieu.LoaiSucKhoe ? (
              <Tag color="blue">Loại {phieu.LoaiSucKhoe}</Tag>
            ) : (
              'Chưa phân loại'
            )}
          </Descriptions.Item>
          <Descriptions.Item label="Bác sĩ kết luận">{phieu.TenBacSi ?? '—'}</Descriptions.Item>
          <Descriptions.Item label="Kết luận" span={2}>
            {phieu.KetLuan || '—'}
          </Descriptions.Item>
          <Descriptions.Item label="Người duyệt">{phieu.TenNguoiDuyet ?? '—'}</Descriptions.Item>
          <Descriptions.Item label="Ngày duyệt">
            {formatDateTime(phieu.NgayDuyet) || '—'}
          </Descriptions.Item>
        </Descriptions>
      </Card>

      <Card title="Thể lực">
        <Descriptions column={{ xs: 1, md: 4 }} size="small">
          <Descriptions.Item label="Ngày khám">{formatDate(phieu.NgayKham)}</Descriptions.Item>
          <Descriptions.Item label="Chiều cao">
            {phieu.ChieuCao ? `${phieu.ChieuCao} cm` : '—'}
          </Descriptions.Item>
          <Descriptions.Item label="Cân nặng">
            {phieu.CanNang ? `${phieu.CanNang} kg` : '—'}
          </Descriptions.Item>
          <Descriptions.Item label="BMI">
            <Bmi chieuCao={phieu.ChieuCao} canNang={phieu.CanNang} />
          </Descriptions.Item>
        </Descriptions>
      </Card>

      <Card title="Chuyên khoa">
        {chuyenKhoa.length === 0 ? (
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Chưa ghi điểm chuyên khoa" />
        ) : (
          <Table
            rowKey="MaCK"
            size="small"
            pagination={false}
            dataSource={chuyenKhoa}
            columns={coSapXep<PhieuKhamChiTiet['chuyenKhoa'][number]>([
              { title: 'Chuyên khoa', dataIndex: 'TenCK' },
              { title: 'Điểm', dataIndex: 'DiemSo' },
              { title: 'Nhận xét', dataIndex: 'LyDo' },
            ])}
          />
        )}
      </Card>

      <Card title="Chỉ tiêu và cận lâm sàng">
        {chiTieu.length === 0 ? (
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Chưa ghi chỉ tiêu" />
        ) : (
          <Descriptions column={{ xs: 1, md: 2 }} bordered size="small">
            {chiTieu.map((c) => (
              <Descriptions.Item key={c.MaCT} label={c.TenCT}>
                {c.GiaTri} {c.DonViTinh}
              </Descriptions.Item>
            ))}
          </Descriptions>
        )}
      </Card>
    </Flex>
  );
}
