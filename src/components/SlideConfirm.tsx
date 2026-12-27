'use no memo'; // Animated values are mutated outside render; React Compiler memoisation freezes them.
import { useRef, useState } from 'react';
import { ActivityIndicator, Animated, PanResponder, Platform, View } from 'react-native';
import { ND, useTheme } from '../theme';
import { haptic } from '../haptics';
import { Glyph } from './Glyph';
import { Text } from './Text';

export type SlideConfirmProps = {
  /** What sliding does, such as "Slide to pay $48.00". */
  label: string;
  doneLabel?: string;
  /** Called when the handle reaches the end. A rejected promise sends the handle back. */
  onConfirm: () => void | Promise<unknown>;
  disabled?: boolean;
};

const H = 56;
const PAD = 4;
const THUMB = H - PAD * 2;

/** Drag the handle across to confirm a payment or a booking. Screen readers and keyboards activate it instead. */
export function SlideConfirm({ label, doneLabel = 'Done', onConfirm, disabled }: SlideConfirmProps) {
  const t = useTheme();
  const [w, setW] = useState(0);
  const [state, setState] = useState<'idle' | 'busy' | 'done'>('idle');
  const x = useRef(new Animated.Value(0)).current;
  const end = Math.max(0, w - H);
  const off = disabled || state !== 'idle';

  const to = (v: number) => Animated.spring(x, { toValue: v, useNativeDriver: ND, damping: 24, stiffness: 260 }).start();
  const confirm = async () => {
    to(end);
    setState('busy');
    try {
      await onConfirm();
      haptic('success');
      setState('done');
    } catch {
      haptic('error');
      setState('idle');
      to(0);
    }
  };
  const ref = useRef({ off, end, confirm });
  ref.current = { off, end, confirm };

  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => !ref.current.off,
      onMoveShouldSetPanResponder: () => !ref.current.off,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => haptic('tap'),
      onPanResponderMove: (_, g) => x.setValue(Math.max(0, Math.min(ref.current.end, g.dx))),
      onPanResponderRelease: (_, g) => (ref.current.end > 0 && g.dx >= ref.current.end * 0.9 ? void ref.current.confirm() : to(0)),
      onPanResponderTerminate: () => to(0),
    }),
  ).current;

  const text = state === 'done' ? doneLabel : label;
  const keys = Platform.OS === 'web' ? { tabIndex: off ? -1 : 0, onKeyDown: (e: { key: string }) => e.key === 'Enter' && !off && void confirm() } : null;
  return (
    <View
      {...(keys as object)}
      onLayout={(e) => setW(e.nativeEvent.layout.width)}
      accessible
      accessibilityRole="button"
      accessibilityLabel={text}
      aria-disabled={off} aria-busy={state === 'busy'}
      accessibilityActions={[{ name: 'activate' }]}
      onAccessibilityAction={() => !off && void confirm()}
      style={[
        { height: H, borderRadius: t.look.r(16), backgroundColor: t.c.fill, justifyContent: 'center', opacity: disabled ? 0.4 : 1 },
        t.look.name === 'brutal' ? { borderWidth: 2, borderColor: t.c.ink } : null,
      ]}
    >
      <Text variant="callout" weight="500" tone="ink2" center numberOfLines={1} style={{ paddingHorizontal: H + 8 }}>{text}</Text>
      <Animated.View
        {...pan.panHandlers}
        style={[
          { position: 'absolute', left: PAD, width: THUMB, height: THUMB, borderRadius: t.look.r(12), backgroundColor: state === 'done' ? t.c.success : t.c.accent, alignItems: 'center', justifyContent: 'center', transform: [{ translateX: x }] },
          { cursor: 'grab', userSelect: 'none', touchAction: 'none' } as object,
        ]}
      >
        {state === 'busy' ? <ActivityIndicator color={t.c.onAccent} /> : <Glyph name={state === 'done' ? 'check' : 'arrow-right'} size={20} color={state === 'done' ? '#ffffff' : t.c.onAccent} />}
      </Animated.View>
    </View>
  );
}
