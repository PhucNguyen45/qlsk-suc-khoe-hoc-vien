import { Drawer, Flex, Form, Skeleton, Table } from 'antd';
import dayjs from 'dayjs';
import { useApiAction } from '../../api/mutate';
import { useAuth } from '../../auth/useAuth';
import { DateInput } from '../../components/DateInput';
import { FormModal } from '../../components/FormModal';
import { PrintSheet } from '../../components/PrintSheet';
import { coSapXep } from '../../components/sapXep';
import { StatusTag } from '../../components/StatusTag';
import { formatDate, formatDateTime } from '../../format';
import { useList } from '../../hooks/useList';
import { XAC_NHAN_LICH } from '../../labels';
import type { DotKham, LichCuaDot } from '../../types/schema';

function DoiGio({ lich }: { lich: LichCuaDot }) {
  const mut = useApiAction<{ ngayGioKham: string }>({
    method: 'PUT',
    path: () => `/dot-kham/lich/${lich.ID_LICH}`,
    // Giờ nhập theo máy người dùng, gửi lên dạng UTC
    body: (v) => ({ ngayGioKham: new Date(v.ngayGioKham).toISOString() }),
    invalidate: ['lich-dot', 'dot-kham', 'lich'],
    successText: 'Đã đổi giờ, tiểu đoàn cần xác nhận lại',
  });
  return (
    <FormModal<{ ngayGioKham: string }>
      title={`Đổi giờ khám: ${lich.TenTieuDoan}`}
      buttonLabel="Đổi giờ"
      buttonType="link"
      initialValues={{ ngayGioKham: dayjs(lich.NgayGioKham).format('YYYY-MM-DDTHH:mm') }}
      onSubmit={(v) => mut.mutateAsync(v)}
    >
      <Form.Item name="ngayGioKham" label="Thời gian khám" rules={[{ required: true }]}>
        <DateInput showTime />
      </Form.Item>
    </FormModal>
  );
}

function DanhSachThongBao({ idLich, gio }: { idLich: number; gio: string }) {
  const ds = useList<{ HoTen: string; CapBac: string | null; TenDonVi: string }>(
    'lich-dot',
    `/dot-kham/lich/${idLich}/danh-sach`,
  );
  if (!ds.data) return <Skeleton active />;
  return (
    <table>
      <thead>
        <tr>
          <th>STT</th>
          <th>Họ và tên</th>
          <th>Cấp bậc</th>
          <th>Đơn vị</th>
          <th>Ngày giờ khám</th>
          <th>Xác nhận</th>
        </tr>
      </thead>
      <tbody>
        {ds.data.map((h, i) => (
          <tr key={i}>
            <td>{i + 1}</td>
            <td>{h.HoTen}</td>
            <td>{h.CapBac}</td>
            <td>{h.TenDonVi}</td>
            <td>{formatDateTime(gio)}</td>
            <td />
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Thông báo lịch khám gửi một tiểu đoàn, theo mẫu MB01. */
function InThongBao({ dot, lich }: { dot: DotKham; lich: LichCuaDot }) {
  return (
    <PrintSheet buttonLabel="In thông báo" buttonType="link">
      <div style={{ textAlign: 'right' }}>
        <b>CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</b>
        <br />
        Độc lập - Tự do - Hạnh phúc
      </div>
      <div>HỌC VIỆN KỸ THUẬT QUÂN SỰ - BỆNH XÁ</div>
      <div>Số: ........../TB-BX, ngày ..... tháng ..... năm .....</div>
      <h2>THÔNG BÁO</h2>
      <div style={{ textAlign: 'center' }}>Lịch khám: {dot.TenDot}</div>
      <div>Kính gửi: {lich.TenTieuDoan}</div>
      <div>
        Thời gian đợt khám: từ ngày {formatDate(dot.NgayBatDau)} đến ngày{' '}
        {formatDate(dot.NgayKetThuc)}
      </div>
      <div>Ngày giờ khám của đơn vị: {formatDateTime(lich.NgayGioKham)}</div>
      <div>Địa điểm: ..............................</div>
      <div>Nội dung khám: theo danh mục chỉ tiêu của đợt khám</div>
      <div>Hạn xác nhận lịch khám: {formatDate(dot.ThoiHanXacNhan)}</div>
      <b>DANH SÁCH HỌC VIÊN</b>
      <DanhSachThongBao idLich={lich.ID_LICH} gio={lich.NgayGioKham} />
      <div>Đề nghị tiểu đoàn thông báo đến học viên, bố trí đúng thời gian.</div>
      <div className="ky">
        <div>Nơi nhận: như trên; lưu văn thư.</div>
        <div>
          <b>NGƯỜI KÝ</b>
          <br />
          <br />
          <br />
        </div>
      </div>
    </PrintSheet>
  );
}

/** Lịch từng tiểu đoàn của một đợt: theo dõi xác nhận, đổi giờ, in thông báo. */
export function ChiTietDot({ dot, onClose }: { dot: DotKham | null; onClose: () => void }) {
  return (
    <Drawer title={dot?.TenDot} open={dot !== null} onClose={onClose} size={760} destroyOnHidden>
      {dot && <BangLich dot={dot} />}
    </Drawer>
  );
}

function BangLich({ dot }: { dot: DotKham }) {
  const { user } = useAuth();
  const vanThu = user?.vaiTro === 'VAN_THU';
  const lich = useList<LichCuaDot>('lich-dot', `/dot-kham/${dot.ID_DK}/lich`);
  return (
    <Table<LichCuaDot>
      rowKey="ID_LICH"
      size="small"
      pagination={false}
      loading={lich.isLoading}
      dataSource={lich.data}
      locale={{ emptyText: 'Đợt này chưa gửi lịch cho tiểu đoàn nào' }}
      scroll={{ x: 600 }}
      columns={coSapXep<LichCuaDot>([
        { title: 'Tiểu đoàn', dataIndex: 'TenTieuDoan' },
        { title: 'Thời gian khám', dataIndex: 'NgayGioKham', render: formatDateTime },
        {
          title: 'Xác nhận',
          dataIndex: 'TrangThaiXacNhan',
          render: (v, r) => (
            <>
              <StatusTag map={XAC_NHAN_LICH} value={v} />
              {r.TenNguoiXacNhan && <div>{r.TenNguoiXacNhan}</div>}
            </>
          ),
        },
        ...(vanThu
          ? [
              {
                title: 'Thao tác',
                render: (_: unknown, r: LichCuaDot) => (
                  <Flex gap={4} wrap>
                    {dot.TrangThai !== 'DA_DONG' && <DoiGio lich={r} />}
                    <InThongBao dot={dot} lich={r} />
                  </Flex>
                ),
              },
            ]
          : []),
      ])}
    />
  );
}
