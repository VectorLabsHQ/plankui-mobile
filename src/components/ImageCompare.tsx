'use no memo'; // The pan responder reads live values from a ref.
import { useRef, useState, type ReactNode } from 'react';
import { PanResponder, Platform, View } from 'react-native';
import { useTheme } from '../theme';
import { Glyph } from './Glyph';
import { Text } from './Text';

export type ImageCompareProps = {
  /** The earlier picture: an Image or any view that fills its box. */
  before: ReactNode;
  after: ReactNode;
  beforeLabel?: string;
  afterLabel?: string;
  /** Where the divider starts, 0 to 100. */
  defaultPosition?: number;
  /** Width divided by height of the frame. */
  ratio?: number;
};

/** Two pictures on top of each other with a divider to drag between them. */
export function ImageCompare({ before, after, beforeLabel = 'Before', afterLabel = 'After', defaultPosition = 50, ratio = 4 / 3 }: ImageCompareProps) {
  const t = useTheme();
  const [w, setW] = useState(0);
  const [at, setAt] = useState(defaultPosition);
  const ref = useRef({ w, x0: 0 });
  ref.current.w = w;
  const clamp = (v: number) => Math.max(0, Math.min(100, v));
  const set = (x: number) => ref.current.w && setAt(clamp((x / ref.current.w) * 100));
  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      // Sideways only, so the page still scrolls when a finger starts on the picture.
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > Math.abs(g.dy),
      onPanResponderGrant: (e) => { ref.current.x0 = e.nativeEvent.locationX; },
      onPanResponderMove: (_, g) => Math.abs(g.dx) > 4 && set(ref.current.x0 + g.dx),
      onPanResponderRelease: (_, g) => Math.abs(g.dx) <= 4 && Math.abs(g.dy) <= 4 && set(ref.current.x0),
    }),
  ).current;
  const keys = Platform.OS === 'web' ? {
    tabIndex: 0,
    onKeyDown: (e: { key: string; preventDefault: () => void }) => {
      const by = e.key === 'ArrowLeft' ? -5 : e.key === 'ArrowRight' ? 5 : 0;
      if (by) { e.preventDefault(); setAt((v) => clamp(v + by)); }
    },
  } : null;
  const fill = { position: 'absolute', top: 0, left: 0, height: '100%' } as const;
  const tag = (text: string, side: 'left' | 'right') => (
    <View style={{ position: 'absolute', bottom: 12, [side]: 12, paddingHorizontal: 8, paddingVertical: 4, borderRadius: t.look.r(4), backgroundColor: 'rgba(0,0,0,0.65)' }}>
      <Text variant="caption" weight="500" style={{ color: '#ffffff' }}>{text}</Text>
    </View>
  );
  return (
    <View
      {...pan.panHandlers}
      {...(keys as object)}
      onLayout={(e) => setW(e.nativeEvent.layout.width)}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={`${beforeLabel} and ${afterLabel}`}
      aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(at)} aria-valuetext={`${Math.round(at)}% ${beforeLabel}`}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => setAt((v) => clamp(v + (e.nativeEvent.actionName === 'increment' ? 10 : -10)))}
      style={[{ aspectRatio: ratio, borderRadius: t.look.r(16), overflow: 'hidden', backgroundColor: t.c.fill }, { touchAction: 'pan-y', userSelect: 'none', cursor: 'ew-resize' } as object]}
    >
      <View pointerEvents="none" style={[fill, { width: '100%' }]}>
        <View style={[fill, { width: '100%' }]}>{after}</View>
        {tag(afterLabel, 'right')}
        <View style={[fill, { width: `${at}%`, overflow: 'hidden' }]}>
          <View style={{ width: w, height: '100%' }}>
            {before}
            {tag(beforeLabel, 'left')}
          </View>
        </View>
        <View style={{ position: 'absolute', top: 0, bottom: 0, left: `${at}%`, width: 2, marginLeft: -1, backgroundColor: '#ffffff', alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: '#ffffff', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
            <Glyph name="chevron-left" size={12} color="#18181b" />
            <Glyph name="chevron-right" size={12} color="#18181b" />
          </View>
        </View>
      </View>
    </View>
  );
}
