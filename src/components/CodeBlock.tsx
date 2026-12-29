import { useEffect, useState } from 'react';
import { ScrollView, Text as RNText, View } from 'react-native';
import { MONO, useTheme } from '../theme';
import { Button } from './Button';
import { Text } from './Text';

export type CodeBlockProps = {
  children: string;
  /** File name or language, shown over the code. */
  title?: string;
  /** Shows line numbers. */
  numbers?: boolean;
  /** Lines to mark, counted from 1. */
  marked?: number[];
  /** Shows Copy. Put the text on the clipboard yourself, for example with expo-clipboard. */
  onCopy?: (code: string) => void;
};

/** Code that scrolls sideways, with a file name, line numbers, marked lines and Copy. */
export function CodeBlock({ children, title, numbers, marked = [], onCopy }: CodeBlockProps) {
  const t = useTheme();
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(id);
  }, [copied]);
  const code = children.replace(/\n$/, '');
  const lines = code.split('\n');
  const brutal = t.look.name === 'brutal';
  const head = !!title || !!onCopy;
  return (
    <View style={{ borderRadius: t.look.r(12), backgroundColor: t.c.fill, overflow: 'hidden', borderWidth: brutal ? 2 : 0, borderColor: t.c.ink }}>
      {head ? (
        <View style={{ minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, paddingLeft: 16, paddingRight: 4 }}>
          <Text variant="footnote" tone="ink2" weight="500" numberOfLines={1} style={{ flex: 1 }}>{title}</Text>
          {onCopy ? <View><Button size="sm" variant="plain" accessibilityLabel={copied ? 'Copied' : `Copy ${title ?? 'the code'}`} onPress={() => { onCopy(code); setCopied(true); }}>{copied ? 'Copied' : 'Copy'}</Button></View> : null}
        </View>
      ) : null}
      <ScrollView horizontal contentContainerStyle={{ minWidth: '100%', paddingTop: head ? 0 : 12, paddingBottom: 12 }}>
        <View style={{ flexGrow: 1 }}>
          {lines.map((line, i) => {
            const on = marked.includes(i + 1);
            return (
              <View key={i} style={{ flexDirection: 'row', paddingHorizontal: 16, backgroundColor: on ? t.wash() : undefined }}>
                {numbers ? <RNText aria-hidden importantForAccessibility="no" style={{ width: String(lines.length).length * 8 + 16, fontFamily: MONO, fontSize: 13, lineHeight: 20, color: on ? t.c.ink2 : t.c.muted }}>{i + 1}</RNText> : null}
                <RNText selectable style={{ fontFamily: MONO, fontSize: 13, lineHeight: 20, color: t.c.ink }}>{line || ' '}</RNText>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}
