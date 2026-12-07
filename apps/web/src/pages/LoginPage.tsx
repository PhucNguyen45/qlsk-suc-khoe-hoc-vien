import { useState } from 'react';
import { App, Button, Card, Divider, Flex, Form, Input, Typography } from 'antd';
import { LockOutlined, UserOutlined } from '@ant-design/icons';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/useAuth';
import { ApiError } from '../api/client';
import { APP_NAME, LOGO_ALT, LOGO_URL } from '../brand';

// Chỉ hiện khi chạy dev (npm run dev): tài khoản dữ liệu giả lập trong seed
const TAI_KHOAN_DEMO = [
  ['vanthu', 'Văn thư'],
  ['bacsi', 'Bác sĩ'],
  ['chunhiem', 'Chủ nhiệm'],
  ['admin', 'Quản trị'],
  ['qytd1', 'Quân y TĐ1'],
  ['qytd2', 'Quân y TĐ2'],
];

export function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const { message } = App.useApp();
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const dangNhap = async (v: { tenDangNhap: string; matKhau: string }) => {
    setLoading(true);
    try {
      await login(v.tenDangNhap, v.matKhau);
      navigate('/');
    } catch (e) {
      message.error(e instanceof ApiError ? e.message : 'Không đăng nhập được');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login">
      <Card style={{ width: '100%', maxWidth: 400 }}>
        <Flex vertical align="center" gap={16} style={{ marginBottom: 24 }}>
          <img src={LOGO_URL} alt={LOGO_ALT} width={112} height={112} />
          <Typography.Title
            level={3}
            style={{ margin: 0, textAlign: 'center', textWrap: 'balance' }}
          >
            {APP_NAME}
          </Typography.Title>
        </Flex>
        <Form onFinish={dangNhap} size="large">
          <Form.Item name="tenDangNhap" rules={[{ required: true, message: 'Nhập tên đăng nhập' }]}>
            <Input
              prefix={<UserOutlined />}
              placeholder="Tên đăng nhập"
              aria-label="Tên đăng nhập"
              autoComplete="username"
              autoFocus
            />
          </Form.Item>
          <Form.Item name="matKhau" rules={[{ required: true, message: 'Nhập mật khẩu' }]}>
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="Mật khẩu"
              aria-label="Mật khẩu"
              autoComplete="current-password"
            />
          </Form.Item>
          <Button type="primary" htmlType="submit" block loading={loading}>
            Đăng nhập
          </Button>
        </Form>
        {import.meta.env.DEV && (
          <>
            <Divider plain>
              <Typography.Text type="secondary">Đăng nhập nhanh</Typography.Text>
            </Divider>
            <Flex wrap gap={8} justify="center">
              {TAI_KHOAN_DEMO.map(([tenDangNhap, nhan]) => (
                <Button
                  key={tenDangNhap}
                  size="small"
                  disabled={loading}
                  onClick={() => dangNhap({ tenDangNhap, matKhau: 'Demo@2026' })}
                >
                  {nhan}
                </Button>
              ))}
            </Flex>
          </>
        )}
      </Card>
    </div>
  );
}
