import { Button, Flex, Form, Input, Popconfirm } from 'antd';
import { useApiAction } from '../../api/mutate';
import { FormModal } from '../../components/FormModal';
import type { GiayChuyen, Role } from '../../types/schema';
import { NoiDungGiay } from './CreateGiay';

const LAM_MOI = ['chuyen-tuyen', 'benh-an', 'ca-dieu-tri'];

function Nut(props: { id: number; viec: string; nhan: string; hoi: string; xong: string }) {
  const mut = useApiAction<void>({
    method: 'POST',
    path: () => `/chuyen-tuyen/${props.id}/${props.viec}`,
    invalidate: LAM_MOI,
    successText: props.xong,
  });
  return (
    <Popconfirm title={props.hoi} okText="Đồng ý" cancelText="Không" onConfirm={() => mut.mutate()}>
      <Button type="link" loading={mut.isPending}>
        {props.nhan}
      </Button>
    </Popconfirm>
  );
}

interface KetQuaVals {
  chanDoan: string;
  loiDan?: string;
  nhomBenh?: string;
}

/** Ghi kết quả từ tuyến trên (M12). */
function GhiKetQua({ id }: { id: number }) {
  const mut = useApiAction<KetQuaVals>({
    method: 'POST',
    path: () => `/chuyen-tuyen/${id}/ket-qua`,
    invalidate: [...LAM_MOI, 'luot-kham'],
    successText: 'Đã ghi kết quả vào hồ sơ',
  });
  return (
    <FormModal<KetQuaVals>
      title="Kết quả từ tuyến trên"
      buttonLabel="Ghi kết quả"
      buttonType="link"
      onSubmit={(v) => mut.mutateAsync(v)}
    >
      <Form.Item
        name="chanDoan"
        label="Chẩn đoán ra viện"
        rules={[{ required: true, whitespace: true }]}
      >
        <Input.TextArea rows={2} maxLength={500} />
      </Form.Item>
      <Form.Item name="loiDan" label="Lời dặn, hẹn tái khám">
        <Input.TextArea rows={2} maxLength={400} />
      </Form.Item>
      <Form.Item name="nhomBenh" label="Nhóm bệnh">
        <Input maxLength={150} />
      </Form.Item>
    </FormModal>
  );
}

interface SuaVals {
  noiChuyenDen: string;
  lyDoChuyen: string;
  tinhTrangHienTai?: string;
  phuongTien?: string;
}

/** Sửa nội dung giấy khi còn chờ duyệt. */
function SuaGiay({ giay }: { giay: GiayChuyen }) {
  const mut = useApiAction<SuaVals>({
    method: 'PUT',
    path: () => `/chuyen-tuyen/${giay.ID_GCT}`,
    invalidate: LAM_MOI,
    successText: 'Đã lưu giấy chuyển tuyến',
  });
  return (
    <FormModal<SuaVals>
      title={`Sửa giấy ${giay.SoGiay}`}
      buttonLabel="Sửa"
      buttonType="link"
      width={640}
      initialValues={{
        noiChuyenDen: giay.NoiChuyenDen,
        lyDoChuyen: giay.LyDoChuyen,
        tinhTrangHienTai: giay.TinhTrangHienTai ?? undefined,
        phuongTien: giay.PhuongTien ?? undefined,
      }}
      onSubmit={(v) => mut.mutateAsync(v)}
    >
      <NoiDungGiay />
    </FormModal>
  );
}

/** Chỉ hiện nút hợp lệ với trạng thái giấy và vai trò. */
export function ThaoTacGiay({ vaiTro, giay }: { vaiTro: Role; giay: GiayChuyen }) {
  const id = giay.ID_GCT;
  const tt = giay.TrangThai;
  const lamThuTuc = vaiTro === 'VAN_THU' || vaiTro === 'BAC_SI';
  return (
    <Flex gap={4} wrap>
      {tt === 'CHO_DUYET' && vaiTro === 'CHU_NHIEM' && (
        <Nut id={id} viec="duyet" nhan="Duyệt" hoi="Duyệt chuyển tuyến?" xong="Đã duyệt" />
      )}
      {tt === 'CHO_DUYET' && vaiTro === 'VAN_THU' && <SuaGiay giay={giay} />}
      {tt === 'CHO_DUYET' && (
        <Nut id={id} viec="huy" nhan="Hủy giấy" hoi="Hủy giấy này?" xong="Đã hủy giấy" />
      )}
      {tt === 'DA_DUYET' && lamThuTuc && (
        <Nut
          id={id}
          viec="da-chuyen"
          nhan="Đã chuyển đi"
          hoi="Học viên đã rời Bệnh xá?"
          xong="Đã ghi nhận chuyển đi"
        />
      )}
      {tt === 'DA_CHUYEN' && lamThuTuc && <GhiKetQua id={id} />}
    </Flex>
  );
}
