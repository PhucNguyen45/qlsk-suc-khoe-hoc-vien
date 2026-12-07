import { Empty, Tooltip } from 'antd';

export interface BarDatum {
  label: string;
  value: number;
}

/** Biểu đồ cột ngang cho một chuỗi số liệu; số đặt ở đầu cột, rê chuột xem chi tiết. */
export function BarList({ data, unit }: { data: BarDatum[]; unit: string }) {
  const max = Math.max(...data.map((d) => d.value), 0);
  if (max === 0) {
    return <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Chưa có số liệu" />;
  }
  return (
    <div className="bar-list" role="list">
      {data.map((d) => (
        <Tooltip key={d.label} title={`${d.label}: ${d.value} ${unit}`}>
          <div className="bar-row" role="listitem">
            <span className="bar-label">{d.label}</span>
            <div className="bar-track">
              <div className="bar" style={{ width: `calc((100% - 48px) * ${d.value / max})` }} />
              <span>{d.value}</span>
            </div>
          </div>
        </Tooltip>
      ))}
    </div>
  );
}
