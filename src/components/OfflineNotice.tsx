import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { useTheme } from '../theme';
import { Button } from './Button';
import { Glyph } from './Glyph';
import { Text } from './Text';

export type OfflineNoticeProps = {
  /** From your network library, such as useNetworkState in expo-network. */
  offline: boolean;
  /** Changes waiting to be sent. */
  waiting?: number;
  onRetry?: () => void;
  /** What still works. Default "You can keep working. Changes are sent later." */
  message?: string;
};

/** Tells people the connection is gone, what still works, and for a moment that it is back. */
export function OfflineNotice({ offline, waiting = 0, onRetry, message = 'You can keep working. Changes are sent later.' }: OfflineNoticeProps) {
  const t = useTheme();
  const [back, setBack] = useState(false);
  const was = useRef(offline);
  useEffect(() => {
    if (was.current === offline) return;
    was.current = offline;
    setBack(!offline);
    if (offline) return;
    const id = setTimeout(() => setBack(false), 3000);
    return () => clearTimeout(id);
  }, [offline]);
  const shown = offline || back;
  const color = offline ? t.c.warning : t.c.success;
  return (
    // Always mounted, so screen readers hear the change. Out of the flow while empty, so it leaves no gap.
    <View accessibilityLiveRegion="polite" style={shown ? null : { position: 'absolute' }}>
      {shown ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12, borderRadius: t.look.r(12), backgroundColor: t.wash(color), ...(t.look.name === 'brutal' ? { borderWidth: 2, borderColor: t.c.ink } : null) }}>
          <Glyph name={offline ? 'alert' : 'circle-check'} color={t.washInk(color)} size={20} />
          <View style={{ flex: 1, gap: 4 }}>
            <Text variant="subhead" weight="600">{offline ? 'You are offline' : 'You are back online'}</Text>
            {offline ? <Text variant="footnote" tone="ink2">{waiting ? `${waiting} ${waiting === 1 ? 'change' : 'changes'} waiting to be sent.` : message}</Text> : null}
          </View>
          {offline && onRetry ? <Button size="sm" variant="tinted" onPress={onRetry}>Try again</Button> : null}
        </View>
      ) : null}
    </View>
  );
}
