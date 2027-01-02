import { Pressable, View } from 'react-native';
import { useTheme } from '../theme';
import { haptic } from '../haptics';
import { Text } from './Text';

type Cell<T> = { value: T; label: string; /** Read instead of the label. */ spoken?: string; disabled?: boolean };
type Props<T> = { label: string; cells: Cell<T>[]; value: T | null; onChange: (value: T) => void; columns: number };

/** Short choices in even rows: hours, months and survey numbers share it. */
export function ChoiceGrid<T extends string | number>({ label, cells, value, onChange, columns }: Props<T>) {
  const t = useTheme();
  const rows = Array.from({ length: Math.ceil(cells.length / columns) }, (_, r) => cells.slice(r * columns, (r + 1) * columns));
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={{ gap: 8 }}>
      {rows.map((row, r) => (
        <View key={r} style={{ flexDirection: 'row', gap: 8 }}>
          {row.map((c) => {
            const on = c.value === value;
            return (
              <Pressable
                key={c.value}
                disabled={c.disabled}
                onPress={() => { haptic('select'); onChange(c.value); }}
                accessibilityRole="radio"
                aria-checked={on}
                accessibilityLabel={c.spoken ?? c.label}
                android_ripple={{ color: t.wash(t.c.ink) }}
                style={({ pressed }) => ({
                  flex: 1,
                  height: t.hit,
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                  ...(t.look.field),
                  borderRadius: t.look.r(8),
                  ...(on ? { backgroundColor: t.c.accent, borderColor: t.look.name === 'brutal' ? t.c.ink : t.c.accent } : null),
                  opacity: c.disabled ? 0.4 : pressed && t.os !== 'android' ? 0.7 : 1,
                })}
              >
                <Text variant="subhead" weight="500" numberOfLines={1} style={{ color: on ? t.c.onAccent : t.c.ink, fontVariant: ['tabular-nums'] }}>{c.label}</Text>
              </Pressable>
            );
          })}
          {Array.from({ length: columns - row.length }, (_, i) => <View key={`gap${i}`} style={{ flex: 1 }} />)}
        </View>
      ))}
    </View>
  );
}
