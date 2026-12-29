import { useEffect, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { Button } from './Button';
import { useReducedMotion } from './Progress';

export type ChatThreadProps = {
  /** MessageBubbles, a TypingIndicator, or anything else that belongs in the thread. */
  children: ReactNode;
  /** How many messages there are, so the button can say how many are new. */
  count: number;
  accessibilityLabel?: string;
};

/** Whether the thread keeps following: it lets go when the reader moves up and takes hold again at the end. */
export function follows(was: boolean, y: number, lastY: number, view: number, content: number) {
  if (y + view >= content - 48) return true;
  return y < lastY - 1 ? false : was;
}

/**
 * The scrolling part of a chat. It follows a reply as it grows, stops when someone scrolls up, and offers a way
 * back down. Put it in a <Screen scroll={false} padded={false}> with the composer as its footer.
 */
export function ChatThread({ children, count, accessibilityLabel = 'Messages' }: ChatThreadProps) {
  const reduced = useReducedMotion();
  const ref = useRef<ComponentRef<typeof ScrollView>>(null);
  const lastY = useRef(0);
  const first = useRef(true);
  const pinned = useRef(true);
  const [away, setAway] = useState(false);
  const [seen, setSeen] = useState(count);
  const fresh = Math.max(0, count - seen);
  useEffect(() => {
    if (!away) setSeen(count);
  }, [away, count]);

  const toEnd = (animated: boolean) => ref.current?.scrollToEnd({ animated: animated && !reduced });
  const keep = () => {
    if (!pinned.current) return;
    toEnd(!first.current); // the first draw starts at the end, without a ride down
    first.current = false;
  };
  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        ref={ref}
        role="log"
        accessibilityLabel={accessibilityLabel}
        contentContainerStyle={{ flexGrow: 1, justifyContent: 'flex-end', padding: 16 }}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        scrollEventThrottle={16}
        onContentSizeChange={keep}
        onLayout={keep} // the keyboard opening makes the thread shorter
        onScroll={({ nativeEvent: n }) => {
          pinned.current = follows(pinned.current, n.contentOffset.y, lastY.current, n.layoutMeasurement.height, n.contentSize.height);
          lastY.current = n.contentOffset.y;
          setAway(!pinned.current);
        }}
      >
        {children}
      </ScrollView>
      {away ? (
        <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, bottom: 12, alignItems: 'center' }}>
          <Button size="sm" style={{ alignSelf: 'center' }} accessibilityLabel={fresh ? `${fresh} new, go to the latest` : 'Go to the latest'} onPress={() => { pinned.current = true; setAway(false); toEnd(true); }}>
            {fresh ? `${fresh} new` : 'Latest'}
          </Button>
        </View>
      ) : null}
    </View>
  );
}
