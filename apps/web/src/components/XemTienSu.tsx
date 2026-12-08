import { useState } from 'react';
import { Button, Drawer } from 'antd';
import { TienSu } from '../pages/kham-benh/TienSu';

/** Cảnh báo cần đọc kèm bối cảnh: mở tiền sử khám chữa bệnh ngay tại chỗ. */
export function XemTienSu({ idHv, hoTen }: { idHv: number; hoTen: string }) {
  const [mo, setMo] = useState(false);
  return (
    <>
      <Button type="link" onClick={() => setMo(true)}>
        Xem tiền sử
      </Button>
      <Drawer title={hoTen} open={mo} onClose={() => setMo(false)} size={520} destroyOnHidden>
        <TienSu idHv={idHv} />
      </Drawer>
    </>
  );
}
