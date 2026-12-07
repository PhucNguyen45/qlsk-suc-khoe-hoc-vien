import { Form, Input, InputNumber, Select } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { QueryTable } from '../components/QueryTable';
import { FormModal } from '../components/FormModal';
import { useApiAction } from '../api/mutate';
import { useAuth } from '../auth/AuthContext';
import type { VTdYeuCau, TrangThaiYeuCau } from '../types/schema';

const TRANG_THAI: { value: TrangThaiYeuCau; label: string }[] = [
  { value: 'DA_GUI', label: 'Đã gửi' },
  { value: 'DA_TIEP_NHAN', label: 'Đã tiếp nhận' },
  { value: 'DANG_KHAM', label: 'Đang khám' },
  { value: 'DA_CO_KET_QUA', label: 'Đã có kết quả' },
  { value: 'TRA_LAI', label: 'Trả lại' },
  { value: 'DA_HUY', label: 'Hủy' },
];

interface CreateYeuCauVals {
  idHv: number; trieuChung: string; mucDo?: 'THUONG' | 'KHAN';
  nhietDo?: number; mach?: number; huyetAp?: string; tienSuBoSung?: string;
}

// Quân y tiểu đoàn lập yêu cầu khám (M05)
function CreateYeuCau() {
  const mut = useApiAction<CreateYeuCauVals>({
    method: 'POST',
    path: () => '/yeu-cau',
    invalidate: ['yeu-cau'],
    successText: 'Đã lập yêu cầu khám',
  });
  return (
    <FormModal<CreateYeuCauVals> title="Lập yêu cầu khám" buttonLabel="Lập yêu cầu" onSubmit={(v) => mut.mutateAsync(v)} initialValues={{ mucDo: 'THUONG' }}>
      <Form.Item name="idHv" label="Mã học viên" rules={[{ required: true }]}><InputNumber min={1} style={{ width: '100%' }} /></Form.Item>
      <Form.Item name="trieuChung" label="Triệu chứng" rules={[{ required: true, max: 500 }]}><Input.TextArea rows={2} /></Form.Item>
      <Form.Item name="mucDo" label="Mức độ"><Select options={[{ value: 'THUONG', label: 'Thường' }, { value: 'KHAN', label: 'Khẩn' }]} /></Form.Item>
      <Form.Item name="nhietDo" label="Nhiệt độ (°C)"><InputNumber min={30} max={45} step={0.1} style={{ width: '100%' }} /></Form.Item>
      <Form.Item name="mach" label="Mạch (lần/phút)"><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
      <Form.Item name="huyetAp" label="Huyết áp (ví dụ 120/80)" rules={[{ pattern: /^(\d{2,3}\/\d{2,3})?$/, message: 'Huyết áp dạng 120/80' }]}><Input /></Form.Item>
      <Form.Item name="tienSuBoSung" label="Tiền sử bổ sung"><Input.TextArea rows={2} maxLength={500} /></Form.Item>
    </FormModal>
  );
}

interface TrangThaiVals { trangThaiMoi: TrangThaiYeuCau; lyDo?: string }

// Đổi trạng thái yêu cầu (bác sĩ tiếp nhận, trả lại, hủy...). Backend bắt buộc lý do khi TRA_LAI hoặc DA_HUY.
function DoiTrangThai({ idYc }: { idYc: number }) {
  const mut = useApiAction<{ idYc: number } & TrangThaiVals>({
    method: 'PATCH',
    path: (v) => `/yeu-cau/${v.idYc}/trang-thai`,
    body: (v) => ({ trangThaiMoi: v.trangThaiMoi, lyDo: v.lyDo || undefined }),
    invalidate: ['yeu-cau'],
    successText: 'Đã cập nhật trạng thái yêu cầu',
  });
  return (
    <FormModal<TrangThaiVals> title={`Đổi trạng thái yêu cầu ${idYc}`} buttonLabel="Đổi trạng thái" buttonType="link"
      onSubmit={(v) => mut.mutateAsync({ idYc, ...v })}>
      <Form.Item name="trangThaiMoi" label="Trạng thái mới" rules={[{ required: true }]}><Select options={TRANG_THAI} /></Form.Item>
      <Form.Item name="lyDo" label="Lý do (bắt buộc khi trả lại hoặc hủy)"><Input.TextArea rows={2} maxLength={500} /></Form.Item>
    </FormModal>
  );
}

const columns: ColumnsType<VTdYeuCau> = [
  { title: 'Mã YC', dataIndex: 'ID_YC' },
  { title: 'Học viên', dataIndex: 'HoTen' },
  { title: 'Ngày lập', dataIndex: 'NgayTao' },
  { title: 'Mức độ', dataIndex: 'MucDo' },
  { title: 'Trạng thái', dataIndex: 'TrangThai' },
  { title: 'Lý do trả lại', dataIndex: 'LyDoTraLai' },
  { title: 'Lý do hủy', dataIndex: 'LyDoHuy' },
];

// Dùng cho quân y tiểu đoàn (v_TD_YeuCau) và bác sĩ (hàng đợi)
export function YeuCauPage({ title = 'Yêu cầu khám' }: { title?: string }) {
  const { user } = useAuth();
  const quanYTd = user?.vaiTro === 'QUAN_Y_TD';
  const cols: ColumnsType<VTdYeuCau> = quanYTd
    ? columns
    : [...columns, { title: 'Thao tác', render: (_, r) => <DoiTrangThai idYc={r.ID_YC} /> }];
  return (
    <QueryTable<VTdYeuCau>
      title={title}
      queryKey="yeu-cau"
      path="/yeu-cau"
      columns={cols}
      rowKey="ID_YC"
      toolbar={quanYTd ? <CreateYeuCau /> : undefined}
    />
  );
}
