import { Table, Typography, Alert } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useQuery } from '@tanstack/react-query';
import { api } from '../api/client';

// Bảng dữ liệu dùng chung. Dữ liệu chỉ đến từ API thật; khi chưa có backend sẽ báo lỗi kết nối.
export function QueryTable<T extends object>(props: {
  title: string;
  queryKey: string;
  path: string;
  columns: ColumnsType<T>;
  rowKey: keyof T & string | ((row: T) => string);
}) {
  const q = useQuery({ queryKey: [props.queryKey], queryFn: () => api<T[]>(props.path) });
  return (
    <>
      <Typography.Title level={3}>{props.title}</Typography.Title>
      {q.isError && <Alert type="error" message={(q.error as Error).message} showIcon />}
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
