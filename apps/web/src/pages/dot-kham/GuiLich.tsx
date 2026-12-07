import { Button, Form, Space } from 'antd';
import { DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import { FormModal } from '../../components/FormModal';
import { useApiAction } from '../../api/mutate';
import { DateInput } from '../../components/DateInput';
import { TieuDoanSelect } from '../../components/selects/TieuDoanSelect';

interface GuiLichVals {
  lich: { idTd: number; ngayGioKham: string }[];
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
      initialValues={{ lich: [{ idTd: 1, ngayGioKham: '' }] }}
      onSubmit={(v) => mut.mutateAsync({ idDk, ...v })}
    >
      <Form.List name="lich">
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
              onClick={() => add({ idTd: 2, ngayGioKham: '' })}
              block
            >
              Thêm tiểu đoàn
            </Button>
          </>
        )}
      </Form.List>
    </FormModal>
  );
}
