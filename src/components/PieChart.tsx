import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Path, Svg } from 'react-native-svg';
import { useTheme } from '../theme';
import { haptic } from '../haptics';
import { Text } from './Text';

export type PieSlice = { label: string; value: number; color?: string };
export type PieChartProps = {
  data: PieSlice[];
  size?: number;
  /** Hole in the middle as a share of the width, for a ring with the total inside. Default 0. */
  hole?: number;
  format?: (n: number) => string;
  /** Under the number in the middle of a ring. Default "Total". */
  totalLabel?: string;
};

/** One slice as an SVG path, from `a` to `b` in turns (0 is the top, clockwise). */
export function slicePath(a: number, b: number, r: number, inner: number) {
  // A whole circle has the same start and end, which draws nothing, so stop just short.
  const end = Math.min(b, a + 0.99999);
  const big = end - a > 0.5 ? 1 : 0;
  const p = (turn: number, rad: number) => `${(r + rad * Math.sin(turn * 2 * Math.PI)).toFixed(3)} ${(r - rad * Math.cos(turn * 2 * Math.PI)).toFixed(3)}`;
  return inner
    ? `M${p(a, r)}A${r} ${r} 0 ${big} 1 ${p(end, r)}L${p(end, inner)}A${inner} ${inner} 0 ${big} 0 ${p(a, inner)}Z`
    : `M${r} ${r}L${p(a, r)}A${r} ${r} 0 ${big} 1 ${p(end, r)}Z`;
}

/** Shares of a whole, for two to five parts. Tap a row to pick out its slice. Use BarList for more parts. */
export function PieChart({ data, size = 176, hole = 0, format = (n) => n.toLocaleString(), totalLabel = 'Total' }: PieChartProps) {
  const t = useTheme();
  const [at, setAt] = useState<number | null>(null);
  const items = data.filter((d) => d.value > 0);
  const total = items.reduce((n, d) => n + d.value, 0);
  const r = size / 2;
  let turn = 0;
  const slices = items.map((d, i) => {
    const from = turn;
    turn += d.value / total;
    return { ...d, from, to: turn, color: d.color ?? t.chart[i % t.chart.length]! };
  });
  const share = (v: number) => `${Math.round((v / total) * 100)}%`;
  const picked = at === null ? undefined : slices[at];
  if (!total) return <Text tone="muted" center>Nothing to show yet.</Text>;
  return (
    <View style={{ gap: 16 }}>
      <View style={{ alignSelf: 'center', width: size, height: size }} importantForAccessibility="no-hide-descendants" aria-hidden>
        <Svg width={size} height={size}>
          {slices.map((s, i) => <Path key={s.label} d={slicePath(s.from, s.to, r, r * hole)} fill={s.color} stroke={t.c.surface} strokeWidth={slices.length > 1 ? 2 : 0} opacity={at === null || at === i ? 1 : 0.35} onPress={() => setAt(at === i ? null : i)} />)}
        </Svg>
        {hole > 0.4 ? (
          <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}>
            <Text variant="title2" style={{ fontVariant: ['tabular-nums'] }}>{format(picked?.value ?? total)}</Text>
            <Text variant="footnote" tone="muted">{picked?.label ?? totalLabel}</Text>
          </View>
        ) : null}
      </View>
      <View>
        {slices.map((s, i) => (
          <Pressable key={s.label} onPress={() => { haptic('select'); setAt(at === i ? null : i); }} accessibilityRole="button" aria-selected={at === i} accessibilityLabel={`${s.label}, ${format(s.value)}, ${share(s.value)}`} style={{ minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={{ width: 12, height: 12, borderRadius: t.look.r(3), backgroundColor: s.color }} />
            <Text variant="subhead" weight={at === i ? '600' : '400'} style={{ flex: 1 }} numberOfLines={1}>{s.label}</Text>
            <Text variant="subhead" tone="muted" style={{ fontVariant: ['tabular-nums'] }}>{format(s.value)}</Text>
            <Text variant="subhead" weight="500" style={{ minWidth: 40, textAlign: 'right', fontVariant: ['tabular-nums'] }}>{share(s.value)}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
