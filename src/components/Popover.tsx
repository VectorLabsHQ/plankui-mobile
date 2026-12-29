import { useEffect, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Dimensions, Modal, Pressable, View } from 'react-native';
import { useTheme } from '../theme';
import { placeTip } from './Coachmark';
import { Text } from './Text';

export type PopoverProps = {
  /** What it hangs from, usually the button that opens it. */
  anchor: ReactNode;
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  /** Width of the panel. Never wider than the screen. Default 280. */
  width?: number;
};

type Box = { x: number; y: number; w: number; h: number };

/** A small panel beside the button that opened it, for a short choice or an explanation. The screen behind stays as it is. */
export function Popover({ anchor, open, onClose, title, children, width = 280 }: PopoverProps) {
  const t = useTheme();
  const target = useRef<ComponentRef<typeof View>>(null);
  const [at, setAt] = useState<Box | null>(null);
  const [height, setHeight] = useState(0);
  useEffect(() => {
    if (open) target.current?.measureInWindow((x, y, w, h) => setAt({ x, y, w, h }));
    else setAt(null);
  }, [open]);
  const screen = Dimensions.get('window');
  const w = Math.min(width, screen.width - 32);
  const place = at && placeTip(at, { w, h: height }, { w: screen.width, h: screen.height }, 8);
  return (
    <>
      <View ref={target} collapsable={false} style={{ alignSelf: 'flex-start' }}>{anchor}</View>
      {place ? (
        <Modal transparent visible animationType="fade" statusBarTranslucent navigationBarTranslucent onRequestClose={onClose}>
          <Pressable style={{ flex: 1 }} onPress={onClose} accessibilityRole="button" accessibilityLabel={`Close ${title}`} />
          <View
            accessibilityViewIsModal
            onLayout={(e) => setHeight(e.nativeEvent.layout.height)}
            style={{
              position: 'absolute', left: place.left, top: place.top, width: w, maxHeight: screen.height - 32,
              opacity: height ? 1 : 0, // drawn once to learn its height
              padding: 16, gap: 12, borderRadius: t.look.r(16), backgroundColor: t.c.surface,
              ...(t.look.name === 'brutal'
                ? { borderWidth: 2, borderColor: t.c.ink, boxShadow: `4px 4px 0 0 ${t.c.ink}` }
                : { borderWidth: 1, borderColor: t.c.rule, boxShadow: `0 12px 32px -8px rgba(0,0,0,${t.scheme === 'dark' ? 0.6 : 0.2})` }),
            }}
          >
            <Text variant="headline" accessibilityRole="header">{title}</Text>
            {children}
          </View>
        </Modal>
      ) : null}
    </>
  );
}
