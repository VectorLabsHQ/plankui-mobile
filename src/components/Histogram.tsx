import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { useTheme, withAlpha } from '../theme';
import { haptic } from '../haptics';
import { Text } from './Text';

export type HistogramBin = { from: number; to: number; count: number };

/** Sorts values into groups of the same width, with round numbers at the edges. */
export function histogramBins(values: number[], bins = 10): HistogramBin[] {
  const clean = values.filter(Number.isFinite);
  if (!clean.length) return [];
  const low = clean.reduce((a, b) => Math.min(a, b));
  const high = clean.reduce((a, b) => Math.max(a, b));
  const rough = (high - low) / Math.max(1, bins);
  const unit = 10 ** Math.floor(Math.log10(rough || 1));
  const width = low === high ? 1 : [1, 2, 2.5, 5, 10].map((n) => n * unit).find((n) => n >= rough * (1 - 1e-9))!;
  const first = Math.floor(low / width);
  // The highest value belongs to the last group, so a value on its upper edge opens no new one.
  const count = Math.max(1, Math.ceil(high / width - 1e-9) - first);
  const edge = (i: number) => Number(((first + i) * width).toPrecision(12));
  const out = Array.from({ length: count }, (_, i) => ({ from: edge(i), to: edge(i + 1), count: 0 }));
  for (const v of clean) out[Math.min(count - 1, Math.max(0, Math.floor(v / width + 1e-9) - first))]!.count++;
  return out;
}

export type HistogramProps = {
  /** Every value. The chart counts them for you. */
  values: number[];
  /** About how many bars. The chart picks a round width near it. Default 8. */
  bins?: number;
  height?: number;
  /** Formats the values under the bars. */
  format?: (n: number) => string;
  /** What is counted, such as "orders". Default "values". */
  unit?: string;
};

/** How values spread: how many fall into each range. Tap a bar to read it. */
export function Histogram({ values, bins = 8, height = 160, format = (n) => n.toLocaleString(), unit = 'values' }: HistogramProps) {
  const t = useTheme();
  const groups = histogramBins(values, bins);
  const tallest = groups.reduce((best, g, i) => (g.count > groups[best]!.count ? i : best), 0);
  const [at, setAt] = useState<number | null>(null);
  const sel = Math.min(at ?? tallest, groups.length - 1);
  const picked = groups[sel];
  if (!picked) return <Text tone="muted" center>No values to count yet.</Text>;
  const max = groups[tallest]!.count;
  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }} accessibilityLiveRegion="polite">
        <Text variant="title2" style={{ fontVariant: ['tabular-nums'] }}>{picked.count.toLocaleString()}</Text>
        <Text variant="subhead" tone="muted">{`${unit}, ${format(picked.from)} to ${format(picked.to)}`}</Text>
      </View>
      <View style={{ height, flexDirection: 'row', alignItems: 'flex-end', borderBottomWidth: 1, borderColor: t.c.rule2 }}>
        {groups.map((g, i) => (
          <Pressable key={g.from} onPress={() => { haptic('select'); setAt(i); }} accessibilityRole="button" aria-selected={i === sel} accessibilityLabel={`${format(g.from)} to ${format(g.to)}, ${g.count} ${unit}`} style={{ flex: 1, height: '100%', justifyContent: 'flex-end', paddingHorizontal: 1 }}>
            <View style={{ height: `${(g.count / max) * 100}%`, minHeight: g.count ? 2 : 0, borderTopLeftRadius: t.look.r(4), borderTopRightRadius: t.look.r(4), backgroundColor: i === sel ? t.c.accent : withAlpha(t.c.accent, 0.5), ...(t.look.name === 'brutal' && g.count ? { borderWidth: 2, borderBottomWidth: 0, borderColor: t.c.ink } : null) }} />
          </Pressable>
        ))}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }} importantForAccessibility="no-hide-descendants" aria-hidden>
        {[groups[0]!.from, groups[groups.length >> 1]!.from, groups[groups.length - 1]!.to].map((n, i) => <Text key={i} variant="caption" tone="muted" style={{ fontVariant: ['tabular-nums'] }}>{format(n)}</Text>)}
      </View>
    </View>
  );
}
