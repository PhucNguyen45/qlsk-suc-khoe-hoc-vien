import { useState, type ReactNode } from 'react';
import { Button, Form, Modal } from 'antd';

// Ô người dùng để trống nghĩa là "không có giá trị", không phải chuỗi rỗng
function boChuoiRong<T extends object>(values: T): T {
  return Object.fromEntries(Object.entries(values).filter(([, v]) => v !== '')) as T;
}

/**
 * Nút mở hộp thoại có form. onSubmit ném lỗi thì hộp thoại giữ nguyên để người dùng sửa.
 * Form nằm trong hộp thoại và bị hủy khi đóng, nên mỗi lần mở bắt đầu từ initialValues.
 */
export function FormModal<TVals extends object>(props: {
  title: string;
  buttonLabel: string;
  buttonType?: 'primary' | 'default' | 'link';
  buttonIcon?: ReactNode;
  width?: number;
  initialValues?: Partial<TVals>;
  onSubmit: (values: TVals) => Promise<unknown>;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  async function handleFinish(values: TVals) {
    setBusy(true);
    try {
      await props.onSubmit(boChuoiRong(values));
      setOpen(false);
    } catch {
      // Lỗi từ máy chủ đã được useApiAction hiển thị
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Button
        type={props.buttonType ?? 'primary'}
        icon={props.buttonIcon}
        onClick={() => setOpen(true)}
      >
        {props.buttonLabel}
      </Button>
      <Modal
        title={props.title}
        width={props.width}
        open={open}
        onCancel={() => setOpen(false)}
        okButtonProps={{ htmlType: 'submit' }}
        confirmLoading={busy}
        okText="Lưu"
        cancelText="Hủy"
        destroyOnHidden
        modalRender={(dom) => (
          <Form<TVals>
            layout="vertical"
            initialValues={props.initialValues}
            onFinish={handleFinish}
          >
            {dom}
          </Form>
        )}
      >
        {props.children}
      </Modal>
    </>
  );
}
