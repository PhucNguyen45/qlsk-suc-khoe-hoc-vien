import { useState } from 'react';
import { Button, Card, Drawer, Flex, Segmented, Typography } from 'antd';
import { StatusTag } from '../../components/StatusTag';
import { formatDateTime } from '../../format';
import { TRANG_THAI_BENH_AN, TRANG_THAI_GIAY } from '../../labels';
import type { LuotKham } from '../../types/schema';
import { ChiTietBenhAn } from '../benh-an/ChiTietBenhAn';
import { CreateBenhAn } from '../benh-an/CreateBenhAn';
import { CreateGiay } from '../chuyen-tuyen/CreateGiay';
import { DanhSachDon } from '../luot-kham/DanhSachDon';
import { KeDon } from '../luot-kham/KeDon';
import type { Huong, useXuTri } from './useXuTri';

const HUONG: { value: Huong; label: string }[] = [
  { value: 'cho', label: 'Cho về' },
  { value: 'nhap', label: 'Nhập viện' },
  { value: 'chuyen', label: 'Chuyển tuyến' },
];

/** Xử trí sau khám: cho về (kê đơn), nhập viện (bệnh án) hoặc chuyển tuyến (giấy chờ duyệt). */
export function XuTri({
  luotKham,
  xuTri,
}: {
  luotKham: LuotKham;
  xuTri: ReturnType<typeof useXuTri>;
}) {
  const [moBenhAn, setMoBenhAn] = useState(false);
  const { huong, benhAn, giay } = xuTri;
  const nguon = { idHv: luotKham.ID_HV, idLk: luotKham.ID_LK, ten: luotKham.HoTen };

  return (
    <Flex vertical gap={12}>
      <Segmented<Huong> block value={huong} onChange={xuTri.setHuong} options={HUONG} />
      {huong === 'cho' && (
        <Card
          size="small"
          title="Thuốc"
          extra={<KeDon hocVien={luotKham} nguon={{ idLk: luotKham.ID_LK }} />}
        >
          <DanhSachDon nguon={{ idLk: luotKham.ID_LK }} />
        </Card>
      )}
      {huong === 'nhap' && (
        <Card size="small" title="Điều trị nội trú">
          {benhAn ? (
            <Flex justify="space-between" align="center" wrap gap={8}>
              <Typography.Text>
                Bệnh án {benhAn.ID_BA}, vào viện {formatDateTime(benhAn.NgayVaoVien)}{' '}
                <StatusTag map={TRANG_THAI_BENH_AN} value={benhAn.TrangThai} />
              </Typography.Text>
              <Button type="primary" onClick={() => setMoBenhAn(true)}>
                Diễn biến, y lệnh, đơn thuốc
              </Button>
            </Flex>
          ) : (
            <CreateBenhAn luotKham={luotKham} />
          )}
          <Drawer
            title={benhAn && `Bệnh án ${benhAn.ID_BA} · ${luotKham.HoTen}`}
            open={moBenhAn}
            onClose={() => setMoBenhAn(false)}
            size={760}
            destroyOnHidden
          >
            {benhAn && <ChiTietBenhAn idBa={benhAn.ID_BA} />}
          </Drawer>
        </Card>
      )}
      {huong === 'chuyen' && (
        <Card size="small" title="Chuyển tuyến">
          {giay.length ? (
            giay.map((g) => (
              <Flex key={g.ID_GCT} justify="space-between" align="center" wrap gap={8}>
                <Typography.Text>
                  Giấy {g.SoGiay} đến {g.NoiChuyenDen}
                </Typography.Text>
                <StatusTag map={TRANG_THAI_GIAY} value={g.TrangThai} />
              </Flex>
            ))
          ) : (
            <CreateGiay nguon={nguon} />
          )}
        </Card>
      )}
    </Flex>
  );
}
