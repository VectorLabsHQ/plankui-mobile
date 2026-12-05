'use no memo';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, Easing, View } from 'react-native';
import { ND } from '../theme';
import { useReducedMotion } from './Progress';

export type MarqueeProps = {
  children: ReactNode;
  /** Seconds for one full loop. Larger is slower. */
  duration?: number;
  /** Scroll left to right instead. */
  reverse?: boolean;
  /** Space between items. */
  gap?: number;
};

/**
 * A row of logos, cards or words that scrolls on its own and loops without a seam.
 * The items are drawn twice; the copy is hidden from screen readers. With Reduce Motion on, the row stands still.
 */
export function Marquee({ children, duration = 30, reverse, gap = 16 }: MarqueeProps) {
  const reduced = useReducedMotion();
  const [w, setW] = useState(0);
  const x = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!w || reduced) {
      x.setValue(0);
      return;
    }
    x.setValue(0);
    const loop = Animated.loop(Animated.timing(x, { toValue: 1, duration: duration * 1000, easing: Easing.linear, useNativeDriver: ND }));
    loop.start();
    return () => loop.stop();
  }, [w, reduced, duration, x]);

  const translateX = x.interpolate({ inputRange: [0, 1], outputRange: reverse ? [-w, 0] : [0, -w] });
  const row = (copy: boolean) => (
    <View
      onLayout={copy ? undefined : (e) => setW(e.nativeEvent.layout.width)}
      accessibilityElementsHidden={copy}
      importantForAccessibility={copy ? 'no-hide-descendants' : 'auto'}
      style={{ flexDirection: 'row', alignItems: 'center', gap, paddingRight: gap }}
    >
      {children}
    </View>
  );

  return (
    <View style={{ overflow: 'hidden' }}>
      <Animated.View style={{ flexDirection: 'row', alignSelf: 'flex-start', transform: [{ translateX: reduced ? 0 : translateX }] }}>
        {row(false)}
        {row(true)}
      </Animated.View>
    </View>
  );
}
