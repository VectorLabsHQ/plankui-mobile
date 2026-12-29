import { useState, type ReactNode } from 'react';
import { Pressable, ScrollView, View, type GestureResponderEvent } from 'react-native';
import { useTheme } from '../theme';
import { haptic } from '../haptics';
import { Avatar } from './Avatar';
import { Button } from './Button';
import { Sheet } from './Sheet';
import { Text } from './Text';
import { TextArea } from './Fields';

export type PinComment = { id: string; author: string; text: string; time?: string };
export type CommentPin = {
  id: string;
  /** Place on the picture, 0 to 1 from the left and from the top. */
  x: number;
  y: number;
  comments: PinComment[];
  resolved?: boolean;
};
export type CommentPinsProps = {
  /** The picture. It fills the frame. */
  children: ReactNode;
  pins: CommentPin[];
  /** Called when someone taps an empty spot and writes the first comment. */
  onAdd: (spot: { x: number; y: number }, text: string) => void;
  onReply: (pin: CommentPin, text: string) => void;
  onResolve?: (pin: CommentPin, resolved: boolean) => void;
  /** Width divided by height. Default 4 / 3. */
  ratio?: number;
};

const PIN = 32;

/** Comments pinned to a spot on a picture. Tap the picture to start one, tap a pin to read and reply. */
export function CommentPins({ children, pins, onAdd, onReply, onResolve, ratio = 4 / 3 }: CommentPinsProps) {
  const t = useTheme();
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [open, setOpen] = useState(false);
  // What the sheet is about: a pin that exists, or a new spot. Kept while the sheet slides away.
  const [about, setAbout] = useState<string | { x: number; y: number } | null>(null);
  const [draft, setDraft] = useState('');
  const pin = typeof about === 'string' ? pins.find((p) => p.id === about) : undefined;
  const spot = about && typeof about === 'object' ? about : null;
  const show = (a: string | { x: number; y: number }) => {
    haptic('select');
    setAbout(a);
    setDraft('');
    setOpen(true);
  };
  const tap = ({ nativeEvent }: GestureResponderEvent) => {
    // The web sends a mouse event with offsetX; detail is 0 when a key or a screen reader pressed, which has no spot: use the middle.
    const n = nativeEvent as unknown as { locationX?: number; locationY?: number; offsetX?: number; offsetY?: number; detail?: number };
    const share = (v: number | undefined, of: number) => (v !== undefined && Number.isFinite(v) && of ? Math.min(1, Math.max(0, v / of)) : 0.5);
    show({ x: share(n.locationX ?? (n.detail ? n.offsetX : undefined), size.w), y: share(n.locationY ?? (n.detail ? n.offsetY : undefined), size.h) });
  };
  const send = () => {
    const text = draft.trim();
    if (!text) return;
    if (pin) onReply(pin, text);
    else if (spot) onAdd(spot, text);
    setDraft('');
    if (!pin) setOpen(false);
  };
  const mark = (x: number, inner: ReactNode, bg: string) => (
    <View style={{ width: PIN, height: PIN, borderRadius: PIN / 2, borderBottomLeftRadius: x > 0.85 ? PIN / 2 : 4, borderBottomRightRadius: x > 0.85 ? 4 : PIN / 2, alignItems: 'center', justifyContent: 'center', backgroundColor: bg, borderWidth: 2, borderColor: t.c.surface }}>{inner}</View>
  );
  // The pointed corner sits on the spot; near the right edge the pin points the other way, and it never leaves the top.
  const place = (x: number, y: number) => ({ position: 'absolute' as const, left: x * size.w - (x > 0.85 ? PIN : 0), top: Math.max(0, y * size.h - PIN) });
  return (
    <View>
      <View onLayout={({ nativeEvent: { layout } }) => setSize({ w: layout.width, h: layout.height })} style={{ width: '100%', aspectRatio: ratio, borderRadius: t.look.r(14), overflow: 'hidden', backgroundColor: t.c.fill }}>
        {children}
        <Pressable onPress={tap} accessibilityRole="button" accessibilityLabel="Add a comment" accessibilityHint="Pins a comment to the picture" style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }} />
        {size.w ? pins.map((p) => (
          <Pressable
            key={p.id}
            onPress={() => show(p.id)}
            hitSlop={(t.hit - PIN) / 2}
            accessibilityRole="button"
            accessibilityLabel={`Comment by ${p.comments[0]?.author ?? 'someone'}${p.comments.length > 1 ? `, ${p.comments.length - 1} ${p.comments.length === 2 ? 'reply' : 'replies'}` : ''}${p.resolved ? ', resolved' : ''}`}
            style={[place(p.x, p.y), { opacity: p.resolved ? 0.6 : 1 }]}
          >
            {mark(p.x, <Text variant="footnote" weight="600" allowFontScaling={false} style={{ color: p.resolved ? t.c.ink2 : t.c.onAccent, fontVariant: ['tabular-nums'] }}>{p.comments.length}</Text>, p.resolved ? t.c.surface : t.c.accent)}
          </Pressable>
        )) : null}
        {spot && open ? <View pointerEvents="none" style={place(spot.x, spot.y)}>{mark(spot.x, null, t.c.accent)}</View> : null}
      </View>
      <Sheet open={open} onClose={() => setOpen(false)} title={pin ? 'Comments' : 'New comment'}>
        {pin ? (
          <ScrollView style={{ flexShrink: 1 }} contentContainerStyle={{ gap: 16, paddingBottom: 16 }} keyboardShouldPersistTaps="handled">
            {pin.comments.map((c) => (
              <View key={c.id} style={{ flexDirection: 'row', gap: 12 }}>
                <Avatar name={c.author} size={32} />
                <View style={{ flex: 1, gap: 4 }}>
                  <View style={{ flexDirection: 'row', gap: 8, alignItems: 'baseline' }}>
                    <Text variant="subhead" weight="600">{c.author}</Text>
                    {c.time ? <Text variant="footnote" tone="muted">{c.time}</Text> : null}
                  </View>
                  <Text variant="callout">{c.text}</Text>
                </View>
              </View>
            ))}
          </ScrollView>
        ) : null}
        <TextArea label={pin ? 'Reply' : 'Comment'} rows={3} value={draft} onChangeText={setDraft} />
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 16 }}>
          {pin && onResolve ? <Button variant="tinted" style={{ flex: 1 }} onPress={() => { onResolve(pin, !pin.resolved); setOpen(false); }}>{pin.resolved ? 'Open again' : 'Resolve'}</Button> : null}
          <Button style={{ flex: 1 }} disabled={!draft.trim()} onPress={send}>{pin ? 'Reply' : 'Post'}</Button>
        </View>
      </Sheet>
    </View>
  );
}
