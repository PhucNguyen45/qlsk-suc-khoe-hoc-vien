import { Button, Form, Input, InputNumber, Select, Space } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { QueryTable } from '../components/QueryTable';
import { FormModal } from '../components/FormModal';
import { useApiAction, toLocalDateTime } from '../api/mutate';
import type { DotKham } from '../types/schema';

interface CreateDotVals { tenDot: string; loaiDot: 'DAU_VAO' | 'DINH_KY'; ngayBatDau: string; ngayKetThuc: string; thoiHanXacNhan?: string }
interface GuiLichVals { lich: { idTd: number; ngayGioKham: string }[] }

function CreateDotKham() {
  const mut = useApiAction<CreateDotVals>({
    method: 'POST',
    path: () => '/dot-kham',
    body: (v) => ({ ...v, thoiHanXacNhan: v.thoiHanXacNhan || undefined }),
    invalidate: ['dot-kham'],
    successText: 'Đã tạo đợt khám',
  });
  return (
    <FormModal<CreateDotVals> title="Tạo đợt khám" buttonLabel="Tạo đợt khám" onSubmit={(v) => mut.mutateAsync(v)}>
      <Form.Item name="tenDot" label="Tên đợt" rules={[{ required: true, max: 150 }]}><Input /></Form.Item>
      <Form.Item name="loaiDot" label="Loại đợt" rules={[{ required: true }]}>
        <Select options={[{ value: 'DAU_VAO', label: 'Khám đầu vào' }, { value: 'DINH_KY', label: 'Khám định kỳ' }]} />
      </Form.Item>
      <Form.Item name="ngayBatDau" label="Từ ngày" rules={[{ required: true }]}><Input type="date" /></Form.Item>
      <Form.Item name="ngayKetThuc" label="Đến ngày" rules={[{ required: true }]}><Input type="date" /></Form.Item>
      <Form.Item name="thoiHanXacNhan" label="Hạn xác nhận (tùy chọn)"><Input type="date" /></Form.Item>
    </FormModal>
  );
}

// Gửi lịch khám cho từng tiểu đoàn trong một đợt (M01)
function GuiLich({ idDk }: { idDk: number }) {
  const mut = useApiAction<{ idDk: number } & GuiLichVals>({
    method: 'POST',
    path: (v) => `/dot-kham/${v.idDk}/gui-lich`,
    body: (v) => ({ lich: v.lich.map((l) => ({ idTd: l.idTd, ngayGioKham: toLocalDateTime(l.ngayGioKham) })) }),
    invalidate: ['dot-kham', 'lich'],
    successText: 'Đã gửi lịch khám',
  });
  return (
    <FormModal<GuiLichVals>
      title={`Gửi lịch đợt ${idDk}`}
      buttonLabel="Gửi lịch"
      buttonType="link"
      initialValues={{ lich: [{ idTd: 1, ngayGioKham: '' }] }}
      onSubmit={(v) => mut.mutateAsync({ idDk, ...v })}
    >
      <Form.List name="lich">
        {(fields, { add, remove }) => (
          <>
            {fields.map((f) => (
              <Space key={f.key} align="baseline" wrap>
                <Form.Item name={[f.name, 'idTd']} label="Mã tiểu đoàn" rules={[{ required: true }]}><InputNumber min={1} /></Form.Item>
                <Form.Item name={[f.name, 'ngayGioKham']} label="Thời gian khám" rules={[{ required: true }]}><Input type="datetime-local" /></Form.Item>
                <Button danger type="link" onClick={() => remove(f.name)}>Xóa</Button>
              </Space>
            ))}
            <Button type="dashed" onClick={() => add({ idTd: 2, ngayGioKham: '' })} block>Thêm tiểu đoàn</Button>
          </>
        )}
      </Form.List>
    </FormModal>
  );
}

const columns: ColumnsType<DotKham> = [
  { title: 'Mã đợt', dataIndex: 'ID_DK' },
  { title: 'Tên đợt', dataIndex: 'TenDot' },
  { title: 'Loại', dataIndex: 'LoaiDot' },
  { title: 'Từ ngày', dataIndex: 'NgayBatDau' },
  { title: 'Đến ngày', dataIndex: 'NgayKetThuc' },
  { title: 'Hạn xác nhận', dataIndex: 'ThoiHanXacNhan' },
  { title: 'Trạng thái', dataIndex: 'TrangThai' },
  { title: 'Thao tác', render: (_, r) => <GuiLich idDk={r.ID_DK} /> },
];

export function DotKhamPage() {
  return (
    <QueryTable<DotKham>
      title="Đợt khám"
      queryKey="dot-kham"
      path="/dot-kham"
      columns={columns}
      rowKey="ID_DK"
      toolbar={<CreateDotKham />}
    />
  );
}
