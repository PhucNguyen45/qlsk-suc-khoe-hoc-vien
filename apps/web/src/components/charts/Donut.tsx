import { Empty, Tooltip } from 'antd';

// Bảng màu phân loại đã kiểm tra (mù màu); số liệu luôn ghi ở chú giải
const MAU = ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac'];
const R = 60;
const CHU_VI = 2 * Math.PI * R;

export interface Phan {
  label: string;
  value: number;
}

/** Biểu đồ vành khuyên: tỷ trọng của vài nhóm, tổng ở giữa. Màu theo vị trí nhóm. */
export function Donut({ data, unit }: { data: Phan[]; unit: string }) {
  const tong = data.reduce((s, d) => s + d.value, 0);
  if (tong === 0) {
    return <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Chưa có số liệu" />;
  }
  const doan = data.map((d, i) => ({
    ...d,
    mau: MAU[i % MAU.length],
    dai: (d.value / tong) * CHU_VI,
    tu: (data.slice(0, i).reduce((s, x) => s + x.value, 0) / tong) * CHU_VI,
  }));
  return (
    <div className="donut">
      <svg viewBox="0 0 160 160" width="180" height="180" role="img" aria-label={`${tong} ${unit}`}>
        <g transform="rotate(-90 80 80)" fill="none" strokeWidth="22">
          {doan
            .filter((d) => d.value > 0)
            .map((d) => (
              <Tooltip key={d.label} title={`${d.label}: ${d.value} ${unit}`}>
                <circle
                  cx="80"
                  cy="80"
                  r={R}
                  stroke={d.mau}
                  // Chừa khe 2px giữa các phần
                  strokeDasharray={`${Math.max(d.dai - (d.value === tong ? 0 : 2), 1)} ${CHU_VI}`}
                  strokeDashoffset={-d.tu}
                />
              </Tooltip>
            ))}
        </g>
        <text x="80" y="80" textAnchor="middle" className="donut-tong">
          {tong}
        </text>
        <text x="80" y="98" textAnchor="middle" className="donut-donvi">
          {unit}
        </text>
      </svg>
      <ul className="donut-chu-giai">
        {doan.map((d) => (
          <li key={d.label}>
            <i style={{ background: d.mau }} />
            <span>{d.label}</span>
            <b>{d.value}</b>
          </li>
        ))}
      </ul>
    </div>
  );
}
