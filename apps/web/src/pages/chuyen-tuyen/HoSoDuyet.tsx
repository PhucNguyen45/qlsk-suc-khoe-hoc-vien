import { useState } from 'react';
import { Button, Descriptions, Drawer, Flex } from 'antd';
import { StatusTag } from '../../components/StatusTag';
import { formatDate } from '../../format';
import { TRANG_THAI_GIAY } from '../../labels';
import type { GiayChuyen } from '../../types/schema';
import { TienSu } from '../kham-benh/TienSu';
import { ThaoTacGiay } from './ThaoTacGiay';

/** Chủ nhiệm đọc lý do chuyển và tiền sử của học viên trước khi quyết định. */
export function HoSoDuyet({ giay }: { giay: GiayChuyen }) {
  const [mo, setMo] = useState(false);
  return (
    <>
      <Button type="link" onClick={() => setMo(true)}>
        Xem hồ sơ
      </Button>
      <Drawer
        title={`Giấy ${giay.SoGiay} · ${giay.HoTen}`}
        open={mo}
        onClose={() => setMo(false)}
        size={640}
        destroyOnHidden
        footer={
          <Flex justify="flex-end">
            <ThaoTacGiay vaiTro="CHU_NHIEM" giay={giay} />
          </Flex>
        }
      >
        <Flex vertical gap={16}>
          <Descriptions column={1} bordered size="small">
            <Descriptions.Item label="Trạng thái">
              <StatusTag map={TRANG_THAI_GIAY} value={giay.TrangThai} />
            </Descriptions.Item>
            <Descriptions.Item label="Nơi chuyển đến">{giay.NoiChuyenDen}</Descriptions.Item>
            <Descriptions.Item label="Lý do chuyển">{giay.LyDoChuyen}</Descriptions.Item>
            <Descriptions.Item label="Tình trạng hiện tại">
              {giay.TinhTrangHienTai || '—'}
            </Descriptions.Item>
            <Descriptions.Item label="Phương tiện">{giay.PhuongTien || '—'}</Descriptions.Item>
            <Descriptions.Item label="Bác sĩ đề nghị">{giay.TenBacSiDeNghi}</Descriptions.Item>
            <Descriptions.Item label="Ngày viết">{formatDate(giay.NgayViet)}</Descriptions.Item>
            {giay.KetQuaChanDoan && (
              <Descriptions.Item label="Kết quả tuyến trên">
                {giay.KetQuaChanDoan}
              </Descriptions.Item>
            )}
          </Descriptions>
          <TienSu idHv={giay.ID_HV} />
        </Flex>
      </Drawer>
    </>
  );
}
