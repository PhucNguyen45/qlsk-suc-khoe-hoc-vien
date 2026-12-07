import type { ThemeConfig } from 'antd';

export const PRIMARY = '#0f766e'; // xanh y tế, chữ trắng trên nền này đạt tương phản AA

export const theme: ThemeConfig = {
  token: {
    colorPrimary: PRIMARY,
    colorInfo: PRIMARY,
    colorLink: PRIMARY,
    // Màu nền sinh tự động từ màu chính đậm bị xám đục: đặt riêng
    colorPrimaryBg: '#ccfbf1',
    colorInfoBg: '#f0fdfa',
    colorInfoBorder: '#99f6e4',
    borderRadius: 10,
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
    colorBgLayout: '#f4f6f8',
  },
  components: {
    Layout: {
      siderBg: '#ffffff',
      headerBg: '#ffffff',
      triggerBg: '#ffffff',
      triggerColor: '#475569',
    },
    Menu: {
      itemBorderRadius: 8,
      itemHeight: 42,
      itemSelectedBg: '#ccfbf1',
      itemSelectedColor: '#115e59',
      itemHoverBg: '#f0fdfa',
    },
    Table: { headerBg: '#f8fafc', headerColor: '#475569' },
  },
};
