import { Table, Typography, Alert, Space } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useQuery } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { api } from '../api/client';

// Bảng dữ liệu dùng chung. Dữ liệu chỉ đến từ API thật; toolbar chứa nút thao tác của vai trò.
export function QueryTable<T extends object>(props: {
  title: string;
  queryKey: string;
  path: string;
  columns: ColumnsType<T>;
  rowKey: keyof T & string | ((row: T) => string);
  toolbar?: ReactNode;
}) {
  const q = useQuery({ queryKey: [props.queryKey], queryFn: () => api<T[]>(props.path) });
  return (
    <>
      <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 8 }} wrap>
        <Typography.Title level={3} style={{ margin: 0 }}>{props.title}</Typography.Title>
        {props.toolbar && <Space wrap>{props.toolbar}</Space>}
      </Space>
      {q.isError && <Alert type="error" message={(q.error as Error).message} showIcon style={{ marginBottom: 8 }} />}
      <Table<T>
        rowKey={props.rowKey as string | ((row: T) => string)}
        columns={props.columns}
        dataSource={q.data ?? []}
        loading={q.isLoading}
        pagination={{ pageSize: 20 }}
      />
    </>
  );
}
