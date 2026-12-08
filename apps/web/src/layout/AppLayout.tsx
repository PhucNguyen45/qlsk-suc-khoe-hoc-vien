import { useState } from 'react';
import { Avatar, Button, Flex, Layout, Menu, Tag, Tooltip, Typography } from 'antd';
import { LogoutOutlined, MenuFoldOutlined, MenuUnfoldOutlined } from '@ant-design/icons';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/useAuth';
import { APP_NAME, LOGO_ALT, LOGO_URL } from '../brand';
import { ROLE_INFO } from '../roles';
import { ROUTES } from '../routes';

const BORDER = '1px solid #eef0f3';

export function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  const items = ROUTES.filter((r) => user && !r.hidden && r.roles.includes(user.vaiTro)).map(
    (r) => ({
      key: r.path,
      icon: r.rieng?.[user!.vaiTro]?.icon ?? r.icon,
      label: r.rieng?.[user!.vaiTro]?.label ?? r.label,
    }),
  );

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Layout.Sider
        width={248}
        collapsible
        trigger={null}
        collapsed={collapsed}
        onCollapse={setCollapsed}
        breakpoint="lg"
        style={{ borderRight: BORDER, position: 'sticky', top: 0, height: '100vh' }}
      >
        <Flex
          align="center"
          justify={collapsed ? 'center' : 'flex-start'}
          gap={8}
          style={{ height: 64, padding: '0 12px' }}
        >
          {collapsed ? (
            <Tooltip title="Mở rộng thanh bên" placement="right">
              <button
                type="button"
                className="logo"
                aria-label="Mở rộng thanh bên"
                onClick={() => setCollapsed(false)}
              >
                <img src={LOGO_URL} alt={LOGO_ALT} />
                <MenuUnfoldOutlined className="logo-expand" />
              </button>
            </Tooltip>
          ) : (
            <>
              <span className="logo">
                <img src={LOGO_URL} alt={LOGO_ALT} />
              </span>
              {/* Tên dài: cho xuống hai dòng, chia đều */}
              <Typography.Text
                strong
                style={{ flex: 1, fontSize: 13, lineHeight: 1.35, textWrap: 'balance' }}
              >
                {APP_NAME}
              </Typography.Text>
              <Tooltip title="Thu gọn thanh bên" placement="right">
                <Button
                  type="text"
                  aria-label="Thu gọn thanh bên"
                  icon={<MenuFoldOutlined />}
                  onClick={() => setCollapsed(true)}
                />
              </Tooltip>
            </>
          )}
        </Flex>
        <Menu
          mode="inline"
          // Trang con (ví dụ /phieu-kham/5) vẫn sáng mục cha trên menu
          selectedKeys={[`/${location.pathname.split('/')[1]}`]}
          items={items}
          onClick={(e) => navigate(e.key)}
          style={{ borderInlineEnd: 'none', padding: '0 4px' }}
        />
      </Layout.Sider>
      <Layout>
        <Layout.Header
          style={{
            position: 'sticky',
            top: 0,
            zIndex: 10,
            padding: '0 24px',
            borderBottom: BORDER,
          }}
        >
          {user && (
            <Flex justify="flex-end" align="center" gap={12} style={{ height: '100%' }}>
              <Tag color={ROLE_INFO[user.vaiTro].color}>{ROLE_INFO[user.vaiTro].label}</Tag>
              <Avatar style={{ background: '#134e4a' }}>
                {user.hoTen.trim().split(' ').pop()?.[0].toUpperCase()}
              </Avatar>
              <Typography.Text strong>{user.hoTen}</Typography.Text>
              <Tooltip title="Đăng xuất">
                <Button
                  type="text"
                  aria-label="Đăng xuất"
                  icon={<LogoutOutlined />}
                  onClick={() => logout().then(() => navigate('/login'))}
                />
              </Tooltip>
            </Flex>
          )}
        </Layout.Header>
        <Layout.Content style={{ padding: 24 }}>
          <div
            key={location.pathname}
            className="page-enter"
            style={{ maxWidth: 1280, margin: '0 auto' }}
          >
            <Outlet />
          </div>
        </Layout.Content>
      </Layout>
    </Layout>
  );
}
