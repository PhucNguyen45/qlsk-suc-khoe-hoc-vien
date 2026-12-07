import { Tag, Typography } from 'antd';

/** Chỉ số khối cơ thể, tính để tham khảo; không lưu vào CSDL. */
export function Bmi({ chieuCao, canNang }: { chieuCao?: number | null; canNang?: number | null }) {
  if (!chieuCao || !canNang) return <Typography.Text type="secondary">—</Typography.Text>;
  const bmi = canNang / (chieuCao / 100) ** 2;
  // Ngưỡng của WHO cho người trưởng thành
  const [text, color] =
    bmi < 18.5
      ? ['Thiếu cân', 'orange']
      : bmi < 25
        ? ['Bình thường', 'green']
        : ['Thừa cân', 'red'];
  return (
    <>
      <Typography.Text strong style={{ marginRight: 8 }}>
        {bmi.toFixed(1)}
      </Typography.Text>
      <Tag color={color}>{text}</Tag>
    </>
  );
}
