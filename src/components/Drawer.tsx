'use no memo'; // Animated values are mutated outside render; React Compiler memoisation freezes them.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, Dimensions, Modal, PanResponder, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ND, useTheme } from '../theme';
import { IconButton } from './IconButton';
import { useReducedMotion } from './Progress';
import { Text } from './Text';

export type DrawerProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  /** Edge it slides in from. Default left. */
  side?: 'left' | 'right';
  /** Stays at the foot while the rest scrolls, such as an account row. */
  footer?: ReactNode;
};

/** Whether letting go closes the drawer: `out` is the drag towards its own edge as a share of its width, `speed` in points a millisecond. */
export function drawerCloses(out: number, speed: number) {
  return speed > 0.5 || (out > 0.4 && speed > -0.2);
}

/** A panel from the side for places to go or filters. Closes on a swipe to its edge, a tap outside, Android back or Escape. */
export function Drawer({ open, onClose, title, children, side = 'left', footer }: DrawerProps) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const still = useReducedMotion();
  const W = Math.min(320, Dimensions.get('window').width - 56); // leaves room to tap outside
  const sign = side === 'left' ? -1 : 1;
  const [mounted, setMounted] = useState(open);
  const out = useRef(new Animated.Value(1)).current; // 0 open, 1 gone
  const live = useRef({ onClose, W, sign });
  live.current = { onClose, W, sign };

  useEffect(() => {
    if (open) setMounted(true);
    else if (!mounted) return;
    Animated.timing(out, { toValue: open ? 0 : 1, duration: still ? 0 : open ? 280 : 200, useNativeDriver: ND }).start(({ finished }) => { if (finished && !open) setMounted(false); });
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => g.dx * live.current.sign > 8 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
      onPanResponderMove: (_, g) => out.setValue(Math.min(1, Math.max(0, (g.dx * live.current.sign) / live.current.W))),
      onPanResponderRelease: (_, g) => {
        if (drawerCloses((g.dx * live.current.sign) / live.current.W, g.vx * live.current.sign)) live.current.onClose();
        else Animated.spring(out, { toValue: 0, useNativeDriver: ND, damping: 26, stiffness: 300 }).start();
      },
      onPanResponderTerminate: () => Animated.spring(out, { toValue: 0, useNativeDriver: ND, damping: 26, stiffness: 300 }).start(),
    }),
  ).current;

  if (!mounted) return null;
  const inner = side === 'left' ? 'Right' : 'Left';
  return (
    <Modal transparent visible animationType="none" statusBarTranslucent navigationBarTranslucent onRequestClose={onClose}>
      <Animated.View style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: t.c.overlay, opacity: out.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }) }}>
        <Pressable style={{ flex: 1 }} onPress={onClose} accessibilityRole="button" accessibilityLabel="Close" />
      </Animated.View>
      <Animated.View
        {...pan.panHandlers}
        accessibilityViewIsModal
        style={{
          position: 'absolute', top: 0, bottom: 0, [side]: 0, width: W,
          backgroundColor: t.c.surface,
          [`borderTop${inner}Radius`]: t.look.r(16),
          [`borderBottom${inner}Radius`]: t.look.r(16),
          ...(t.look.name === 'brutal' ? { [`border${inner}Width`]: 2, borderColor: t.c.ink } : null),
          paddingTop: insets.top + 8,
          paddingBottom: Math.max(insets.bottom, 16),
          transform: [{ translateX: out.interpolate({ inputRange: [0, 1], outputRange: [0, W * sign] }) }],
        }}
      >
        <View style={{ minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: 24, paddingRight: 8 }}>
          <Text variant="headline" accessibilityRole="header" numberOfLines={1} style={{ flex: 1 }}>{title}</Text>
          <IconButton icon="close" variant="plain" accessibilityLabel={`Close ${title}`} onPress={onClose} />
        </View>
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 8, gap: 8 }} keyboardShouldPersistTaps="handled">{children}</ScrollView>
        {footer ? <View style={{ paddingHorizontal: 8, paddingTop: 8, borderTopWidth: 0.5, borderColor: t.c.rule }}>{footer}</View> : null}
      </Animated.View>
    </Modal>
  );
}
