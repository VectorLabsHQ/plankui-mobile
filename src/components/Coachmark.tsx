import { useEffect, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Dimensions, Modal, Pressable, View } from 'react-native';
import { useTheme } from '../theme';
import { Button } from './Button';
import { Text } from './Text';

export type CoachmarkProps = {
  /** The part of the screen the tip is about. */
  children: ReactNode;
  open: boolean;
  /** Called by the button, a tap outside and Android back. Remember it in your app's storage, so the tip shows once. */
  onClose: () => void;
  title: string;
  message: string;
  /** Default "Got it". */
  action?: string;
};

type Box = { x: number; y: number; w: number; h: number };

/** Where the bubble goes: under the target when it fits there, else above it, and never past the sides. */
export function placeTip(at: Box, bubble: { w: number; h: number }, screen: { w: number; h: number }, gap = 12, edge = 16) {
  const below = at.y + at.h + gap + bubble.h <= screen.h - edge;
  return {
    below,
    top: below ? at.y + at.h + gap : Math.max(edge, at.y - gap - bubble.h),
    left: Math.max(edge, Math.min(at.x + at.w / 2 - bubble.w / 2, screen.w - bubble.w - edge)),
  };
}

/** A one-time tip that points at a part of the screen, with the rest dimmed. */
export function Coachmark({ children, open, onClose, title, message, action = 'Got it' }: CoachmarkProps) {
  const t = useTheme();
  const target = useRef<ComponentRef<typeof View>>(null);
  const [at, setAt] = useState<Box | null>(null);
  const [height, setHeight] = useState(0);
  const screen = Dimensions.get('window');
  useEffect(() => {
    if (!open) return setAt(null);
    // After the screen has settled: a push or a tab change is still moving it on the first frame.
    const id = setTimeout(() => target.current?.measureInWindow((x, y, w, h) => { if (w && h) setAt({ x, y, w, h }); }), 350);
    return () => clearTimeout(id);
  }, [open]);
  const pad = 4;
  const hole = at && { left: at.x - pad, top: at.y - pad, width: at.w + pad * 2, height: at.h + pad * 2 };
  const w = Math.min(320, screen.width - 32);
  const place = at && placeTip(at, { w, h: height }, { w: screen.width, h: screen.height });
  const brutal = t.look.name === 'brutal';
  return (
    <>
      <View ref={target} collapsable={false}>{children}</View>
      {at && hole && place ? (
        <Modal transparent visible animationType="fade" statusBarTranslucent navigationBarTranslucent onRequestClose={onClose}>
          <Pressable accessibilityRole="button" accessibilityLabel="Close the tip" onPress={onClose} style={{ flex: 1, overflow: 'hidden' }}>
            {/* A border wide enough to dim the whole screen, with the target left clear inside it. */}
            <View pointerEvents="none" style={{ position: 'absolute', left: hole.left - 2000, top: hole.top - 2000, width: hole.width + 4000, height: hole.height + 4000, borderWidth: 2000, borderRadius: 2000 + t.look.r(12), borderColor: t.c.overlay }} />
          </Pressable>
          <View style={{ position: 'absolute', width: 16, height: 16, left: Math.max(place.left + 16, Math.min(at.x + at.w / 2 - 8, place.left + w - 32)), top: place.below ? place.top - 6 : place.top + height - 10, transform: [{ rotate: '45deg' }], backgroundColor: t.c.surface, opacity: height ? 1 : 0, ...(brutal ? { borderWidth: 2, borderColor: t.c.ink } : null) }} />
          <View
            accessibilityViewIsModal
            onLayout={(e) => setHeight(e.nativeEvent.layout.height)}
            style={{ position: 'absolute', width: w, left: place.left, top: place.top, opacity: height ? 1 : 0, gap: 4, padding: 16, borderRadius: t.look.r(16), backgroundColor: t.c.surface, ...(brutal ? { borderWidth: 2, borderColor: t.c.ink } : null) }}
          >
            <Text variant="headline" accessibilityRole="header">{title}</Text>
            <Text variant="subhead" tone="ink2">{message}</Text>
            <Button size="sm" style={{ alignSelf: 'flex-end', marginTop: 12 }} onPress={onClose}>{action}</Button>
          </View>
        </Modal>
      ) : null}
    </>
  );
}
