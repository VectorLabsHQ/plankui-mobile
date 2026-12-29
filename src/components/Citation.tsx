import { useState } from 'react';
import { Text as RNText, View } from 'react-native';
import { useTheme, type TypeVariant } from '../theme';
import { haptic } from '../haptics';
import { Button } from './Button';
import { Link } from './Link';
import { safeUrl } from './Markdown';
import { Sheet } from './Sheet';
import { Text } from './Text';

export type CitationSource = {
  title: string;
  /** Who published it, such as a site or a book. */
  from: string;
  url?: string;
  /** The words the claim rests on. */
  quote?: string;
};
export type CitationProps = {
  /** Text with [1], [2] where a source backs it up. */
  children: string;
  /** In order: [1] is the first. */
  sources: CitationSource[];
  variant?: TypeVariant;
};

/** Splits text at its [n] marks. A number without a source stays plain text. */
export function splitCitations(text: string, count: number): (string | number)[] {
  return text.split(/(\[\d+\])/).filter(Boolean).map((part) => {
    const n = Number(/^\[(\d+)\]$/.exec(part)?.[1]);
    return n >= 1 && n <= count ? n : part;
  });
}

/** Text whose numbers open the source behind each claim, with a button for all of them. */
export function Citation({ children, sources, variant = 'body' }: CitationProps) {
  const t = useTheme();
  const [open, setOpen] = useState<'all' | number | null>(null);
  // Kept while the sheet slides away, so it does not go blank on the way out.
  const [last, setLast] = useState<'all' | number>('all');
  const show = (n: 'all' | number) => { haptic('select'); setLast(n); setOpen(n); };
  const list = last === 'all' ? sources.map((s, i) => ({ s, n: i + 1 })) : [{ s: sources[last - 1]!, n: last }];
  return (
    <View style={{ gap: 4 }}>
      <Text variant={variant}>
        {splitCitations(children, sources.length).map((part, i) =>
          typeof part === 'string' ? part : (
            <RNText key={i} onPress={() => show(part)} accessibilityRole="link" accessibilityLabel={`Source ${part}: ${sources[part - 1]!.title}`} suppressHighlighting style={{ fontSize: 13, fontWeight: '600', color: t.washInk(), backgroundColor: t.wash() }}>
              {`\u00a0${part}\u00a0`}
            </RNText>
          ),
        )}
      </Text>
      <Button size="sm" variant="plain" style={{ marginLeft: -12 }} onPress={() => show('all')}>{sources.length === 1 ? '1 source' : `${sources.length} sources`}</Button>
      <Sheet open={open !== null} onClose={() => setOpen(null)} title={last === 'all' ? 'Sources' : `Source ${last}`}>
        <View style={{ gap: 24, paddingBottom: 8 }}>
          {list.map(({ s, n }) => (
            <View key={n} style={{ flexDirection: 'row', gap: 12 }}>
              <Text tone="muted" style={{ minWidth: 16, fontVariant: ['tabular-nums'] }}>{n}</Text>
              <View style={{ flex: 1, gap: 4 }}>
                <Text weight="600">{s.title}</Text>
                <Text variant="subhead" tone="muted">{s.from}</Text>
                {s.quote ? <Text variant="subhead" tone="ink2" style={{ marginTop: 4 }}>{`“${s.quote}”`}</Text> : null}
                {s.url && safeUrl(s.url) ? <View style={{ marginTop: 4 }}><Link href={s.url}>Open the source</Link></View> : null}
              </View>
            </View>
          ))}
        </View>
      </Sheet>
    </View>
  );
}
