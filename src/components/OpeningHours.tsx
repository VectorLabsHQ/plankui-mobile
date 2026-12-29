import { useState } from 'react';
import { View } from 'react-native';
import { Button } from './Button';
import { Card } from './Card';
import { Dialog } from './Dialog';
import { IconButton } from './IconButton';
import { Select } from './Select';
import { Switch } from './Switch';
import { Text } from './Text';

/** One stretch of time, in minutes after midnight. An end at or before the start runs into the next day. */
export type OpenRange = { from: number; to: number };
/** Seven days, Sunday first, as Date.getDay() counts. An empty day is closed. */
export type WeekHours = OpenRange[][];

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const ORDER = [1, 2, 3, 4, 5, 6, 0];
const DAY = 1440;
const long = (r: OpenRange) => (r.to > r.from ? r.to - r.from : r.to + DAY - r.from);

/** Whether the place is open at a moment, by that date's local clock. */
export function isOpen(hours: WeekHours, at: Date) {
  const now = at.getHours() * 60 + at.getMinutes(), day = at.getDay();
  return (hours[day] ?? []).some((r) => now >= r.from && now < r.from + long(r))
    || (hours[(day + 6) % 7] ?? []).some((r) => now + DAY < r.from + long(r));
}

/** Days whose hours run into each other, including past midnight into the next day. */
export function clashes(hours: WeekHours) {
  const all = hours.flatMap((ranges, day) => ranges.map((r) => ({ day, start: day * DAY + r.from, end: day * DAY + r.from + long(r) })));
  const bad = new Set<number>();
  for (const a of all) for (const b of all) {
    if (a === b) continue;
    // Saturday night can also meet Sunday morning, a week round.
    if ([0, 7 * DAY].some((w) => a.start < b.start + w && b.start + w < a.end) || a.start === b.start) bad.add(a.day);
  }
  return [...bad].sort((a, b) => a - b);
}

export type OpeningHoursProps = {
  value: WeekHours;
  onChange: (value: WeekHours) => void;
  /** Language for the times. Default the device's. */
  locale?: string;
};

/** Hours for each day of the week, with breaks, and a way to copy one day to the others. */
export function OpeningHours({ value, onChange, locale }: OpeningHoursProps) {
  const [copying, setCopying] = useState<number | null>(null);
  const bad = clashes(value);
  const clock = (m: number) => new Date(2027, 0, 1, 0, m % DAY).toLocaleTimeString(locale, { hour: 'numeric', minute: '2-digit' });
  // Times that are off the quarter hour stay on offer when they are already set.
  const times = (now: number) => [...new Set([...Array.from({ length: 96 }, (_, i) => i * 15), now])].sort((a, b) => a - b).map((m) => ({ value: `${m}`, label: clock(m) }));
  const set = (day: number, ranges: OpenRange[]) => onChange(Array.from({ length: 7 }, (_, i) => (i === day ? ranges : value[i] ?? [])));
  const copy = (to: number[]) => {
    const from = value[copying!] ?? [];
    onChange(Array.from({ length: 7 }, (_, i) => (to.includes(i) ? from.map((r) => ({ ...r })) : value[i] ?? [])));
  };
  return (
    <View style={{ gap: 12 }}>
      {ORDER.map((day) => {
        const ranges = value[day] ?? [];
        const name = DAYS[day]!;
        const last = ranges[ranges.length - 1];
        return (
          <Card key={day} style={{ gap: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
              <Text variant="headline">{name}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                {last ? null : <Text variant="subhead" tone="muted">Closed</Text>}
                <Switch value={ranges.length > 0} accessibilityLabel={`Open on ${name}`} onValueChange={(on) => set(day, on ? [{ from: 540, to: 1020 }] : [])} />
              </View>
            </View>
            {ranges.map((r, i) => {
              const change = (next: Partial<OpenRange>) => set(day, ranges.map((x, j) => (j === i ? { ...x, ...next } : x)));
              return (
                <View key={i} style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8 }}>
                  <View style={{ flex: 1 }}><Select label="Opens" value={`${r.from}`} options={times(r.from)} onChange={(v) => change({ from: Number(v) })} /></View>
                  <View style={{ flex: 1 }}><Select label={r.to <= r.from ? 'Closes next day' : 'Closes'} value={`${r.to}`} options={times(r.to)} onChange={(v) => change({ to: Number(v) })} /></View>
                  {ranges.length > 1 ? <IconButton icon="x" variant="plain" accessibilityLabel={`Remove ${name} hours ${i + 1}`} onPress={() => set(day, ranges.filter((_, j) => j !== i))} /> : null}
                </View>
              );
            })}
            {bad.includes(day) ? <Text variant="footnote" tone="danger" accessibilityLiveRegion="polite">These hours overlap.</Text> : null}
            {last ? (
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <Button size="sm" variant="tinted" disabled={ranges.length > 3 || last.to <= last.from || last.to > DAY - 120} accessibilityLabel={`Add a break on ${name}`} onPress={() => set(day, [...ranges, { from: last.to + 60, to: Math.min(last.to + 240, DAY - 1) }])}>Add a break</Button>
                <Button size="sm" variant="plain" accessibilityLabel={`Copy ${name} to other days`} onPress={() => setCopying(day)}>Copy to</Button>
              </View>
            ) : null}
          </Card>
        );
      })}
      <Dialog
        open={copying !== null}
        onClose={() => setCopying(null)}
        title={copying === null ? '' : `Copy ${DAYS[copying]} to`}
        buttons={[
          { label: 'Monday to Friday', onPress: () => copy([1, 2, 3, 4, 5]) },
          { label: 'The weekend', onPress: () => copy([6, 0]) },
          { label: 'Every day', onPress: () => copy(ORDER) },
          { label: 'Cancel', style: 'cancel' },
        ]}
      />
    </View>
  );
}
