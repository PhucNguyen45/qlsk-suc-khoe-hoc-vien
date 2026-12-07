import { Button, Layout, Menu, Space, Typography } from 'antd';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { NAV } from '../nav';

export function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const items = NAV.filter((n) => user && n.roles.includes(user.vaiTro)).map((n) => ({
    key: n.path,
    label: n.label,
  }));

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Layout.Sider width={220}>
        <Typography.Text strong style={{ color: '#fff', display: 'block', padding: 16 }}>
          QL Sức khỏe học viên
        </Typography.Text>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={items}
          onClick={(e) => navigate(e.key)}
        />
      </Layout.Sider>
      <Layout>
        <Layout.Header style={{ background: '#fff', display: 'flex', justifyContent: 'flex-end' }}>
          <Space>
            <Typography.Text>
              {user?.hoTen} ({user?.vaiTro})
            </Typography.Text>
            <Button onClick={() => logout().then(() => navigate('/login'))}>Đăng xuất</Button>
          </Space>
        </Layout.Header>
        <Layout.Content style={{ padding: 24 }}>
          <Outlet />
        </Layout.Content>
      </Layout>
    </Layout>
  );
}
