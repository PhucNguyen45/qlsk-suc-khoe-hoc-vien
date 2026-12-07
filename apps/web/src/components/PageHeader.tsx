import type { ReactNode } from 'react';
import { Flex, Space, Typography } from 'antd';

export function PageHeader(props: { title: string; subtitle?: ReactNode; extra?: ReactNode }) {
  return (
    <Flex justify="space-between" align="center" wrap gap={12} style={{ marginBottom: 16 }}>
      <div>
        <Typography.Title level={3} style={{ margin: 0 }}>
          {props.title}
        </Typography.Title>
        {props.subtitle && <Typography.Text type="secondary">{props.subtitle}</Typography.Text>}
      </div>
      {props.extra && <Space wrap>{props.extra}</Space>}
    </Flex>
  );
}
