import { Button, Form, Skeleton, Space } from 'antd';
import { DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import { FormModal } from '../../components/FormModal';
import { useApiAction } from '../../api/mutate';
import { DateInput } from '../../components/DateInput';
import { TieuDoanSelect } from '../../components/selects/TieuDoanSelect';
import { useDonVi } from '../../hooks/useDonVi';

interface GuiLichVals {
  lich: { idTd: number; ngayGioKham: string }[];
}

/** Lịch gửi đồng bộ cho toàn Học viện: điền sẵn mọi tiểu đoàn, đợt chỉ khám một phần thì xóa bớt. */
function DanhSachLich() {
  const { donVi, isLoading } = useDonVi();
  // Form.List chỉ đọc giá trị ban đầu một lần nên chờ có danh sách tiểu đoàn
  if (isLoading) return <Skeleton active />;
  const tatCa = donVi
    .filter((d) => d.CapDV === 'TIEU_DOAN')
    .map((d) => ({ idTd: d.ID_DV, ngayGioKham: '' }));

  return (
    <Form.List name="lich" initialValue={tatCa}>
      {(fields, { add, remove }) => (
        <>
          {fields.map((f) => (
            <Space key={f.key} align="baseline" wrap>
              <Form.Item name={[f.name, 'idTd']} label="Tiểu đoàn" rules={[{ required: true }]}>
                <TieuDoanSelect />
              </Form.Item>
              <Form.Item
                name={[f.name, 'ngayGioKham']}
                label="Thời gian khám"
                rules={[{ required: true }]}
              >
                <DateInput showTime />
              </Form.Item>
              <Button
                danger
                type="text"
                aria-label="Xóa dòng"
                icon={<DeleteOutlined />}
                onClick={() => remove(f.name)}
              />
            </Space>
          ))}
          <Button
            type="dashed"
            icon={<PlusOutlined />}
            onClick={() => add({ ngayGioKham: '' })}
            block
          >
            Thêm tiểu đoàn
          </Button>
        </>
      )}
    </Form.List>
  );
}

// Gửi lịch khám cho từng tiểu đoàn trong một đợt (M01)
export function GuiLich({ idDk, tenDot }: { idDk: number; tenDot: string }) {
  const mut = useApiAction<{ idDk: number } & GuiLichVals>({
    method: 'POST',
    path: (v) => `/dot-kham/${v.idDk}/gui-lich`,
    // Giá trị là giờ của máy người nhập: gửi lên dạng UTC để không phụ thuộc múi giờ máy chủ
    body: (v) => ({
      lich: v.lich.map((l) => ({
        idTd: l.idTd,
        ngayGioKham: new Date(l.ngayGioKham).toISOString(),
      })),
    }),
    invalidate: ['dot-kham', 'lich'],
    successText: 'Đã gửi lịch khám',
  });
  return (
    <FormModal<GuiLichVals>
      title={`Gửi lịch: ${tenDot}`}
      buttonLabel="Gửi lịch"
      buttonType="link"
      width={620}
      onSubmit={(v) => mut.mutateAsync({ idDk, ...v })}
    >
      <DanhSachLich />
    </FormModal>
  );
}
