import { DatePicker } from './DatePicker';

export default function DatePickerDemo() {
  return (
    <div style={{ width: '100%' }}>
      <DatePicker placeholder="Pick a launch date" defaultQuery="next fr" defaultOpen />
    </div>
  );
}
