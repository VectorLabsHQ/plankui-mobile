'use no memo'; // Animated values are mutated outside render; React Compiler memoisation freezes them.
import { useRef, useState, type ReactNode } from 'react';
import { Animated, PanResponder, Platform, View } from 'react-native';
import { useTheme } from '../theme';
import { haptic } from '../haptics';
import { Glyph } from './Glyph';

export type SortableListProps<T extends { id: string }> = {
  items: T[];
  /** Called with the items in their new order when one is dropped. */
  onReorder: (items: T[]) => void;
  /** The content of a row; the drag handle is added for you. */
  children: (item: T) => ReactNode;
  /** The name of a row, read out by screen readers. */
  itemLabel: (item: T) => string;
  label: string;
};

const GAP = 8;

/** Moves one entry of a list from one place to another. */
export function moveItem<T>(list: T[], from: number, to: number) {
  const next = list.slice();
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}

/** Where a row dragged by dy lands: it takes a neighbour's place once it covers half of it. */
export function dropIndex(heights: number[], from: number, dy: number, gap = GAP) {
  let to = from;
  let left = Math.abs(dy);
  const step = dy > 0 ? 1 : -1;
  while (to + step >= 0 && to + step < heights.length && left > (heights[to + step]! + gap) / 2) {
    left -= heights[to + step]! + gap;
    to += step;
  }
  return to;
}

/** Rows people put in order by dragging the handle. Screen readers get Move up and Move down; keyboards use the arrows. */
export function SortableList<T extends { id: string }>({ items, onReorder, children, itemLabel, label }: SortableListProps<T>) {
  const [drag, setDrag] = useState<{ from: number; to: number } | null>(null);
  const heights = useRef<Record<string, number>>({});
  const dy = useRef(new Animated.Value(0)).current;
  const move = (from: number, to: number) => {
    if (to < 0 || to >= items.length || to === from) return;
    haptic('select');
    onReorder(moveItem(items, from, to));
  };
  const list = items.map((x) => heights.current[x.id] ?? 0);
  return (
    <View accessibilityRole="list" accessibilityLabel={label} style={{ gap: GAP }}>
      {items.map((item, i) => {
        const held = drag?.from === i;
        // Rows between the start and the landing place step aside by the height of the held row.
        const shift = drag && !held ? (i > drag.from && i <= drag.to ? -1 : i < drag.from && i >= drag.to ? 1 : 0) * (list[drag.from]! + GAP) : 0;
        return (
          <Animated.View
            key={item.id}
            onLayout={(e) => (heights.current[item.id] = e.nativeEvent.layout.height)}
            style={{ zIndex: held ? 1 : 0, transform: [{ translateY: held ? dy : shift }] }}
          >
            <Row
              held={held}
              name={itemLabel(item)}
              place={`${i + 1} of ${items.length}`}
              onStart={() => { haptic('tap'); dy.setValue(0); setDrag({ from: i, to: i }); }}
              onMove={(d) => { dy.setValue(d); setDrag({ from: i, to: dropIndex(list, i, d) }); }}
              onEnd={(d) => { setDrag(null); dy.setValue(0); move(i, dropIndex(list, i, d)); }}
              onStep={(s) => move(i, i + s)}
            >
              {children(item)}
            </Row>
          </Animated.View>
        );
      })}
    </View>
  );
}

type RowProps = { held: boolean; name: string; place: string; children: ReactNode; onStart: () => void; onMove: (dy: number) => void; onEnd: (dy: number) => void; onStep: (by: 1 | -1) => void };

function Row({ held, name, place, children, ...on }: RowProps) {
  const t = useTheme();
  const ref = useRef(on);
  ref.current = on;
  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => ref.current.onStart(),
      onPanResponderMove: (_, g) => ref.current.onMove(g.dy),
      onPanResponderRelease: (_, g) => ref.current.onEnd(g.dy),
      onPanResponderTerminate: () => ref.current.onEnd(0),
    }),
  ).current;
  const keys = Platform.OS === 'web' ? {
    tabIndex: 0,
    onKeyDown: (e: { key: string; preventDefault: () => void }) => {
      const by = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0;
      if (by) { e.preventDefault(); on.onStep(by); }
    },
  } : null;
  return (
    <View style={[t.look.card, { flexDirection: 'row', alignItems: 'center', borderRadius: t.look.r(12), paddingRight: 16 }, held ? { backgroundColor: t.c.surface, borderWidth: Math.max(1, Number(t.look.card.borderWidth ?? 0)), borderColor: t.c.accent } : null]}>
      <View
        {...pan.panHandlers}
        {...(keys as object)}
        accessible
        accessibilityRole="button"
        accessibilityLabel={`Move ${name}, ${place}`}
        accessibilityActions={[{ name: 'up', label: 'Move up' }, { name: 'down', label: 'Move down' }]}
        onAccessibilityAction={(e) => on.onStep(e.nativeEvent.actionName === 'up' ? -1 : 1)}
        style={[{ width: 48, minHeight: 48, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' }, { cursor: held ? 'grabbing' : 'grab', touchAction: 'none', userSelect: 'none' } as object]}
      >
        <Glyph name="menu" size={16} color={t.c.muted} />
      </View>
      <View style={{ flex: 1, minWidth: 0, paddingVertical: 12 }}>{children}</View>
    </View>
  );
}
