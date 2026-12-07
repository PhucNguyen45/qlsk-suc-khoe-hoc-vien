import { Button, Popconfirm } from 'antd';
import { useApiAction } from '../api/mutate';

/** Quân y tiểu đoàn xác nhận lịch khám đợt; hỏi lại vì không hoàn tác được. */
export function XacNhanLich({ idLich }: { idLich: number }) {
  const mut = useApiAction<number>({
    method: 'POST',
    path: (id) => `/lich/${id}/xac-nhan`,
    invalidate: ['lich'],
    successText: 'Đã xác nhận lịch khám',
  });
  return (
    <Popconfirm
      title="Xác nhận lịch khám này?"
      description="Sau khi xác nhận sẽ không hoàn tác được."
      okText="Xác nhận"
      cancelText="Chưa"
      onConfirm={() => mut.mutateAsync(idLich).catch(() => undefined)}
    >
      <Button type="primary" size="small" loading={mut.isPending}>
        Xác nhận
      </Button>
    </Popconfirm>
  );
}
