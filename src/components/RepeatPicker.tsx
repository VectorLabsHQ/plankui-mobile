import { Pressable, View } from 'react-native';
import { useTheme } from '../theme';
import { haptic } from '../haptics';
import { DateTimeField } from './DateTimeField';
import { SegmentedControl } from './SegmentedControl';
import { Stepper } from './Stepper';
import { Text } from './Text';

export type Repeat = {
  every: number;
  unit: 'day' | 'week' | 'month' | 'year';
  /** For weeks: 0 is Sunday, 6 is Saturday. */
  days?: number[];
  /** Last day it may happen. */
  until?: Date;
  /** Or how many times it happens. */
  count?: number;
};

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const list = (a: string[]) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`);
const weekOrder = (d: number) => (d + 6) % 7;
const daysOf = (r: Repeat, start: Date) => [...(r.days?.length ? r.days : [start.getDay()])].sort((a, b) => weekOrder(a) - weekOrder(b));

/** The rule in words, such as 'Every 2 weeks on Monday and Thursday, 10 times'. */
export function describeRepeat(r: Repeat, start: Date, locale?: string) {
  const base = r.every === 1 ? `Every ${r.unit}` : `Every ${r.every} ${r.unit}s`;
  const on = r.unit === 'week' ? ` on ${list(daysOf(r, start).map((d) => DAYS[d]!))}`
    : r.unit === 'month' ? ` on day ${start.getDate()}`
    : r.unit === 'year' ? ` on ${start.toLocaleDateString(locale, { day: 'numeric', month: 'long' })}` : '';
  const end = r.until ? `, until ${r.until.toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' })}` : r.count ? `, ${r.count} ${r.count === 1 ? 'time' : 'times'}` : '';
  return base + on + end;
}

/** The next dates, counting the start when it fits. Months without the day (31 in April) are skipped, as calendars do. */
export function nextDates(r: Repeat, start: Date, max: number) {
  const out: Date[] = [];
  const every = Math.max(1, Math.floor(r.every));
  const limit = Math.min(max, r.count ?? Infinity);
  const last = r.until && new Date(r.until.getFullYear(), r.until.getMonth(), r.until.getDate(), 23, 59, 59);
  const make = (y: number, m: number, d: number) => new Date(y, m, d, start.getHours(), start.getMinutes());
  const y = start.getFullYear(), m = start.getMonth(), d = start.getDate();
  for (let i = 0; i < 5000 && out.length < limit; i++) {
    const step = i * every;
    const found = r.unit === 'day' ? [make(y, m, d + step)]
      : r.unit === 'week' ? daysOf(r, start).map((w) => make(y, m, d - weekOrder(start.getDay()) + step * 7 + weekOrder(w)))
      : [r.unit === 'month' ? make(y, m + step, d) : make(y + step, m, d)].filter((x) => x.getDate() === d);
    for (const x of found) {
      if (last && x > last) return out;
      if (x >= start && out.length < limit) out.push(x);
    }
  }
  return out;
}

/** The rule as an iCalendar RRULE, for calendar files and scheduling libraries. */
export function toRRule(r: Repeat, start: Date) {
  const p = (n: number) => String(n).padStart(2, '0');
  return [
    `FREQ=${{ day: 'DAILY', week: 'WEEKLY', month: 'MONTHLY', year: 'YEARLY' }[r.unit]}`,
    r.every > 1 && `INTERVAL=${r.every}`,
    r.unit === 'week' && `BYDAY=${daysOf(r, start).map((d) => DAYS[d]!.slice(0, 2).toUpperCase()).join(',')}`,
    r.until ? `UNTIL=${r.until.getFullYear()}${p(r.until.getMonth() + 1)}${p(r.until.getDate())}T235959` : r.count && `COUNT=${r.count}`,
  ].filter(Boolean).join(';');
}

export type RepeatPickerProps = {
  /** The first time it happens. Months and years follow its day. */
  start: Date;
  value: Repeat;
  onChange: (value: Repeat) => void;
  locale?: string;
};

const UNITS = ['day', 'week', 'month', 'year'] as const;

/** Sets how often something happens and when it stops, and says the rule back in words. */
export function RepeatPicker({ start, value, onChange, locale }: RepeatPickerProps) {
  const t = useTheme();
  const days = daysOf(value, start);
  const ends = value.until ? 1 : value.count ? 2 : 0;
  const soon = nextDates(value, start, 3);
  const row = { flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'space-between' as const, gap: 12, minHeight: t.hit };
  return (
    <View style={{ gap: 16 }}>
      <SegmentedControl options={['Days', 'Weeks', 'Months', 'Years']} value={UNITS.indexOf(value.unit)} onChange={(i) => onChange({ ...value, unit: UNITS[i]! })} accessibilityLabel="Unit" />
      <View style={row}>
        <Text>{value.every === 1 ? `Every ${value.unit}` : `Every ${value.every} ${value.unit}s`}</Text>
        <Stepper value={value.every} min={1} max={99} onChange={(every) => onChange({ ...value, every })} accessibilityLabel={`Every how many ${value.unit}s`} />
      </View>
      {value.unit === 'week' ? (
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          {[1, 2, 3, 4, 5, 6, 0].map((d) => {
            const on = days.includes(d);
            return (
              <Pressable
                key={d}
                accessibilityRole="checkbox"
                accessibilityLabel={DAYS[d]}
                aria-checked={on}
                hitSlop={4}
                onPress={() => {
                  const next = on ? days.filter((x) => x !== d) : [...days, d];
                  if (!next.length) return;
                  haptic('select');
                  onChange({ ...value, days: next });
                }}
                style={{ width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? t.c.accent : t.c.fill, ...(t.look.name === 'brutal' ? { borderWidth: 2, borderColor: t.c.ink } : null) }}
              >
                <Text variant="subhead" weight="600" style={{ color: on ? t.c.onAccent : t.c.ink2 }}>{DAYS[d]![0]}</Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}
      <View style={{ gap: 8 }}>
        <Text variant="footnote" tone="ink2" weight="500">Ends</Text>
        <SegmentedControl
          options={['Never', 'On a day', 'After']}
          value={ends}
          accessibilityLabel="Ends"
          onChange={(i) => onChange({ ...value, until: i === 1 ? new Date(start.getFullYear(), start.getMonth() + 3, start.getDate()) : undefined, count: i === 2 ? 10 : undefined })}
        />
      </View>
      {value.until ? <DateTimeField label="Last day" mode="date" value={value.until} min={start} locale={locale} onChange={(until) => onChange({ ...value, until })} /> : null}
      {!value.until && value.count ? (
        <View style={row}>
          <Text>{value.count === 1 ? '1 time' : `${value.count} times`}</Text>
          <Stepper value={value.count} min={1} max={999} onChange={(count) => onChange({ ...value, count })} accessibilityLabel="How many times" />
        </View>
      ) : null}
      <View accessibilityLiveRegion="polite" style={{ gap: 4, padding: 16, borderRadius: t.look.r(12), backgroundColor: t.c.fill }}>
        <Text variant="subhead" weight="600">{describeRepeat(value, start, locale)}</Text>
        <Text variant="footnote" tone="ink2">{soon.length ? `Next: ${soon.map((d) => d.toLocaleDateString(locale, { weekday: 'short', day: 'numeric', month: 'short' })).join(', ')}` : 'No dates fit this rule.'}</Text>
      </View>
    </View>
  );
}
