import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { useTheme } from '../theme';
import { haptic } from '../haptics';
import { Chip, ChipRow } from './Chip';
import { Glyph } from './Glyph';
import { Text } from './Text';

export type PromptSuggestion = { title: string; /** What is sent. Default the title. */ prompt?: string; /** A second line in the list layout. */ detail?: string; icon?: ReactNode };
export type PromptSuggestionsProps = {
  items: PromptSuggestion[];
  /** Called with the text to send or to put in the field. */
  onPick: (prompt: string) => void;
  /** "list" for an empty chat, "row" above the field after an answer. Default list. */
  layout?: 'list' | 'row';
  title?: string;
};

/** Things to ask, for people who do not know where to start. */
export function PromptSuggestions({ items, onPick, layout = 'list', title }: PromptSuggestionsProps) {
  const t = useTheme();
  const head = title ? <Text variant="footnote" tone="muted" weight="500">{title}</Text> : null;
  if (layout === 'row') {
    return <View style={{ gap: 8 }}>{head}<ChipRow>{items.map((s) => <Chip key={s.title} label={s.title} onPress={() => onPick(s.prompt ?? s.title)} />)}</ChipRow></View>;
  }
  return (
    <View style={{ gap: 8 }}>
      {head}
      {items.map((s) => (
        <Pressable
          key={s.title}
          onPress={() => { haptic('tap'); onPick(s.prompt ?? s.title); }}
          accessibilityRole="button"
          accessibilityLabel={[s.title, s.detail].filter(Boolean).join('. ')}
          android_ripple={{ color: t.wash(t.c.ink) }}
          style={({ pressed }) => [t.look.card, { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12, borderRadius: t.look.r(12), opacity: pressed && t.os !== 'android' ? 0.7 : 1 }]}
        >
          {s.icon}
          <View style={{ flex: 1, gap: 4 }}>
            <Text variant="subhead" weight="500">{s.title}</Text>
            {s.detail ? <Text variant="footnote" tone="muted">{s.detail}</Text> : null}
          </View>
          <Glyph name="arrow-right" color={t.c.muted} size={16} />
        </Pressable>
      ))}
    </View>
  );
}
