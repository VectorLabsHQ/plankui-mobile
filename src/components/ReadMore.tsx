import { useRef, useState } from 'react';
import { LayoutAnimation, Pressable, View } from 'react-native';
import { useTheme } from '../theme';
import { Text } from './Text';

export type ReadMoreProps = {
  children: string;
  /** Lines shown while closed. */
  lines?: number;
  moreLabel?: string;
  lessLabel?: string;
  defaultOpen?: boolean;
};

/** Long text clamped to a few lines, with a Read more button that only shows when the text is cut off. */
export function ReadMore({ children, lines = 3, moreLabel = 'Read more', lessLabel = 'Show less', defaultOpen = false }: ReadMoreProps) {
  const t = useTheme();
  const [open, setOpen] = useState(defaultOpen);
  const [cut, setCut] = useState(false);
  const h = useRef({ full: 0, shown: 0 });
  const check = () => { if (!open) setCut(h.current.full > h.current.shown + 1); };
  return (
    <View style={{ gap: 6, alignItems: 'flex-start' }}>
      {/* An unclamped copy, out of sight: the button only shows when it is taller than the clamped text. */}
      <Text
        variant="subhead"
        aria-hidden
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={{ position: 'absolute', opacity: 0, left: 0, right: 0 }}
        pointerEvents="none"
        onLayout={(e) => { h.current.full = e.nativeEvent.layout.height; check(); }}
      >
        {children}
      </Text>
      <Text
        variant="subhead"
        tone="ink2"
        numberOfLines={open ? undefined : lines}
        onLayout={(e) => { if (!open) { h.current.shown = e.nativeEvent.layout.height; check(); } }}
      >
        {children}
      </Text>
      {cut || open ? (
        <Pressable
          onPress={() => {
            LayoutAnimation.configureNext(LayoutAnimation.create(200, 'easeInEaseOut', 'opacity'));
            setOpen(!open);
          }}
          accessibilityRole="button"
          accessibilityState={{ expanded: open }}
          hitSlop={12}
        >
          <Text variant="subhead" weight="500" style={{ color: t.washInk() }}>{open ? lessLabel : moreLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
