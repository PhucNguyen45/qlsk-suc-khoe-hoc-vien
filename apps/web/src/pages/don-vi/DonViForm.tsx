import { Form, Input } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { useApiAction } from '../../api/mutate';
import { FormModal } from '../../components/FormModal';
import type { CapDonVi, DonVi } from '../../types/schema';
import { TEN_CAP } from './tenCap';

interface TenVals {
  tenDv: string;
}

function OTen({ cap }: { cap: CapDonVi }) {
  return (
    <Form.Item
      name="tenDv"
      label={`Tên ${TEN_CAP[cap].toLowerCase()}`}
      rules={[{ required: true, whitespace: true, message: 'Nhập tên đơn vị' }]}
    >
      <Input maxLength={100} autoFocus />
    </Form.Item>
  );
}

/** Thêm tiểu đoàn (không có cha) hoặc đơn vị cấp dưới của một đơn vị. */
export function ThemDonVi({ cap, cha }: { cap: CapDonVi; cha?: DonVi }) {
  const mut = useApiAction<TenVals>({
    method: 'POST',
    path: () => '/don-vi',
    body: (v) => ({ ...v, capDv: cap, idCha: cha?.ID_DV }),
    invalidate: ['don-vi'],
    successText: 'Đã thêm đơn vị',
  });
  const nhan = `Thêm ${TEN_CAP[cap].toLowerCase()}`;
  return (
    <FormModal<TenVals>
      title={cha ? `${nhan} thuộc ${cha.TenDV}` : nhan}
      buttonLabel={nhan}
      buttonType={cha ? 'link' : 'primary'}
      buttonIcon={cha ? undefined : <PlusOutlined />}
      onSubmit={(v) => mut.mutateAsync(v)}
    >
      <OTen cap={cap} />
    </FormModal>
  );
}

export function DoiTenDonVi({ donVi }: { donVi: DonVi }) {
  const mut = useApiAction<TenVals>({
    method: 'PUT',
    path: () => `/don-vi/${donVi.ID_DV}`,
    invalidate: ['don-vi'],
    successText: 'Đã đổi tên đơn vị',
  });
  return (
    <FormModal<TenVals>
      title={`Đổi tên ${donVi.TenDV}`}
      buttonLabel="Đổi tên"
      buttonType="link"
      initialValues={{ tenDv: donVi.TenDV }}
      onSubmit={(v) => mut.mutateAsync(v)}
    >
      <OTen cap={donVi.CapDV} />
    </FormModal>
  );
}
