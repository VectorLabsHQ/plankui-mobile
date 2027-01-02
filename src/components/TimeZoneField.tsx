import { useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { FieldButton } from './FieldButton';
import { ListItem } from './List';
import { SearchField } from './SearchField';
import { Sheet } from './Sheet';
import { Text } from './Text';

/** One big city for each zone in common use. Pass your own list with `zones`. */
export const commonZones = [
  'Pacific/Honolulu', 'America/Anchorage', 'America/Los_Angeles', 'America/Denver', 'America/Phoenix', 'America/Chicago', 'America/Mexico_City', 'America/New_York', 'America/Toronto', 'America/Bogota', 'America/Lima', 'America/Halifax', 'America/Santiago', 'America/St_Johns', 'America/Sao_Paulo', 'America/Argentina/Buenos_Aires',
  'Atlantic/Azores', 'UTC', 'Europe/London', 'Europe/Lisbon', 'Europe/Dublin', 'Africa/Casablanca', 'Africa/Lagos', 'Europe/Madrid', 'Europe/Paris', 'Europe/Amsterdam', 'Europe/Berlin', 'Europe/Rome', 'Europe/Stockholm', 'Europe/Warsaw', 'Africa/Cairo', 'Africa/Johannesburg', 'Europe/Athens', 'Europe/Helsinki', 'Europe/Kyiv', 'Asia/Jerusalem', 'Europe/Istanbul', 'Africa/Nairobi', 'Asia/Riyadh', 'Europe/Moscow',
  'Asia/Tehran', 'Asia/Dubai', 'Asia/Kabul', 'Asia/Karachi', 'Asia/Kolkata', 'Asia/Kathmandu', 'Asia/Dhaka', 'Asia/Bangkok', 'Asia/Jakarta', 'Asia/Ho_Chi_Minh', 'Asia/Shanghai', 'Asia/Hong_Kong', 'Asia/Singapore', 'Asia/Manila', 'Australia/Perth', 'Asia/Seoul', 'Asia/Tokyo', 'Australia/Adelaide', 'Australia/Brisbane', 'Australia/Sydney', 'Pacific/Auckland',
];

/** Minutes a zone is ahead of UTC at a moment, or null when the phone does not know the zone. */
export function zoneMinutes(zone: string, at = new Date()): number | null {
  try {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(at).map((x) => [x.type, Number(x.value)])) as Record<string, number>;
    return Math.round((Date.UTC(p.year!, p.month! - 1, p.day!, p.hour! % 24, p.minute!) - Math.floor(at.getTime() / 60000) * 60000) / 60000);
  } catch {
    return null;
  }
}

/** 330 becomes "GMT+5:30". */
export function formatOffset(minutes: number) {
  const n = Math.abs(minutes);
  return `GMT${minutes < 0 ? '-' : '+'}${Math.floor(n / 60)}${n % 60 ? `:${String(n % 60).padStart(2, '0')}` : ''}`;
}

const city = (zone: string) => zone.split('/').pop()!.replace(/_/g, ' ');

export type TimeZoneFieldProps = {
  label?: string;
  /** An IANA name, such as "Europe/Lisbon". */
  value: string | null;
  onChange: (zone: string) => void;
  /** Zones on offer. Default commonZones. */
  zones?: string[];
  locale?: string;
  hint?: string;
  error?: string;
  disabled?: boolean;
};

/** Finds a time zone by city, region or offset, and says what time it is there. */
export function TimeZoneField({ label = 'Time zone', value, onChange, zones = commonZones, locale, hint, error, disabled }: TimeZoneFieldProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  // Empty until mounted, so a page drawn on a server never shows an old time.
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(id);
  }, []);
  const time = (zone: string) => { try { return now?.toLocaleTimeString(locale, { timeZone: zone, hour: 'numeric', minute: '2-digit' }); } catch { return undefined; } };
  const words = query.trim().toLowerCase().replace(/^utc(?=[+-])/, 'gmt');
  const rows = open
    ? zones.map((zone) => ({ zone, minutes: zoneMinutes(zone) }))
      .filter((r): r is { zone: string; minutes: number } => r.minutes !== null)
      .filter((r) => !words || `${r.zone.replace(/[_/]/g, ' ')} ${formatOffset(r.minutes)}`.toLowerCase().includes(words))
      .sort((a, b) => a.minutes - b.minutes || city(a.zone).localeCompare(city(b.zone)))
    : [];
  const there = value ? time(value) : undefined;
  const offset = value ? zoneMinutes(value) : null;
  return (
    <View>
      <FieldButton
        label={label}
        text={value ? `${city(value)}${offset === null ? '' : ` (${formatOffset(offset)})`}` : undefined}
        placeholder="Choose a time zone"
        open={open}
        onPress={() => { setQuery(''); setOpen(true); }}
        hint={hint ?? (there ? `It is ${there} there` : undefined)}
        error={error}
        disabled={disabled}
      />
      <Sheet open={open} onClose={() => setOpen(false)} title={label}>
        <View style={{ gap: 8, flexShrink: 1 }}>
          <SearchField value={query} onChangeText={setQuery} placeholder="City or GMT+2" autoCorrect={false} />
          <ScrollView style={{ marginHorizontal: -16, flexShrink: 1 }} keyboardShouldPersistTaps="handled" accessibilityRole="radiogroup">
            {rows.map((r) => (
              <ListItem key={r.zone} title={city(r.zone)} subtitle={formatOffset(r.minutes)} value={time(r.zone)} selected={r.zone === value} onPress={() => { onChange(r.zone); setOpen(false); }} />
            ))}
            {rows.length ? null : <Text tone="muted" center style={{ padding: 24 }}>No zone by that name. Try a bigger city nearby.</Text>}
          </ScrollView>
        </View>
      </Sheet>
    </View>
  );
}
