import { View } from 'react-native';
import { useTheme, withAlpha } from '../theme';
import { Text } from './Text';

export type BulletDatum = {
  label: string;
  value: number;
  target: number;
  /** Where poor ends and where fair ends. The rest is good. */
  bands?: [number, number];
  /** End of the scale. Default a little above everything. */
  max?: number;
  /** Less is better, such as costs. */
  invert?: boolean;
  format?: (n: number) => string;
};
export type BulletChartProps = { data: BulletDatum[]; /** What the mark across the bar is called. Default "Target". */ targetName?: string };

/** One line for each number: how far it is, the target as a mark, and what counts as poor, fair and good behind it. */
export function BulletChart({ data, targetName = 'Target' }: BulletChartProps) {
  const t = useTheme();
  const brutal = t.look.name === 'brutal';
  return (
    <View style={{ gap: 24 }}>
      {data.map((d) => {
        const show = d.format ?? ((n: number) => n.toLocaleString());
        const max = d.max ?? Math.max(d.value, d.target, ...(d.bands ?? []), 1) * 1.1;
        const at = (n: number) => `${Math.min(100, Math.max(0, (n / max) * 100))}%` as const;
        const met = d.invert ? d.value <= d.target : d.value >= d.target;
        const edges = [...(d.bands ?? []), max];
        return (
          <View key={d.label} accessible accessibilityRole="progressbar" accessibilityLabel={d.label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={Math.min(max, Math.max(0, d.value))} aria-valuetext={`${show(d.value)}, ${targetName.toLowerCase()} ${show(d.target)}, ${met ? 'met' : 'not met'}`} style={{ gap: 8 }}>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 12 }}>
              <Text variant="subhead" weight="500" style={{ flex: 1 }} numberOfLines={1}>{d.label}</Text>
              <Text variant="subhead" weight="600" style={{ fontVariant: ['tabular-nums'] }}>{show(d.value)}</Text>
            </View>
            <View style={{ height: 24, justifyContent: 'center' }}>
              <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, flexDirection: 'row', borderRadius: t.look.r(6), overflow: 'hidden', ...(brutal ? { borderWidth: 2, borderColor: t.c.ink } : null) }}>
                {edges.map((e, i) => <View key={i} style={{ width: at(e - (edges[i - 1] ?? 0)), backgroundColor: withAlpha(t.c.ink, [0.2, 0.12, 0.06][edges.length === 1 ? 2 : i]!) }} />)}
              </View>
              <View style={{ height: 8, width: at(d.value), backgroundColor: t.c.accent, borderTopRightRadius: t.look.r(4), borderBottomRightRadius: t.look.r(4) }} />
              <View style={{ position: 'absolute', left: at(d.target), marginLeft: -1.5, width: 3, top: 2, bottom: 2, borderRadius: 1.5, backgroundColor: t.c.ink }} />
            </View>
            <Text variant="footnote" tone="muted" style={{ fontVariant: ['tabular-nums'] }}>{`${targetName} ${show(d.target)}, ${met ? 'met' : 'not met'}`}</Text>
          </View>
        );
      })}
    </View>
  );
}
