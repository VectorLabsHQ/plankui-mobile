'use no memo'; // The pan responder reads live values from a ref.
import { useRef, useState } from 'react';
import { PanResponder, Platform, View } from 'react-native';
import { useTheme } from '../theme';
import { haptic } from '../haptics';
import { Text } from './Text';

export type RangeHistogramProps = {
  /** How many items fall in each equal step between min and max. */
  counts: number[];
  min: number;
  max: number;
  step?: number;
  value: [number, number];
  onChange: (range: [number, number]) => void;
  /** What the range filters, such as "Price per night". */
  label: string;
  format?: (n: number) => string;
};

/** A range filter that shows where the items are, so nobody picks an empty range by accident. */
export function RangeHistogram({ counts, min, max, step = 1, value, onChange, label, format = String }: RangeHistogramProps) {
  const t = useTheme();
  const [w, setW] = useState(0);
  const ref = useRef({ w, value, onChange, end: 0 as 0 | 1, x0: 0 });
  ref.current = { ...ref.current, w, value, onChange };
  const top = Math.max(1, ...counts);
  const at = (v: number) => (v - min) / (max - min || 1);
  const set = (end: 0 | 1, raw: number) => {
    const r = ref.current;
    const v = Math.min(end ? max : r.value[1] - step, Math.max(end ? r.value[0] + step : min, Math.round(raw / step) * step));
    if (v === r.value[end]) return;
    haptic('select');
    r.onChange(end ? [r.value[0], v] : [v, r.value[1]]);
  };
  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (e) => {
        const r = ref.current;
        r.x0 = e.nativeEvent.locationX;
        const v = min + (r.x0 / (r.w || 1)) * (max - min);
        r.end = Math.abs(v - r.value[0]) <= Math.abs(v - r.value[1]) ? 0 : 1; // the nearer handle follows the finger
        set(r.end, v);
      },
      onPanResponderMove: (_, g) => set(ref.current.end, min + ((ref.current.x0 + g.dx) / (ref.current.w || 1)) * (max - min)),
    }),
  ).current;
  const handle = (end: 0 | 1) => (
    <View
      {...((Platform.OS === 'web' ? { tabIndex: 0, onKeyDown: (e: { key: string; preventDefault: () => void }) => {
        const by = e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -step : e.key === 'ArrowRight' || e.key === 'ArrowUp' ? step : 0;
        if (by) { e.preventDefault(); set(end, value[end] + by); }
      } } : null) as object)}
      pointerEvents="none" // the track takes the touch, so its x is always measured from one place
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={`${label}, ${end ? 'highest' : 'lowest'}`}
      aria-valuemin={min} aria-valuemax={max} aria-valuenow={value[end]} aria-valuetext={format(value[end])}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => set(end, value[end] + (e.nativeEvent.actionName === 'increment' ? step : -step))}
      style={{ position: 'absolute', bottom: 0, left: `${at(value[end]) * 100}%`, marginLeft: -14, width: 28, height: 28, borderRadius: 14, backgroundColor: '#ffffff', boxShadow: '0 1px 2px rgba(0,0,0,0.2), 0 3px 8px rgba(0,0,0,0.15)', ...(t.look.name === 'brutal' ? { borderWidth: 2, borderColor: t.c.ink } : null) }}
    />
  );
  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
        <Text variant="subhead" weight="500">{label}</Text>
        <Text variant="subhead" tone="muted" style={{ fontVariant: ['tabular-nums'] }}>{`${format(value[0])} to ${format(value[1])}`}</Text>
      </View>
      <View style={{ paddingHorizontal: 16 }}>
        <View {...pan.panHandlers} onLayout={(e) => setW(e.nativeEvent.layout.width)} style={[{ height: 104 }, { touchAction: 'none', cursor: 'pointer', userSelect: 'none' } as object]}>
          <View pointerEvents="none" style={{ height: 88, flexDirection: 'row', alignItems: 'flex-end', gap: 2 }}>
            {counts.map((n, i) => {
              const mid = min + ((i + 0.5) / counts.length) * (max - min);
              return <View key={i} style={{ flex: 1, height: `${(n / top) * 100}%`, borderTopLeftRadius: t.look.r(2), borderTopRightRadius: t.look.r(2), backgroundColor: mid >= value[0] && mid <= value[1] ? t.c.accent : t.c.fill }} />;
            })}
          </View>
          <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom: 12, height: 4, borderRadius: t.look.r(2), backgroundColor: t.c.fill }}>
            <View style={{ position: 'absolute', height: 4, left: `${at(value[0]) * 100}%`, right: `${(1 - at(value[1])) * 100}%`, backgroundColor: t.c.accent }} />
          </View>
          {handle(0)}
          {handle(1)}
        </View>
      </View>
    </View>
  );
}
