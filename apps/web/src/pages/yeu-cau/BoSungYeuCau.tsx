import { Alert } from 'antd';
import { useApiAction } from '../../api/mutate';
import { FormModal } from '../../components/FormModal';
import type { VTdYeuCau } from '../../types/schema';
import { TruongYeuCau } from './TruongYeuCau';

/** Bác sĩ trả lại: bổ sung đúng mục được yêu cầu rồi gửi lại. */
export function BoSungYeuCau({ yeuCau }: { yeuCau: VTdYeuCau }) {
  const mut = useApiAction<object>({
    method: 'PUT',
    path: () => `/yeu-cau/${yeuCau.ID_YC}`,
    // Ô số để trống trả về null: bỏ đi để giữ nội dung cũ
    body: (v) => Object.fromEntries(Object.entries(v).filter(([, x]) => x !== null)),
    invalidate: ['yeu-cau'],
    successText: 'Đã bổ sung và gửi lại',
  });
  return (
    <FormModal<object>
      title={`Bổ sung yêu cầu ${yeuCau.ID_YC}`}
      buttonLabel="Bổ sung và gửi lại"
      buttonType="link"
      width={640}
      onSubmit={(v) => mut.mutateAsync(v)}
    >
      <Alert
        type="warning"
        showIcon
        title={`Bệnh xá trả lại: ${yeuCau.LyDoTraLai ?? ''}`}
        description="Chỉ điền mục cần bổ sung hoặc sửa, mục để trống giữ nguyên."
        style={{ marginBottom: 16 }}
      />
      <TruongYeuCau boSung />
    </FormModal>
  );
}
