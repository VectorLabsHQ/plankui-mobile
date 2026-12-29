import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { ScrollView, View } from 'react-native';
import { Button } from './Button';
import { Calendar } from './Calendar';
import { Chip } from './Chip';
import { FieldButton } from './FieldButton';
import { Sheet } from './Sheet';
import { Text } from './Text';

export type DateTimeFieldProps = {
  label: string;
  value: Date | null;
  onChange: (date: Date) => void;
  /** "date" leaves out the time and closes on a pick. Default datetime. */
  mode?: 'datetime' | 'date';
  /** Earliest moment that can be picked. */
  min?: Date;
  /** Latest moment that can be picked. */
  max?: Date;
  /** Minutes between the times on offer. Default 15. */
  step?: number;
  /** Language for dates and times. Default the device's. */
  locale?: string;
  placeholder?: string;
  hint?: string;
  error?: string;
  disabled?: boolean;
};

const SLOT = 88; // width of one time, so the row can start at the chosen one

/** The times on offer for a day, every `step` minutes, inside the limits. */
export function daySlots(day: Date, step: number, min?: Date, max?: Date): Date[] {
  const out: Date[] = [];
  for (let m = 0; m < 1440; m += step) {
    const d = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, m);
    if ((!min || d >= min) && (!max || d <= max)) out.push(d);
  }
  return out;
}

/** A date, or a date and time, picked in one sheet: a month on top and the day's times below it. */
export function DateTimeField({ label, value, onChange, mode = 'datetime', min, max, step = 15, locale, placeholder = mode === 'date' ? 'Choose a date' : 'Choose a date and time', hint, error, disabled }: DateTimeFieldProps) {
  const [open, setOpen] = useState(false);
  const [day, setDay] = useState<Date | null>(null);
  const [time, setTime] = useState<number | null>(null); // minutes since midnight
  const row = useRef<ComponentRef<typeof ScrollView>>(null);
  const withTime = mode === 'datetime';
  const mins = (d: Date) => d.getHours() * 60 + d.getMinutes();
  const clock = (d: Date) => d.toLocaleTimeString(locale, { hour: 'numeric', minute: '2-digit' });
  const slots = day && withTime ? daySlots(day, step, min, max) : [];
  const chosen = slots.find((s) => mins(s) === time);
  // Start the row at the chosen time, or at nine in the morning.
  const start = Math.max(0, slots.findIndex((s) => mins(s) >= (time ?? 540)));
  const dayKey = day?.getTime();
  useEffect(() => {
    if (!open || dayKey === undefined) return;
    const id = setTimeout(() => row.current?.scrollTo({ x: start * (SLOT + 8), animated: false }), 0);
    return () => clearTimeout(id);
  }, [open, dayKey]); // eslint-disable-line react-hooks/exhaustive-deps -- a tap on a time must not move the row

  const show = () => {
    setDay(value);
    setTime(value ? mins(value) : null);
    setOpen(true);
  };
  const pick = (d: Date) => {
    if (withTime) return setDay(d);
    onChange(d);
    setOpen(false);
  };
  const text = value ? value.toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' }) + (withTime ? `, ${clock(value)}` : '') : undefined;
  return (
    <View>
      <FieldButton label={label} text={text} placeholder={placeholder} open={open} onPress={show} hint={hint} error={error} disabled={disabled} />
      <Sheet open={open} onClose={() => setOpen(false)} title={label}>
        <ScrollView style={{ flexShrink: 1 }} contentContainerStyle={{ gap: 16 }}>
          <Calendar value={day} onChange={pick} min={min} max={max} locale={locale} />
          {withTime && day ? (
            slots.length ? (
              <ScrollView ref={row} horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -16 }} contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 8, gap: 8 }} accessibilityLabel="Time">
                {slots.map((s) => (
                  <View key={s.getTime()} style={{ width: SLOT, alignItems: 'center' }}>
                    <Chip label={clock(s)} selected={s === chosen} onPress={() => setTime(mins(s))} />
                  </View>
                ))}
              </ScrollView>
            ) : <Text tone="muted" center>No times left on this day.</Text>
          ) : null}
        </ScrollView>
        {withTime ? (
          <Button block style={{ marginTop: 16 }} disabled={!chosen} onPress={() => { if (chosen) onChange(chosen); setOpen(false); }}>
            {chosen ? `Set ${chosen.toLocaleDateString(locale, { day: 'numeric', month: 'short' })}, ${clock(chosen)}` : day ? 'Choose a time' : 'Choose a day'}
          </Button>
        ) : null}
      </Sheet>
    </View>
  );
}
