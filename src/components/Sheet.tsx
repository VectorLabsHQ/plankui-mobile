'use no memo'; // Animated values are mutated outside render; React Compiler memoisation freezes them.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, Dimensions, KeyboardAvoidingView, Modal, PanResponder, Platform, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ND, useTheme } from '../theme';
import { Text } from './Text';

export type SheetProps = {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  /** Swipe down or tap outside to close. Turn off for steps the user must finish. */
  dismissible?: boolean;
  /** Heights to stop at, as shares of the screen from low to high, such as [0.35, 0.6, 0.9]. It opens at the first one. */
  stops?: number[];
};

/** The stop a sheet settles on after a drag (its height plus a little of its speed, both in screens), or -1 to close. */
export function nextStop(stops: number[], height: number, speed: number) {
  const rest = height + speed * 200;
  if (rest < stops[0]! / 2) return -1;
  return stops.reduce((best, p, i) => (Math.abs(p - rest) < Math.abs(stops[best]! - rest) ? i : best), 0);
}

/**
 * Bottom sheet: slides up, follows the finger, closes on a swipe down, a tap outside,
 * Android back or Escape on web. Grows with its content up to 90% of the screen,
 * or stops at the heights in `stops`, and moves above the keyboard.
 */
export function Sheet({ open, onClose, title, children, dismissible = true, stops }: SheetProps) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const H = Dimensions.get('window').height;
  const [mounted, setMounted] = useState(open);
  const [at, setAt] = useState(0);
  // How far the sheet hangs below the screen at a stop; it is always drawn at its tallest.
  const hang = (i: number) => (stops ? (stops[stops.length - 1]! - stops[i]!) * H : 0);
  const y = useRef(new Animated.Value(H)).current;
  const fade = useRef(new Animated.Value(0)).current;
  const close = useRef(onClose);
  close.current = onClose;
  const dismissibleRef = useRef(dismissible);
  dismissibleRef.current = dismissible;
  const go = (i: number) => {
    setAt(i);
    Animated.spring(y, { toValue: hang(i), useNativeDriver: ND, damping: 26, stiffness: 300 }).start();
  };
  const live = useRef({ stops, at, hang, go });
  live.current = { stops, at, hang, go };

  useEffect(() => {
    if (open) {
      setMounted(true);
      setAt(0);
      Animated.parallel([
        Animated.spring(y, { toValue: hang(0), useNativeDriver: ND, damping: 26, stiffness: 260, mass: 1 }),
        Animated.timing(fade, { toValue: 1, duration: 220, useNativeDriver: ND }),
      ]).start();
    } else if (mounted) {
      Animated.parallel([
        Animated.timing(y, { toValue: H, duration: 220, useNativeDriver: ND }),
        Animated.timing(fade, { toValue: 0, duration: 220, useNativeDriver: ND }),
      ]).start(() => setMounted(false));
    }
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true, // the handle area has nothing else to press
      onMoveShouldSetPanResponder: (_, g) => g.dy > 4 && Math.abs(g.dy) > Math.abs(g.dx),
      onPanResponderMove: (_, g) => {
        const to = live.current.hang(live.current.at) + g.dy;
        y.setValue(to > 0 ? to : to / 6); // resist a drag past the top
      },
      onPanResponderRelease: (_, g) => {
        const { stops: list, at: from, go: settle } = live.current;
        if (list) {
          const next = nextStop(list, list[from]! - g.dy / H, -g.vy / H);
          if (next >= 0) settle(next);
          else if (dismissibleRef.current) close.current();
          else settle(0);
          return;
        }
        if (dismissibleRef.current && (g.dy > 120 || g.vy > 0.9)) close.current();
        else Animated.spring(y, { toValue: 0, useNativeDriver: ND, damping: 24, stiffness: 300 }).start();
      },
    }),
  ).current;

  if (!mounted) return null;
  const top = stops ? stops.length - 1 : 0;
  const step = (by: 1 | -1) => go(Math.min(top, Math.max(0, at + by)));
  const handle = stops && {
    accessible: true,
    accessibilityRole: 'adjustable' as const,
    accessibilityLabel: title ? `${title}, height` : 'Sheet height',
    accessibilityValue: { min: 0, max: 100, now: Math.round(stops[at]! * 100), text: `${Math.round(stops[at]! * 100)}% of the screen` },
    accessibilityActions: [{ name: 'increment' }, { name: 'decrement' }],
    onAccessibilityAction: (e: { nativeEvent: { actionName: string } }) => step(e.nativeEvent.actionName === 'increment' ? 1 : -1),
    ...(Platform.OS === 'web' ? {
      tabIndex: 0,
      onKeyDown: (e: { key: string; preventDefault: () => void }) => {
        const by = e.key === 'ArrowUp' ? 1 : e.key === 'ArrowDown' ? -1 : 0;
        if (by) { e.preventDefault(); step(by); }
      },
    } as object : null),
  };
  return (
    <Modal transparent visible animationType="none" statusBarTranslucent navigationBarTranslucent onRequestClose={() => {
      if (dismissible) onClose();
    }}>
      <Animated.View style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: t.c.overlay, opacity: fade }}>
        <Pressable style={{ flex: 1 }} onPress={() => dismissible && onClose()} accessibilityRole="button" accessibilityLabel="Close" />
      </Animated.View>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, justifyContent: 'flex-end' }} pointerEvents="box-none">
        <Animated.View
          accessibilityViewIsModal
          style={{
            ...(stops ? { height: H * stops[top]! } : { maxHeight: H * 0.9 }),
            width: '100%',
            maxWidth: 640,
            alignSelf: 'center',
            backgroundColor: t.c.surface,
            ...(t.look.name === 'brutal' ? { borderWidth: 2, borderColor: t.c.ink } : null),
            borderTopLeftRadius: t.look.r(12),
            borderTopRightRadius: t.look.r(12),
            // The part below the screen is padding, so a list inside can still scroll to its end.
            paddingBottom: Math.max(insets.bottom, 16) + hang(at),
            transform: [{ translateY: y }],
          }}
        >
          <View {...pan.panHandlers} {...handle} style={{ ...({ userSelect: 'none', touchAction: 'none' } as object), minHeight: stops ? t.hit : undefined, paddingTop: 8, paddingBottom: title ? 4 : 12, alignItems: 'center' }}>
            <View style={{ width: 36, height: 5, borderRadius: 3, backgroundColor: t.c.muted, opacity: 0.5 }} />
            {title ? (
              <Text variant="headline" accessibilityRole="header" style={{ marginTop: 12, marginBottom: 8, alignSelf: 'center', paddingHorizontal: 16 }}>
                {title}
              </Text>
            ) : null}
          </View>
          <View style={{ paddingHorizontal: 16, flexShrink: 1 }}>{children}</View>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
