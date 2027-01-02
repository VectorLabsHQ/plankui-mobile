import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { Button } from './Button';
import { ChoiceGrid } from './ChoiceGrid';
import { FieldButton } from './FieldButton';
import { SegmentedControl } from './SegmentedControl';
import { Sheet } from './Sheet';
import { Text } from './Text';

export type TimeFieldProps = {
  label: string;
  /** Minutes since midnight: 570 is 09:30. */
  value: number | null;
  onChange: (minutes: number) => void;
  /** Minutes between the choices. Default 5. */
  step?: number;
  /** Earliest and latest time, in minutes since midnight. */
  min?: number;
  max?: number;
  /** Force a 12 or 24 hour clock. Default the device's. */
  hours?: 12 | 24;
  locale?: string;
  placeholder?: string;
  hint?: string;
  error?: string;
  disabled?: boolean;
};

const at = (m: number) => new Date(2027, 0, 4, 0, m);
const two = (n: number) => String(n).padStart(2, '0');

/** 570 as "09:30" or "9:30 AM". */
export function formatTime(minutes: number, hours: 12 | 24) {
  const h = Math.floor(minutes / 60);
  const m = two(minutes % 60);
  return hours === 24 ? `${two(h)}:${m}` : `${h % 12 || 12}:${m} ${h < 12 ? 'AM' : 'PM'}`;
}

/** A time of day in two taps: the hour, then the minutes. */
export function TimeField({ label, value, onChange, step = 5, min = 0, max = 1439, hours, locale, placeholder = 'Choose a time', hint, error, disabled }: TimeFieldProps) {
  const [open, setOpen] = useState(false);
  const [hour, setHour] = useState<number | null>(null);
  const [minute, setMinute] = useState<number | null>(null);
  const [pm, setPm] = useState(0);
  const clock = hours ?? (/\b13\b|١٣/.test(at(780).toLocaleTimeString(locale, { hour: 'numeric' })) ? 24 : 12);
  const show = () => {
    setHour(value === null ? null : Math.floor(value / 60));
    setMinute(value === null ? null : value % 60);
    setPm(value !== null && value >= 720 ? 1 : 0);
    setOpen(true);
  };
  const fits = (n: number) => n >= min && n <= max;
  const first = clock === 12 ? pm * 12 : 0;
  const all = Array.from({ length: clock }, (_, i) => first + i);
  const minutes = Array.from({ length: Math.ceil(60 / step) }, (_, i) => i * step);
  const picked = hour === null || minute === null ? null : hour * 60 + minute;
  const ready = picked !== null && fits(picked);
  return (
    <View>
      <FieldButton label={label} text={value === null ? undefined : formatTime(value, clock)} placeholder={placeholder} open={open} onPress={show} hint={hint} error={error} disabled={disabled} />
      <Sheet open={open} onClose={() => setOpen(false)} title={label}>
        <ScrollView style={{ flexShrink: 1 }} contentContainerStyle={{ gap: 16 }}>
          {clock === 12 ? (
            <SegmentedControl options={['AM', 'PM']} value={pm} onChange={(i) => { setPm(i); setHour((h) => (h === null ? null : (h % 12) + i * 12)); }} accessibilityLabel="Half of the day" />
          ) : null}
          <View style={{ gap: 8 }}>
            <Text variant="footnote" tone="ink2" weight="500">Hour</Text>
            <ChoiceGrid label="Hour" columns={6} value={hour} onChange={setHour} cells={all.map((h) => ({ value: h, label: clock === 24 ? two(h) : String(h % 12 || 12), disabled: !minutes.some((m) => fits(h * 60 + m)) }))} />
          </View>
          <View style={{ gap: 8 }}>
            <Text variant="footnote" tone="ink2" weight="500">Minutes</Text>
            <ChoiceGrid label="Minutes" columns={minutes.length > 6 ? 6 : minutes.length} value={minute} onChange={setMinute} cells={minutes.map((m) => ({ value: m, label: two(m), disabled: hour !== null && !fits(hour * 60 + m) }))} />
          </View>
        </ScrollView>
        <Button block style={{ marginTop: 16 }} disabled={!ready} onPress={() => { onChange(picked!); setOpen(false); }}>
          {ready ? `Set ${formatTime(picked, clock)}` : hour === null ? 'Choose an hour' : 'Choose the minutes'}
        </Button>
      </Sheet>
    </View>
  );
}
