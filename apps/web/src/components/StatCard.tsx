import type { ReactNode } from 'react';
import { Card, Flex, Skeleton, Typography } from 'antd';

/** Một con số cần theo dõi. attention: có việc phải xử lý (viền và biểu tượng màu cảnh báo). */
export function StatCard(props: {
  label: string;
  value: number | string | undefined;
  icon: ReactNode;
  hint?: string;
  attention?: boolean;
  onClick?: () => void;
}) {
  const color = props.attention ? '#b45309' : '#0f766e';
  const background = props.attention ? '#fef3c7' : '#ccfbf1';
  return (
    <Card
      hoverable={!!props.onClick}
      onClick={props.onClick}
      role={props.onClick ? 'button' : undefined}
      tabIndex={props.onClick ? 0 : undefined}
      onKeyDown={(e) => e.key === 'Enter' && props.onClick?.()}
      style={{ height: '100%', borderColor: props.attention ? '#fbbf24' : undefined }}
    >
      <Flex justify="space-between" align="flex-start" gap={12}>
        <div>
          <Typography.Text type="secondary">{props.label}</Typography.Text>
          {props.value === undefined ? (
            <Skeleton.Input active size="small" style={{ display: 'block', marginTop: 8 }} />
          ) : (
            <Typography.Title level={2} style={{ margin: '4px 0 0' }}>
              {props.value}
            </Typography.Title>
          )}
          {props.hint && <Typography.Text type="secondary">{props.hint}</Typography.Text>}
        </div>
        <Flex
          align="center"
          justify="center"
          // Nhãn dài xuống dòng không được bóp ô biểu tượng
          style={{
            flexShrink: 0,
            width: 44,
            height: 44,
            borderRadius: 12,
            fontSize: 20,
            color,
            background,
          }}
        >
          {props.icon}
        </Flex>
      </Flex>
    </Card>
  );
}
