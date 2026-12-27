import { useState } from 'react';
import { TextField, type TextFieldProps } from './TextField';
import { Text } from './Text';

export type MoneyFieldProps = Omit<TextFieldProps, 'value' | 'defaultValue' | 'onChange' | 'onChangeText' | 'keyboardType' | 'right' | 'counter' | 'maxLength'> & {
  /** Amount in the smallest unit, such as cents. null is an empty field. */
  value: number | null;
  onChange: (minor: number | null) => void;
  /** Shown at the end of the field. */
  currency?: string;
  /** Digits after the decimal point: 2 for dollars, 0 for yen. */
  decimals?: number;
};

const group = (whole: string) => whole.replace(/\B(?=(\d{3})+$)/g, ',');

/** What was typed, tidied, and its amount in the smallest unit. */
export function parseMoney(text: string, decimals = 2): { text: string; minor: number | null } {
  // Comma keypads have no point key, so a comma just typed at the end starts the decimals.
  const point = decimals > 0 && !text.includes('.') ? text.replace(/,$/, '.') : text;
  const cut = point.indexOf('.');
  const whole = (cut < 0 ? point : point.slice(0, cut)).replace(/\D/g, '').replace(/^0+(?=\d)/, '').slice(0, 12);
  const cents = cut < 0 ? '' : point.slice(cut + 1).replace(/\D/g, '').slice(0, decimals);
  const hasPoint = decimals > 0 && cut >= 0;
  if (!whole && !cents) return { text: hasPoint ? '0.' : '', minor: null };
  return { text: group(whole || '0') + (hasPoint ? `.${cents}` : ''), minor: Number((whole || '0') + cents.padEnd(decimals, '0')) };
}

/** An amount of money, kept in cents so sums stay exact. Groups thousands while you type. */
export function MoneyField({ value, onChange, currency = 'USD', decimals = 2, onBlur, ...rest }: MoneyFieldProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const shown = value === null ? '' : parseMoney((value / 10 ** decimals).toFixed(decimals), decimals).text;
  return (
    <TextField
      {...rest}
      value={draft ?? shown}
      onChangeText={(v) => {
        const next = parseMoney(v, decimals);
        setDraft(next.text);
        onChange(next.minor);
      }}
      onBlur={(e) => {
        setDraft(null);
        onBlur?.(e);
      }}
      keyboardType={decimals ? 'decimal-pad' : 'number-pad'}
      placeholder={decimals ? `0.${'0'.repeat(decimals)}` : '0'}
      right={<Text variant="subhead" tone="muted" style={{ paddingHorizontal: 8 }}>{currency}</Text>}
      inputStyle={{ fontVariant: ['tabular-nums'] }}
    />
  );
}
