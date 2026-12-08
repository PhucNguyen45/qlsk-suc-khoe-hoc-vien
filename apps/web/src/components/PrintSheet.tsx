import { useState, type ReactNode } from 'react';
import { Button, Modal } from 'antd';
import { PrinterOutlined } from '@ant-design/icons';

/** Xem trước một biểu mẫu rồi in hoặc lưu PDF bằng hộp thoại in của trình duyệt. */
export function PrintSheet(props: {
  buttonLabel: string;
  buttonType?: 'default' | 'link' | 'primary';
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        type={props.buttonType ?? 'default'}
        icon={<PrinterOutlined />}
        onClick={() => setOpen(true)}
      >
        {props.buttonLabel}
      </Button>
      <Modal
        open={open}
        onCancel={() => setOpen(false)}
        width={800}
        okText="In / Lưu PDF"
        cancelText="Đóng"
        onOk={() => window.print()}
        destroyOnHidden
      >
        <div className="to-in">{props.children}</div>
      </Modal>
    </>
  );
}
