import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { useTheme } from '../theme';
import { haptic } from '../haptics';
import { Glyph } from './Glyph';
import { Text } from './Text';

export type Reaction = {
  emoji: string;
  /** What the emoji means, read out by screen readers. */
  label: string;
  /** Reactions from other people. */
  count: number;
  /** Whether this person has reacted. */
  mine?: boolean;
};
export type ReactionBarProps = {
  reactions: Reaction[];
  /** Emoji offered behind the add button. */
  choices?: { emoji: string; label: string }[];
  /** Called when a reaction is added or taken back. */
  onReact: (emoji: string, on: boolean) => void;
};

const CHOICES = [
  { emoji: '👍', label: 'Thumbs up' },
  { emoji: '❤️', label: 'Heart' },
  { emoji: '🎉', label: 'Celebrate' },
  { emoji: '👀', label: 'Looking' },
  { emoji: '😄', label: 'Smile' },
];

/** Emoji counts under a message or comment. Tap one to join in or take yours back; plus opens more. */
export function ReactionBar({ reactions, choices = CHOICES, onReact }: ReactionBarProps) {
  const t = useTheme();
  const [open, setOpen] = useState(false);
  const brutal = t.look.name === 'brutal';
  const pill = (on: boolean) => ({
    height: 36, minWidth: 44, paddingHorizontal: 12, borderRadius: t.look.r(18), flexDirection: 'row' as const, gap: 8, alignItems: 'center' as const, justifyContent: 'center' as const,
    backgroundColor: on ? t.wash() : t.c.fill, borderWidth: brutal ? 2 : 1, borderColor: brutal ? t.c.ink : on ? t.c.accent : 'transparent',
  });
  const press = (emoji: string, on: boolean) => {
    haptic('select');
    setOpen(false);
    onReact(emoji, on);
  };
  return (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {reactions.map((r) => {
          const n = r.count + (r.mine ? 1 : 0);
          return (
            <Pressable key={r.emoji} hitSlop={4} onPress={() => press(r.emoji, !r.mine)} accessibilityRole="button" aria-selected={!!r.mine} accessibilityLabel={`${r.label}, ${n}`} style={pill(!!r.mine)}>
              <Text variant="subhead">{r.emoji}</Text>
              <Text variant="subhead" weight="500" style={{ color: r.mine ? t.washInk() : t.c.ink2, fontVariant: ['tabular-nums'] }}>{n}</Text>
            </Pressable>
          );
        })}
        <Pressable hitSlop={4} onPress={() => setOpen(!open)} accessibilityRole="button" aria-expanded={open} accessibilityLabel="Add a reaction" style={pill(false)}>
          <Glyph name={open ? 'close' : 'plus'} size={16} color={t.c.ink2} />
        </Pressable>
      </View>
      {open ? (
        <View style={{ flexDirection: 'row', gap: 4 }}>
          {choices.map((c) => (
            <Pressable key={c.emoji} onPress={() => press(c.emoji, !reactions.some((r) => r.emoji === c.emoji && r.mine))} accessibilityRole="button" accessibilityLabel={c.label} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
              <Text variant="title2">{c.emoji}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}
