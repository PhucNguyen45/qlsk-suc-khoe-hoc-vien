import { DatePicker } from 'antd';
import dayjs from 'dayjs';

/**
 * Bộ chọn ngày của Ant Design nhưng giá trị là chuỗi như input gốc:
 * "YYYY-MM-DD", hoặc "YYYY-MM-DDTHH:mm" khi showTime. Form.Item truyền value, onChange, id.
 */
export function DateInput(props: {
  id?: string;
  value?: string;
  onChange?: (value?: string) => void;
  showTime?: boolean;
}) {
  const format = props.showTime ? 'YYYY-MM-DDTHH:mm' : 'YYYY-MM-DD';
  return (
    <DatePicker
      id={props.id}
      style={{ width: '100%', minWidth: 190 }}
      format={props.showTime ? 'DD/MM/YYYY HH:mm' : 'DD/MM/YYYY'}
      placeholder={props.showTime ? 'Chọn ngày giờ' : 'Chọn ngày'}
      showTime={props.showTime ? { format: 'HH:mm', minuteStep: 5 } : false}
      value={props.value ? dayjs(props.value) : null}
      onChange={(d) => props.onChange?.(d ? d.format(format) : undefined)}
      // Enter để chốt ngày vừa gõ, không được gửi luôn cả form
      onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
    />
  );
}
