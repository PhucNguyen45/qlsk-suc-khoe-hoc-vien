import { Alert, Button, Card, Empty, Flex, Input, Space, Table, Tooltip, Typography } from 'antd';
import { ReloadOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';
import { api } from '../api/client';
import { PageHeader } from './PageHeader';
import { coSapXep } from './sapXep';

const PAGE_SIZE = 20;

/**
 * Trang danh sách dùng chung: tiêu đề, nút thao tác, tìm kiếm, bộ lọc, bảng.
 * paged: endpoint phân trang ở máy chủ (?page&size). API không trả tổng số dòng,
 * nên trang đầy thì cho sang trang sau.
 */
export function QueryTable<T extends object>(props: {
  title: string;
  subtitle?: string;
  queryKey: string;
  path: string;
  columns: ColumnsType<T>;
  rowKey: (keyof T & string) | ((row: T) => string);
  toolbar?: ReactNode;
  paged?: boolean;
  /** Endpoint trả { tong } (nhận cùng ?q=): có thì hiện "Trang x/n". Chỉ dùng cùng paged. */
  countPath?: string;
  /** Có ô tìm kiếm: gửi ?q= lên máy chủ. Chỉ dùng cùng paged. */
  searchPlaceholder?: string;
  /** Bộ lọc đặt trên bảng; giá trị gửi lên máy chủ qua params. */
  filters?: ReactNode;
  params?: Record<string, string | undefined>;
  emptyText?: string;
}) {
  const [search, setSearch] = useState('');
  const dieuKien = new URLSearchParams();
  if (search) dieuKien.set('q', search);
  for (const [k, v] of Object.entries(props.params ?? {})) if (v) dieuKien.set(k, v);
  const filterKey = dieuKien.toString();

  // Bảng phân trang: máy chủ sắp trên toàn bộ dữ liệu, không chỉ trang đang xem
  const [sap, setSap] = useState<{ cot: string; chieu: 'asc' | 'desc' }>();

  // Đổi điều kiện lọc hoặc cách sắp thì quay về trang 1
  const khoaTrang = `${filterKey}|${sap?.cot}|${sap?.chieu}`;
  const [pageState, setPageState] = useState({ page: 1, khoaTrang });
  const page = pageState.khoaTrang === khoaTrang ? pageState.page : 1;
  const setPage = (next: number) => setPageState({ page: next, khoaTrang });

  const query = new URLSearchParams(
    props.paged ? { page: String(page), size: String(PAGE_SIZE) } : {},
  );
  dieuKien.forEach((v, k) => query.set(k, v));
  if (sap) {
    query.set('sap', sap.cot);
    query.set('chieu', sap.chieu);
  }
  const url = query.size ? `${props.path}?${query}` : props.path;

  const q = useQuery({
    queryKey: [props.queryKey, url],
    queryFn: () => api<T[]>(url),
    placeholderData: keepPreviousData,
  });
  const rows = q.data ?? [];

  const urlDem = filterKey ? `${props.countPath}?${filterKey}` : props.countPath;
  const dem = useQuery({
    queryKey: [props.queryKey, urlDem],
    queryFn: () => api<{ tong: number }>(urlDem!),
    enabled: !!props.countPath,
    placeholderData: keepPreviousData,
  });
  const soTrang = dem.data && Math.max(1, Math.ceil(dem.data.tong / PAGE_SIZE));

  const columns: ColumnsType<T> = props.paged
    ? props.columns.map((c) =>
        'dataIndex' in c && c.dataIndex
          ? {
              ...c,
              sorter: true,
              sortOrder:
                sap?.cot === c.dataIndex ? (sap.chieu === 'asc' ? 'ascend' : 'descend') : null,
            }
          : c,
      )
    : coSapXep(props.columns);

  return (
    <>
      <PageHeader title={props.title} subtitle={props.subtitle} extra={props.toolbar} />
      <Card styles={{ body: { padding: 16 } }}>
        <Flex justify="space-between" align="center" wrap gap={12} style={{ marginBottom: 12 }}>
          <Space wrap>
            {props.searchPlaceholder && (
              <Input.Search
                allowClear
                placeholder={props.searchPlaceholder}
                style={{ width: 280 }}
                onSearch={(v) => setSearch(v.trim())}
              />
            )}
            {props.filters}
          </Space>
          <Tooltip title="Tải lại">
            <Button
              aria-label="Tải lại"
              icon={<ReloadOutlined spin={q.isFetching} />}
              onClick={() => {
                q.refetch();
                if (props.countPath) dem.refetch();
              }}
            />
          </Tooltip>
        </Flex>
        {q.isError && (
          <Alert
            type="error"
            title={q.error.message}
            showIcon
            style={{ marginBottom: 12 }}
            action={<Button onClick={() => q.refetch()}>Thử lại</Button>}
          />
        )}
        <Table<T>
          rowKey={props.rowKey as string | ((row: T) => string)}
          columns={columns}
          onChange={(_, __, sorter, { action }) => {
            if (!props.paged || action !== 'sort') return;
            const s = Array.isArray(sorter) ? sorter[0] : sorter;
            setSap(
              s.order
                ? { cot: String(s.field), chieu: s.order === 'ascend' ? 'asc' : 'desc' }
                : undefined,
            );
          }}
          dataSource={rows}
          loading={q.isLoading}
          // Chỉ cuộn ngang khi màn hình hẹp; rộng hơn thì chữ tự xuống dòng
          scroll={{ x: 720 }}
          locale={{ emptyText: <Empty description={props.emptyText ?? 'Chưa có dữ liệu'} /> }}
          pagination={props.paged ? false : { pageSize: PAGE_SIZE, hideOnSinglePage: true }}
        />
        {props.paged && (
          <Flex justify="flex-end" align="center" gap={12} style={{ marginTop: 12 }}>
            <Button disabled={page === 1} onClick={() => setPage(page - 1)}>
              Trang trước
            </Button>
            <Typography.Text>
              Trang {page}
              {soTrang ? `/${soTrang}` : ''}
            </Typography.Text>
            <Button
              disabled={
                q.isPlaceholderData || (soTrang ? page >= soTrang : rows.length < PAGE_SIZE)
              }
              onClick={() => setPage(page + 1)}
            >
              Trang sau
            </Button>
          </Flex>
        )}
      </Card>
    </>
  );
}
