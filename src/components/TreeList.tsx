import { useState, type ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { useTheme } from '../theme';
import { haptic } from '../haptics';
import { Glyph } from './Glyph';
import { Text } from './Text';

export type TreeNode = {
  id: string;
  title: string;
  /** Text on the right, such as a size or a count. */
  value?: string;
  left?: ReactNode;
  children?: TreeNode[];
};
export type TreeListProps = {
  nodes: TreeNode[];
  /** Called for rows without children. Rows with children open and close. */
  onPress?: (node: TreeNode) => void;
  /** Ids open at first. */
  defaultOpen?: string[];
  accessibilityLabel?: string;
};

/** The rows on show, in order, with how deep each one sits. */
export function visibleRows(nodes: TreeNode[], open: string[], depth = 0): { node: TreeNode; depth: number }[] {
  return nodes.flatMap((node) => [{ node, depth }, ...(node.children && open.includes(node.id) ? visibleRows(node.children, open, depth + 1) : [])]);
}

/** Folders, teams or a part list: rows that open to show the rows under them. */
export function TreeList({ nodes, onPress, defaultOpen = [], accessibilityLabel }: TreeListProps) {
  const t = useTheme();
  const [open, setOpen] = useState(defaultOpen);
  const rows = visibleRows(nodes, open);
  return (
    <View style={[t.look.card, { borderRadius: t.look.r(12) }]} accessibilityRole="list" accessibilityLabel={accessibilityLabel}>
      <View style={{ borderRadius: t.look.r(12) - Number(t.look.card.borderWidth ?? 0), overflow: 'hidden' }}>
        {rows.map(({ node, depth }, i) => {
          const branch = !!node.children;
          const isOpen = open.includes(node.id);
          const start = 16 + Math.min(depth, 5) * 20; // deeper levels stop moving in, so titles keep their room
          return (
            <View key={node.id}>
              {i ? <View style={{ height: 0.5, marginLeft: start, backgroundColor: t.c.rule }} /> : null}
              <Pressable
                disabled={!branch && !onPress}
                onPress={() => {
                  haptic('select');
                  if (branch) setOpen(isOpen ? open.filter((x) => x !== node.id) : [...open, node.id]);
                  else onPress?.(node);
                }}
                accessibilityRole={branch || onPress ? 'button' : 'text'}
                accessibilityLabel={[node.title, node.value, `level ${depth + 1}`].filter(Boolean).join(', ')}
                aria-expanded={branch ? isOpen : undefined}
                android_ripple={{ color: t.wash(t.c.ink) }}
                style={({ pressed }) => ({ minHeight: t.hit, paddingLeft: start, paddingRight: 16, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: pressed && t.os !== 'android' ? t.c.fill : 'transparent' })}
              >
                <View style={{ width: 16, alignItems: 'center', transform: [{ rotate: isOpen ? '90deg' : '0deg' }] }}>
                  {branch ? <Glyph name="chevron-right" size={12} color={t.c.muted} /> : null}
                </View>
                {node.left}
                <Text weight={branch ? '500' : '400'} variant="callout" numberOfLines={2} style={{ flex: 1 }}>{node.title}</Text>
                {node.value ? <Text variant="subhead" tone="muted" style={{ fontVariant: ['tabular-nums'] }}>{node.value}</Text> : null}
              </Pressable>
            </View>
          );
        })}
      </View>
    </View>
  );
}
