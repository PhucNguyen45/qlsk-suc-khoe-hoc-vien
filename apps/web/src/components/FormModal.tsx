import { useState, type ReactNode } from 'react';
import { Button, Form, Modal } from 'antd';

// Nút mở hộp thoại có form. onSubmit ném lỗi thì hộp thoại giữ nguyên để người dùng sửa.
export function FormModal<TVals extends object>(props: {
  title: string;
  buttonLabel: string;
  buttonType?: 'primary' | 'default' | 'link';
  initialValues?: Partial<TVals>;
  onSubmit: (values: TVals) => Promise<unknown>;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [form] = Form.useForm<TVals>();

  async function handleOk() {
    const values = await form.validateFields();
    setBusy(true);
    try {
      await props.onSubmit(values);
      setOpen(false);
    } catch {
      // Lỗi đã được hiển thị bởi useApiAction
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Button
        type={props.buttonType ?? 'primary'}
        onClick={() => {
          form.resetFields();
          if (props.initialValues) form.setFieldsValue(props.initialValues);
          setOpen(true);
        }}
      >
        {props.buttonLabel}
      </Button>
      <Modal
        title={props.title}
        open={open}
        onCancel={() => setOpen(false)}
        onOk={handleOk}
        confirmLoading={busy}
        okText="Lưu"
        cancelText="Hủy"
        destroyOnHidden
      >
        <Form form={form} layout="vertical" initialValues={props.initialValues}>
          {props.children}
        </Form>
      </Modal>
    </>
  );
}
