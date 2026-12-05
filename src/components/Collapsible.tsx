'use no memo';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, LayoutAnimation, Pressable, View } from 'react-native';
import { haptic } from '../haptics';
import { ND, useTheme } from '../theme';
import { Glyph } from './Glyph';
import { Text } from './Text';

export type CollapsibleProps = {
  /** The label of the button that shows and hides the content. */
  title: string;
  children: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
};

/** Shows and hides one section under a labelled button. For a list of sections, use Accordion. */
export function Collapsible({ title, children, open, defaultOpen = false, onOpenChange }: CollapsibleProps) {
  const t = useTheme();
  const [own, setOwn] = useState(defaultOpen);
  const on = open ?? own;
  const turn = useRef(new Animated.Value(on ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(turn, { toValue: on ? 1 : 0, duration: 200, useNativeDriver: ND }).start();
  }, [on, turn]);

  const toggle = () => {
    LayoutAnimation.configureNext(LayoutAnimation.create(200, 'easeInEaseOut', 'opacity'));
    haptic('select');
    if (open === undefined) setOwn(!on);
    onOpenChange?.(!on);
  };

  return (
    <View>
      <Pressable
        onPress={toggle}
        accessibilityRole="button"
        accessibilityState={{ expanded: on }}
        hitSlop={8}
        style={{ minHeight: t.hit, flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start' }}
      >
        <Text variant="subhead" tone="ink2" weight="500">{title}</Text>
        <Animated.View style={{ transform: [{ rotate: turn.interpolate({ inputRange: [0, 1], outputRange: ['90deg', '270deg'] }) }] }}>
          <Glyph name="chevron-right" color={t.c.muted} size={11} />
        </Animated.View>
      </Pressable>
      {on ? <View style={{ paddingBottom: 4 }}>{typeof children === 'string' ? <Text tone="ink2">{children}</Text> : children}</View> : null}
    </View>
  );
}
