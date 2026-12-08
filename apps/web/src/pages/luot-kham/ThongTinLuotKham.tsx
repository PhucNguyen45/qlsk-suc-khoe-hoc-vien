import { Descriptions, Flex, Typography } from 'antd';
import { formatDateTime } from '../../format';
import { LOAI_KHAM } from '../../labels';
import type { LuotKham } from '../../types/schema';
import { CreateBenhAn } from '../benh-an/CreateBenhAn';
import { CreateGiay } from '../chuyen-tuyen/CreateGiay';
import { DanhSachDon } from './DanhSachDon';
import { KeDon } from './KeDon';

/** Nội dung một lượt khám cùng các đơn thuốc; dùng trong ngăn chi tiết. */
export function ThongTinLuotKham({ luotKham }: { luotKham: LuotKham }) {
  return (
    <Flex vertical gap={16}>
      <Descriptions column={1} bordered size="small">
        <Descriptions.Item label="Thời điểm">{formatDateTime(luotKham.ThoiDiem)}</Descriptions.Item>
        <Descriptions.Item label="Loại khám">{LOAI_KHAM[luotKham.LoaiKham].text}</Descriptions.Item>
        <Descriptions.Item label="Bác sĩ">{luotKham.TenBacSi}</Descriptions.Item>
        <Descriptions.Item label="Triệu chứng">{luotKham.TrieuChung || '—'}</Descriptions.Item>
        <Descriptions.Item label="Nhóm bệnh">{luotKham.NhomBenh || '—'}</Descriptions.Item>
        <Descriptions.Item label="Chẩn đoán">{luotKham.ChanDoan || '—'}</Descriptions.Item>
      </Descriptions>
      <Flex justify="space-between" align="center">
        <Typography.Title level={5} style={{ margin: 0 }}>
          Đơn thuốc
        </Typography.Title>
        <KeDon hocVien={luotKham} nguon={{ idLk: luotKham.ID_LK }} />
      </Flex>
      <DanhSachDon nguon={{ idLk: luotKham.ID_LK }} />
      <Flex gap={8} wrap>
        <CreateBenhAn luotKham={luotKham} />
        <CreateGiay nguon={{ idHv: luotKham.ID_HV, idLk: luotKham.ID_LK, ten: luotKham.HoTen }} />
      </Flex>
    </Flex>
  );
}
