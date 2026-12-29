import { useState } from 'react';
import { Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
import { useTheme } from '../theme';
import { haptic } from '../haptics';
import { Glyph } from './Glyph';
import { Text } from './Text';

export type TableColumn<T> = {
  key: keyof T & string;
  label: string;
  /** Points. Default 112, and 144 for the first column. */
  width?: number;
  /** Lines figures up on the right. */
  align?: 'left' | 'right';
  format?: (value: T[keyof T], row: T) => string;
};
export type DataTableProps<T extends { id: string }> = {
  /** The first column stays in place while the others scroll sideways. */
  columns: TableColumn<T>[];
  rows: T[];
  label: string;
  onRowPress?: (row: T) => void;
  defaultSort?: { key: keyof T & string; down?: boolean };
};

/** Rows in order of one column: numbers and dates by size, text by the alphabet, empty cells always last. */
export function sortRows<T>(rows: T[], key: keyof T, down = false): T[] {
  const blank = (v: unknown) => v === undefined || v === null || v === '';
  const num = (v: unknown) => (v instanceof Date ? v.getTime() : typeof v === 'number' ? v : null);
  return rows.slice().sort((a, b) => {
    const x = a[key], y = b[key];
    if (blank(x) || blank(y)) return Number(blank(x)) - Number(blank(y));
    const m = num(x), n = num(y);
    const order = m !== null && n !== null ? m - n : String(x).localeCompare(String(y), undefined, { numeric: true });
    return down ? -order : order;
  });
}

/**
 * A table that fits a phone: the first column stays put and the rest scrolls sideways. Tap a heading to sort.
 * shortcut: draws every row at once, page the data past about 100 rows.
 */
export function DataTable<T extends { id: string }>({ columns, rows, label, onRowPress, defaultSort }: DataTableProps<T>) {
  const t = useTheme();
  const { fontScale } = useWindowDimensions();
  const [sort, setSort] = useState(defaultSort);
  const [down, setDown] = useState<string | null>(null);
  const height = Math.max(t.hit, Math.round(24 * fontScale) + 24); // both halves need the same height, also with large text
  const list = sort ? sortRows(rows, sort.key, sort.down) : rows;
  const [first, ...rest] = columns;
  if (!first) return null;

  const show = (c: TableColumn<T>, row: T) => {
    const v = row[c.key];
    return c.format ? c.format(v, row) : v === undefined || v === null ? '' : String(v);
  };
  const width = (c: TableColumn<T>) => c.width ?? (c === first ? 144 : 112);
  const cell = (c: TableColumn<T>) => ({ width: width(c), height, paddingHorizontal: 12, flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: c.align === 'right' ? ('flex-end' as const) : ('flex-start' as const), gap: 4 });
  const head = (c: TableColumn<T>) => {
    const on = sort?.key === c.key;
    return (
      <Pressable
        key={c.key}
        onPress={() => {
          haptic('select');
          setSort(!on ? { key: c.key } : sort.down ? undefined : { key: c.key, down: true });
        }}
        accessibilityRole="button"
        accessibilityLabel={`${c.label}, ${on ? (sort.down ? 'sorted, highest first' : 'sorted, lowest first') : 'not sorted'}`}
        accessibilityHint="Changes the order"
        style={cell(c)}
      >
        <Text variant="footnote" weight="600" tone={on ? 'ink' : 'muted'} numberOfLines={1} style={{ flexShrink: 1 }}>{c.label}</Text>
        {on ? <View style={{ transform: [{ rotate: sort.down ? '90deg' : '-90deg' }] }}><Glyph name="chevron-right" size={10} color={t.c.ink} /></View> : null}
      </Pressable>
    );
  };
  const line = (row: T) => ({ borderTopWidth: 0.5, borderColor: t.c.rule, flexDirection: 'row' as const, backgroundColor: down === row.id && onRowPress ? t.c.fill : 'transparent' });
  const press = (row: T) => ({ disabled: !onRowPress, onPress: () => { haptic('select'); onRowPress?.(row); }, onPressIn: () => setDown(row.id), onPressOut: () => setDown(null) });
  const text = (c: TableColumn<T>, row: T) => (
    <Text variant="subhead" weight={c === first ? '500' : '400'} tone={c === first ? 'ink' : 'ink2'} numberOfLines={1} style={c.align === 'right' ? { fontVariant: ['tabular-nums'] } : null}>{show(c, row)}</Text>
  );
  return (
    <View style={[t.look.card, { borderRadius: t.look.r(12) }]} accessibilityLabel={label}>
      <View style={{ borderRadius: t.look.r(12) - Number(t.look.card.borderWidth ?? 0), overflow: 'hidden', flexDirection: 'row' }}>
        <View style={{ borderRightWidth: rest.length ? 1 : 0, borderColor: t.c.rule }}>
          {head(first)}
          {list.map((row) => (
            // This half speaks for the whole row, so a screen reader hears each row once.
            <Pressable key={row.id} {...press(row)} accessibilityRole={onRowPress ? 'button' : 'text'} accessibilityLabel={columns.map((c) => (c === first ? show(c, row) : `${c.label} ${show(c, row)}`)).join(', ')} style={line(row)}>
              <View style={cell(first)}>{text(first, row)}</View>
            </Pressable>
          ))}
        </View>
        <ScrollView horizontal style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1 }}>
          <View style={{ flexGrow: 1 }}>
            <View style={{ flexDirection: 'row' }}>{rest.map(head)}</View>
            <View aria-hidden importantForAccessibility="no-hide-descendants">
              {list.map((row) => (
                <Pressable key={row.id} {...press(row)} focusable={false} tabIndex={-1} style={line(row)}>
                  {rest.map((c) => <View key={c.key} style={cell(c)}>{text(c, row)}</View>)}
                </Pressable>
              ))}
            </View>
          </View>
        </ScrollView>
      </View>
    </View>
  );
}
