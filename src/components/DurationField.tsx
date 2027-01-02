import { useState } from 'react';
import { View } from 'react-native';
import { Chip, ChipRow } from './Chip';
import { TextField, type TextFieldProps } from './TextField';

/** Reads "1h 30m", "1:30", "1.5h", "90 min" or "90" as minutes. Null when it makes no sense. */
export function parseDuration(text: string): number | null {
  const t = text.trim().toLowerCase().replace(',', '.');
  if (!t) return null;
  const clock = /^(\d+):([0-5]?\d)$/.exec(t);
  if (clock) return Number(clock[1]) * 60 + Number(clock[2]);
  if (/^\d+(\.\d+)?$/.test(t)) return Math.round(Number(t));
  const m = /^(?:(\d+(?:\.\d+)?)\s*(?:h|hr|hrs|hour|hours))?\s*(?:(\d+(?:\.\d+)?)\s*(?:m|min|mins|minute|minutes)?)?$/.exec(t);
  if (!m || (!m[1] && !m[2])) return null;
  return Math.round(Number(m[1] ?? 0) * 60 + Number(m[2] ?? 0));
}

/** 90 becomes "1h 30m". */
export function formatDuration(minutes: number) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return [h && `${h}h`, (m || !h) && `${m}m`].filter(Boolean).join(' ');
}

export type DurationFieldProps = Omit<TextFieldProps, 'value' | 'defaultValue' | 'onChange' | 'onChangeText' | 'counter' | 'maxLength'> & {
  /** Minutes. */
  value: number | null;
  onChange: (minutes: number | null) => void;
  /** Lengths offered under the field, in minutes. */
  presets?: number[];
  min?: number;
  max?: number;
};

/** A length of time, typed the way people say it: 1h 30m, 1:30 or 90. It is tidied up when they leave the field. */
export function DurationField({ value, onChange, presets, min = 0, max = Infinity, error, hint = 'Such as 1h 30m, 1:30 or 90', onBlur, ...rest }: DurationFieldProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const [wrong, setWrong] = useState(false);
  const set = (n: number | null) => {
    setDraft(null);
    setWrong(false);
    const next = n === null ? null : Math.min(max, Math.max(min, n));
    if (next !== value) onChange(next);
  };
  const settle = () => {
    if (draft === null) return;
    const n = parseDuration(draft);
    if (n === null && draft.trim()) setWrong(true);
    else set(n);
  };
  return (
    <View style={{ gap: 8 }}>
      <TextField
        placeholder="1h 30m"
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="done"
        {...rest}
        hint={hint}
        error={error ?? (wrong ? 'Write a length of time, such as 1h 30m.' : undefined)}
        value={draft ?? (value === null ? '' : formatDuration(value))}
        onChangeText={(text) => { setDraft(text); setWrong(false); }}
        onBlur={(e) => { settle(); onBlur?.(e); }}
      />
      {presets ? <ChipRow>{presets.map((p) => <Chip key={p} label={formatDuration(p)} selected={draft === null && value === p} onPress={() => set(p)} />)}</ChipRow> : null}
    </View>
  );
}
