'use no memo'; // Animated values are mutated outside render; React Compiler memoisation freezes them.
import { useRef, useState } from 'react';
import { Animated, Easing, Pressable, View } from 'react-native';
import { ND, useTheme } from '../theme';
import { haptic } from '../haptics';
import { Text } from './Text';

export type HoldButtonProps = {
  children: string;
  /** Called once the button has been held for the whole duration. */
  onConfirm: () => void;
  /** How long to hold, in milliseconds. */
  duration?: number;
  /** Text shown after confirming. */
  doneLabel?: string;
  tone?: 'danger' | 'accent';
  disabled?: boolean;
};

/**
 * A button that has to be held, for actions a stray tap must not set off.
 * Screen readers cannot hold, so they activate it twice: the first time says what the second will do.
 */
export function HoldButton({ children, onConfirm, duration = 1200, doneLabel = 'Done', tone = 'danger', disabled }: HoldButtonProps) {
  const t = useTheme();
  const [w, setW] = useState(0);
  const [done, setDone] = useState(false);
  const [armed, setArmed] = useState(false);
  const p = useRef(new Animated.Value(0)).current;
  const color = t.c[tone];
  const brutal = t.look.name === 'brutal';
  const off = disabled || done;

  const confirm = () => {
    haptic('success');
    setDone(true);
    onConfirm();
  };
  const start = () => {
    haptic('tap');
    Animated.timing(p, { toValue: 1, duration, easing: Easing.linear, useNativeDriver: ND }).start(({ finished }) => finished && confirm());
  };
  const stop = () => {
    if (!done) Animated.timing(p, { toValue: 0, duration: 200, useNativeDriver: ND }).start();
  };

  return (
    <Pressable
      disabled={off}
      onPressIn={start}
      onPressOut={stop}
      accessibilityRole="button"
      accessibilityLabel={done ? doneLabel : armed ? `${children}. Activate again to confirm` : children}
      accessibilityHint={done ? undefined : 'Press and hold to confirm'}
      aria-disabled={off}
      accessibilityActions={[{ name: 'activate' }]}
      onAccessibilityAction={() => (armed ? confirm() : setArmed(true))}
      onLayout={(e) => setW(e.nativeEvent.layout.width)}
      style={[
        { height: 48, borderRadius: t.look.r(12), overflow: 'hidden', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24, backgroundColor: t.wash(color), opacity: disabled ? 0.4 : 1 },
        brutal ? { borderWidth: 2, borderColor: t.c.ink } : null,
        { userSelect: 'none' } as object,
      ]}
    >
      {w ? (
        <Animated.View
          pointerEvents="none"
          style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: w, backgroundColor: t.wash(color), transform: [{ translateX: p.interpolate({ inputRange: [0, 1], outputRange: [-w, 0] }) }] }}
        />
      ) : null}
      <View pointerEvents="none">
        <Text variant="headline" style={{ color: t.washInk(color) }} numberOfLines={1} accessibilityLiveRegion="polite">
          {done ? doneLabel : children}
        </Text>
      </View>
    </Pressable>
  );
}
