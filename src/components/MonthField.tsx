import { useState } from 'react';
import { View } from 'react-native';
import { ChoiceGrid } from './ChoiceGrid';
import { FieldButton } from './FieldButton';
import { IconButton } from './IconButton';
import { Sheet } from './Sheet';
import { Text } from './Text';

export type MonthFieldProps = {
  label: string;
  /** "2027-01". */
  value: string | null;
  onChange: (month: string) => void;
  /** Earliest and latest month, such as "2026-04". */
  min?: string;
  max?: string;
  locale?: string;
  placeholder?: string;
  hint?: string;
  error?: string;
  disabled?: boolean;
};

const key = (y: number, m: number) => `${y}-${String(m + 1).padStart(2, '0')}`;

/** A month and year, for reports, card dates and billing periods. */
export function MonthField({ label, value, onChange, min, max, locale, placeholder = 'Choose a month', hint, error, disabled }: MonthFieldProps) {
  const [open, setOpen] = useState(false);
  const [year, setYear] = useState(0);
  const name = (v: string, month: 'long' | 'short', withYear: boolean) => new Date(Number(v.slice(0, 4)), Number(v.slice(5)) - 1, 1).toLocaleDateString(locale, { month, ...(withYear ? { year: 'numeric' as const } : null) });
  const show = () => {
    // Start at the chosen year, or at this one when the limits allow it.
    const now = new Date().getFullYear();
    setYear(value ? Number(value.slice(0, 4)) : Math.min(max ? Number(max.slice(0, 4)) : now, Math.max(min ? Number(min.slice(0, 4)) : now, now)));
    setOpen(true);
  };
  const fits = (k: string) => (!min || k >= min) && (!max || k <= max);
  return (
    <View>
      <FieldButton label={label} text={value ? name(value, 'long', true) : undefined} placeholder={placeholder} open={open} onPress={show} hint={hint} error={error} disabled={disabled} />
      <Sheet open={open} onClose={() => setOpen(false)} title={label}>
        <View style={{ gap: 16 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <IconButton icon="chevron-left" variant="plain" accessibilityLabel="Year before" disabled={!fits(key(year - 1, 11))} onPress={() => setYear(year - 1)} />
            <Text variant="headline" center accessibilityLiveRegion="polite" style={{ flex: 1, fontVariant: ['tabular-nums'] }}>{year}</Text>
            <IconButton icon="chevron-right" variant="plain" accessibilityLabel="Year after" disabled={!fits(key(year + 1, 0))} onPress={() => setYear(year + 1)} />
          </View>
          <ChoiceGrid
            label={`Month in ${year}`}
            columns={3}
            value={value}
            onChange={(k) => { onChange(k); setOpen(false); }}
            cells={Array.from({ length: 12 }, (_, m) => key(year, m)).map((k) => ({ value: k, label: name(k, 'short', false), spoken: name(k, 'long', true), disabled: !fits(k) }))}
          />
        </View>
      </Sheet>
    </View>
  );
}
