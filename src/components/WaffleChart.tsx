import { View } from 'react-native';
import { useTheme } from '../theme';
import { Text } from './Text';

export type WaffleChartProps = {
  data: { label: string; value: number; color?: string }[];
  /** Total the squares stand for. Defaults to the sum of the values; set it higher to show what is left. */
  total?: number;
  format?: (n: number) => string;
};

/** Squares per part, out of 100, by largest remainder so they always add up. */
export function waffleCells(values: number[], total: number) {
  const exact = values.map((v) => (total ? (v / total) * 100 : 0));
  const cells = exact.map(Math.floor);
  const want = Math.round(exact.reduce((a, b) => a + b, 0));
  const order = exact.map((v, i) => [v - cells[i]!, i] as const).sort((a, b) => b[0] - a[0]);
  for (let k = 0; cells.reduce((a, b) => a + b, 0) < want; k++) cells[order[k % order.length]![1]]!++;
  return cells;
}

/** One hundred squares, so 12% is twelve of them. Easier to compare than a pie. */
export function WaffleChart({ data, total, format = (n) => n.toLocaleString() }: WaffleChartProps) {
  const t = useTheme();
  const palette = t.chart;
  const colour = (i: number) => data[i]?.color ?? palette[i % palette.length]!;
  const sum = total ?? data.reduce((a, d) => a + d.value, 0);
  const cells = waffleCells(data.map((d) => d.value), sum).flatMap((n, i) => Array<number>(n).fill(i));
  return (
    <View style={{ flexDirection: 'row', gap: 24, alignItems: 'center' }}>
      <View accessible accessibilityRole="image" accessibilityLabel={data.map((d) => `${d.label} ${format(d.value)}`).join(', ')} style={{ width: 136, gap: 4 }}>
        {Array.from({ length: 10 }, (_, row) => (
          <View key={row} style={{ flexDirection: 'row', gap: 4 }}>
            {Array.from({ length: 10 }, (_, col) => {
              const part = cells[row * 10 + col];
              return <View key={col} style={{ width: 10, height: 10, borderRadius: t.look.r(2), backgroundColor: part === undefined ? t.c.fill : colour(part) }} />;
            })}
          </View>
        ))}
      </View>
      <View style={{ flex: 1, gap: 8 }}>
        {data.map((d, i) => (
          <View key={d.label} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <View style={{ width: 8, height: 8, borderRadius: t.look.r(2), backgroundColor: colour(i) }} />
            <Text variant="subhead" tone="ink2" style={{ flex: 1 }} numberOfLines={1}>{d.label}</Text>
            <Text variant="subhead" weight="500" style={{ fontVariant: ['tabular-nums'] }}>{format(d.value)}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}
