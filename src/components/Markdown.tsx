import { useMemo, type ReactNode } from 'react';
import { ScrollView, Text as RNText, View } from 'react-native';
import { MONO, useTheme, type TypeVariant } from '../theme';
import { Button } from './Button';
import { Glyph } from './Glyph';
import { Link } from './Link';
import { Text } from './Text';

export type MarkdownProps = {
  children: string;
  /** Set while a reply is still arriving: bold and code that are not closed yet are drawn as if they were. */
  streaming?: boolean;
  /** Shows Copy on code blocks. Put the text on the clipboard yourself, for example with expo-clipboard. */
  onCopy?: (code: string) => void;
};

export type MdBlock =
  | { kind: 'heading'; level: number; text: string }
  | { kind: 'text'; text: string }
  | { kind: 'quote'; text: string }
  | { kind: 'list'; items: { text: string; depth: number; mark: string; done?: boolean }[] }
  | { kind: 'code'; lang: string; text: string }
  | { kind: 'table'; head: string[]; right: boolean[]; rows: string[][] }
  | { kind: 'rule' };
export type MdSpan = { text: string; kind?: 'bold' | 'italic' | 'strike' | 'code' | 'link'; href?: string; inner?: MdSpan[] };

/** Only web, mail and phone links open; anything else (javascript:, file:, app links) stays text. */
export function safeUrl(url: string) {
  return /^(https?:\/\/|mailto:|tel:)[^\s]+$/i.test(url) ? url : undefined;
}

const ITEM = /^(\s*)([-*+]|\d{1,9}[.)])\s+(.*)$/;
const RULE = /^ {0,3}([-*_])(?:[ \t]*\1){2,}[ \t]*$/;
const SPLIT = /^\s*\|?\s*:?-+:?\s*(?:\|\s*:?-+:?\s*)*\|?\s*$/;
const cells = (line: string) => line.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, '|'));

/** Splits text into blocks. Covers what AI replies use: headings, lists, tasks, quotes, code, tables and rules. */
export function parseBlocks(source: string): MdBlock[] {
  const lines = source.replace(/\r\n?/g, '\n').split('\n');
  const out: MdBlock[] = [];
  let para: string[] = [];
  const flush = () => {
    if (para.length) out.push({ kind: 'text', text: para.join(' ') });
    para = [];
  };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!;
    const fence = /^\s*(`{3,}|~{3,})\s*([^\s`]*)/.exec(line);
    if (fence) {
      flush();
      const body: string[] = [];
      while (++i < lines.length && !lines[i]!.trim().startsWith(fence[1]!)) body.push(lines[i]!);
      out.push({ kind: 'code', lang: fence[2]!, text: body.join('\n') });
      continue;
    }
    const heading = /^ {0,3}(#{1,6})\s+(.*?)\s*#*$/.exec(line);
    if (heading) {
      flush();
      out.push({ kind: 'heading', level: heading[1]!.length, text: heading[2]! });
      continue;
    }
    if (RULE.test(line)) {
      flush();
      out.push({ kind: 'rule' });
      continue;
    }
    if (line.includes('|') && lines[i + 1]?.includes('-') && SPLIT.test(lines[i + 1]!) && cells(line).length === cells(lines[i + 1]!).length) {
      flush();
      const head = cells(line);
      const right = cells(lines[++i]!).map((c) => c.endsWith(':') && !c.startsWith(':'));
      const rows: string[][] = [];
      while (lines[i + 1]?.includes('|')) rows.push(cells(lines[++i]!));
      out.push({ kind: 'table', head, right, rows });
      continue;
    }
    const item = ITEM.exec(line);
    const last = out[out.length - 1];
    if (item) {
      flush();
      const task = /^\[([ xX])\]\s+(.*)$/.exec(item[3]!);
      const entry = { text: task ? task[2]! : item[3]!, depth: Math.min(4, Math.floor(item[1]!.replace(/\t/g, '  ').length / 2)), mark: /\d/.test(item[2]!) ? item[2]! : '•', ...(task ? { done: task[1] !== ' ' } : null) };
      const list = out[out.length - 1];
      if (list?.kind === 'list') list.items.push(entry);
      else out.push({ kind: 'list', items: [entry] });
      continue;
    }
    const quote = /^ {0,3}>\s?(.*)$/.exec(line);
    if (quote) {
      const open = !para.length && last?.kind === 'quote' && lines[i - 1]?.trim().startsWith('>');
      flush();
      if (open) last.text += `${last.text ? ' ' : ''}${quote[1]}`;
      else out.push({ kind: 'quote', text: quote[1]! });
      continue;
    }
    if (!line.trim()) {
      flush();
      continue;
    }
    // A line right under a list item carries that item on.
    if (!para.length && last?.kind === 'list' && lines[i - 1]?.trim()) last.items[last.items.length - 1]!.text += ` ${line.trim()}`;
    else para.push(line.trim());
  }
  flush();
  return out;
}

const INLINE = /\\([\\`*_[\]~#|>-])|`([^`]+)`|\*\*(?=\S)(.+?)\*\*|~~(?=\S)(.+?)~~|\*(?=\S)([^*]+?)\*|\b_([^_]+)_\b|\[([^\]]+)\]\(([^)\s]+)\)|(https?:\/\/[^\s<>()]*[^\s<>().,;:!?'"])/g;

/** Splits a line into plain, bold, italic, struck, code and link parts. */
export function parseInline(text: string): MdSpan[] {
  const out: MdSpan[] = [];
  let from = 0;
  const plain = (s: string) => {
    const prev = out[out.length - 1];
    if (prev && !prev.kind) prev.text += s;
    else if (s) out.push({ text: s });
  };
  for (const m of text.matchAll(INLINE)) {
    plain(text.slice(from, m.index));
    from = m.index + m[0].length;
    const [all, esc, code, bold, strike, star, under, name, url, bare] = m;
    const italic = star ?? under;
    if (esc) plain(esc);
    else if (code) out.push({ kind: 'code', text: code });
    else if (bold) out.push({ kind: 'bold', text: bold, inner: parseInline(bold) });
    else if (strike) out.push({ kind: 'strike', text: strike, inner: parseInline(strike) });
    else if (italic) out.push({ kind: 'italic', text: italic, inner: parseInline(italic) });
    else if (name && url) {
      const href = safeUrl(url);
      if (href) out.push({ kind: 'link', text: name.replace(/[*_`]/g, ''), href });
      else plain(name);
    } else if (bare) out.push({ kind: 'link', text: bare, href: bare });
    else plain(all);
  }
  plain(text.slice(from));
  return out;
}

/** Closes bold and code left open at the end of a reply that is still arriving. */
export function settle(text: string) {
  if (((text.match(/^\s*(```|~~~)/gm) ?? []).length) % 2) return text; // inside a code block
  const last = text.slice(text.lastIndexOf('\n') + 1);
  if ((last.match(/`/g) ?? []).length % 2) return `${text}\``;
  if ((last.match(/\*\*/g) ?? []).length % 2) return /\*\*\s*$/.test(last) ? text.replace(/\*\*\s*$/, '') : `${text.trimEnd()}**`;
  return text;
}

/** Text with Markdown in it, drawn with PlankUI Mobile's own type, lists, tables and code blocks. */
export function Markdown({ children, streaming, onCopy }: MarkdownProps) {
  const t = useTheme();
  const tint = t.wash('#808080'); // see-through, so code and tables also show inside a grey chat bubble
  const blocks = useMemo(() => parseBlocks(streaming ? settle(children) : children), [children, streaming]);

  const spans = (list: MdSpan[], variant: TypeVariant): ReactNode =>
    list.map((s, i) => {
      if (s.kind === 'link') return <Link key={i} href={s.href} variant={variant}>{s.text}</Link>;
      if (s.kind === 'code') return <RNText key={i} style={{ fontFamily: MONO, fontSize: (t.type[variant].fontSize ?? 16) - 2, backgroundColor: tint }}>{s.text}</RNText>;
      const style = s.kind === 'bold' ? { fontWeight: '600' as const } : s.kind === 'italic' ? { fontStyle: 'italic' as const } : s.kind === 'strike' ? { textDecorationLine: 'line-through' as const } : null;
      return style ? <RNText key={i} style={style}>{spans(s.inner ?? [], variant)}</RNText> : s.text;
    });
  const line = (text: string, variant: TypeVariant = 'callout') => spans(parseInline(text), variant);

  return (
    <View style={{ gap: 12 }}>
      {blocks.map((b, i) => {
        if (b.kind === 'heading') {
          const variant = b.level === 1 ? 'title2' : b.level === 2 ? 'headline' : 'callout';
          return <Text key={i} variant={variant} weight="600" accessibilityRole="header" style={{ marginTop: i ? 8 : 0 }}>{line(b.text, variant)}</Text>;
        }
        if (b.kind === 'text') return <Text key={i} variant="callout" selectable>{line(b.text)}</Text>;
        if (b.kind === 'rule') return <View key={i} style={{ height: 1, backgroundColor: t.c.rule, marginVertical: 4 }} />;
        if (b.kind === 'quote') return <View key={i} style={{ borderLeftWidth: 2, borderColor: t.c.rule2, paddingLeft: 12 }}><Text variant="callout" tone="ink2">{line(b.text)}</Text></View>;
        if (b.kind === 'list') {
          return (
            <View key={i} style={{ gap: 8 }} accessibilityRole="list">
              {b.items.map((it, n) => (
                <View key={n} style={{ flexDirection: 'row', gap: 8, paddingLeft: it.depth * 20 }}>
                  {it.done === undefined ? (
                    <Text variant="callout" tone="muted" style={{ minWidth: 16, fontVariant: ['tabular-nums'] }}>{it.mark}</Text>
                  ) : (
                    <View accessible accessibilityLabel={it.done ? 'Done' : 'To do'} style={{ width: 16, height: 16, marginTop: 2, borderRadius: 8, alignItems: 'center', justifyContent: 'center', borderWidth: it.done ? 0 : 1.5, borderColor: t.c.edge, backgroundColor: it.done ? t.c.accent : 'transparent' }}>
                      {it.done ? <Glyph name="check" size={10} color={t.c.onAccent} /> : null}
                    </View>
                  )}
                  <Text variant="callout" style={{ flex: 1 }}>{line(it.text)}</Text>
                </View>
              ))}
            </View>
          );
        }
        if (b.kind === 'code') {
          return (
            <View key={i} style={{ borderRadius: t.look.r(12), backgroundColor: tint, overflow: 'hidden' }}>
              {b.lang || onCopy ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 32, paddingLeft: 12, paddingRight: 4, paddingTop: 4 }}>
                  <Text variant="caption" tone="muted">{b.lang}</Text>
                  {onCopy ? <Button size="sm" variant="plain" accessibilityLabel="Copy the code" onPress={() => onCopy(b.text)}>Copy</Button> : null}
                </View>
              ) : null}
              <ScrollView horizontal contentContainerStyle={{ padding: 12, paddingTop: b.lang || onCopy ? 4 : 12 }}>
                <RNText selectable style={{ fontFamily: MONO, fontSize: 13, lineHeight: 20, color: t.c.ink }}>{b.text}</RNText>
              </ScrollView>
            </View>
          );
        }
        // Columns are as wide as their longest cell, within reason; the table scrolls sideways past that.
        const width = b.head.map((h, c) => Math.min(200, Math.max(72, Math.max(h.length, ...b.rows.map((r) => (r[c] ?? '').length)) * 9 + 28)));
        const row = (r: string[], head?: boolean) => b.head.map((_, c) => (
          <View key={c} style={{ width: width[c], paddingHorizontal: 12, paddingVertical: 8 }}>
            <Text variant="subhead" tone={head ? 'muted' : 'ink'} weight={head ? '600' : '400'} style={{ textAlign: b.right[c] ? 'right' : 'left', fontVariant: b.right[c] ? ['tabular-nums'] : undefined }}>{line(r[c] ?? '', 'subhead')}</Text>
          </View>
        ));
        return (
          <ScrollView key={i} horizontal style={{ borderRadius: t.look.r(12), borderWidth: 1, borderColor: tint, alignSelf: 'flex-start', maxWidth: '100%' }}>
            <View>
              <View style={{ flexDirection: 'row', backgroundColor: tint }}>{row(b.head, true)}</View>
              {b.rows.map((r, n) => <View key={n} style={{ flexDirection: 'row', borderTopWidth: 0.5, borderColor: tint }}>{row(r)}</View>)}
            </View>
          </ScrollView>
        );
      })}
    </View>
  );
}
