import { Children, useEffect, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { ScrollView, View, type StyleProp, type ViewStyle } from 'react-native';
import { useReducedMotion } from './Progress';

export type PagerProps = {
  /** One child for each page. */
  children: ReactNode;
  index: number;
  /** A swipe came to rest on another page. */
  onIndexChange: (index: number) => void;
  /** Give it flex: 1 to fill a screen; otherwise it is as tall as its tallest page. */
  style?: StyleProp<ViewStyle>;
};

/** Whole pages side by side that follow the finger. Set `index` from a SegmentedControl or PageControl to move it. */
export function Pager({ children, index, onIndexChange, style }: PagerProps) {
  const pages = Children.toArray(children);
  const still = useReducedMotion();
  const [w, setW] = useState(0);
  const ref = useRef<ComponentRef<typeof ScrollView>>(null);
  const at = useRef(index); // the page in view, so a swipe is not scrolled a second time
  const rest = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => {
    if (!w || at.current === index) return;
    at.current = index;
    ref.current?.scrollTo({ x: index * w, animated: !still });
  }, [index, w, still]);
  // A new width (rotation) keeps the same page.
  useEffect(() => { if (w) ref.current?.scrollTo({ x: at.current * w, animated: false }); }, [w]);
  useEffect(() => () => clearTimeout(rest.current), []);
  return (
    <View style={style} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
      <ScrollView
        ref={ref}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        scrollEventThrottle={16}
        style={{ flexGrow: 1 }}
        onScroll={(e) => {
          // The web has no momentum events, so the page is read once the scroll has been still for a moment.
          const x = e.nativeEvent.contentOffset.x;
          clearTimeout(rest.current);
          rest.current = setTimeout(() => {
            if (!w) return;
            const i = Math.min(pages.length - 1, Math.max(0, Math.round(x / w)));
            if (i !== at.current) { at.current = i; onIndexChange(i); }
          }, 80);
        }}
      >
        {w ? pages.map((p, i) => <View key={i} style={{ width: w }} aria-hidden={i !== index} importantForAccessibility={i === index ? 'auto' : 'no-hide-descendants'} accessibilityElementsHidden={i !== index}>{p}</View>) : null}
      </ScrollView>
    </View>
  );
}
