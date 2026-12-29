import { useState } from 'react';
import { View } from 'react-native';
import { Badge } from './Badge';
import { Chip } from './Chip';
import { Sheet } from './Sheet';

export type OverflowRowProps = {
  items: string[];
  /** Names the list, and titles the sheet that shows all of it. */
  label: string;
  /** Makes each item a chip to press. */
  onPress?: (item: string) => void;
};

const GAP = 8;
const MORE = 48; // room for "+99"

/** How many of `widths` fit in `room`, leaving space for the counter when some do not. */
export function countThatFit(widths: number[], room: number, gap: number, more: number) {
  const total = widths.reduce((n, w) => n + w, 0) + gap * Math.max(0, widths.length - 1);
  if (total <= room) return widths.length;
  let used = more, n = 0;
  while (n < widths.length && used + widths[n]! + gap <= room) used += widths[n++]! + gap;
  return n;
}

/** Tags or people on one line. The ones that do not fit sit behind a +3 that opens the whole list. */
export function OverflowRow({ items, label, onPress }: OverflowRowProps) {
  const [room, setRoom] = useState(0);
  const [widths, setWidths] = useState<Record<string, number>>({});
  const [open, setOpen] = useState(false);
  const known = items.map((i) => widths[i]);
  const measured = room > 0 && known.every((w) => w !== undefined);
  const fit = measured ? countThatFit(known as number[], room, GAP, MORE) : 0;
  const one = (i: string, inSheet?: boolean) => (onPress ? <Chip label={i} onPress={() => { if (inSheet) setOpen(false); onPress(i); }} /> : <Badge tone="neutral">{i}</Badge>);
  return (
    <View onLayout={(e) => setRoom(e.nativeEvent.layout.width)} accessibilityLabel={label}>
      {/* A hidden copy to measure: text width depends on the font and the reader's text size. */}
      <View style={{ position: 'absolute', opacity: 0, flexDirection: 'row', width: 9999 }} pointerEvents="none" aria-hidden importantForAccessibility="no-hide-descendants">
        {items.map((i) => (
          <View key={i} onLayout={({ nativeEvent: { layout } }) => setWidths((s) => (s[i] === layout.width ? s : { ...s, [i]: Math.ceil(layout.width) }))}>{one(i)}</View>
        ))}
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: GAP, minHeight: 32 }}>
        {items.slice(0, fit).map((i) => <View key={i}>{one(i)}</View>)}
        {measured && fit < items.length ? <Chip label={`+${items.length - fit}`} onPress={() => setOpen(true)} /> : null}
      </View>
      <Sheet open={open} onClose={() => setOpen(false)} title={label}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: GAP }}>{items.map((i) => <View key={i}>{one(i, true)}</View>)}</View>
      </Sheet>
    </View>
  );
}
