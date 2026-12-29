import { useRef, useState } from 'react';
import { PanResponder, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useTheme } from '../theme';
import { Button } from './Button';
import { Card } from './Card';
import { IconButton } from './IconButton';
import { Text } from './Text';

export type AudioPlayerProps = {
  title: string;
  playing: boolean;
  onToggle: () => void;
  /** Where the recording is, in seconds. */
  position: number;
  /** Its length in seconds. */
  duration: number;
  onSeek: (seconds: number) => void;
  /** Loudness along the recording, from 0 to 1. Without it the player shows a plain bar. */
  peaks?: number[];
  speed?: number;
  /** Adds a button that steps through the speeds. */
  onSpeed?: (speed: number) => void;
  speeds?: number[];
  /** Shown in place of the times, for example when the file cannot be loaded. */
  error?: string;
};

/** Seconds as 0:07, 12:30 or 1:02:05. */
export function clock(s: number) {
  const n = Number.isFinite(s) ? Math.max(0, Math.floor(s)) : 0;
  const two = (x: number) => String(x).padStart(2, '0');
  return n >= 3600 ? `${Math.floor(n / 3600)}:${two(Math.floor(n / 60) % 60)}:${two(n % 60)}` : `${Math.floor(n / 60)}:${two(n % 60)}`;
}

/**
 * The controls of one recording: its shape, where you are in it, and a speed button.
 * The sound itself comes from your audio library: pass its state in and call it from onToggle and onSeek.
 */
export function AudioPlayer({ title, playing, onToggle, position, duration, onSeek, peaks, speed = 1, onSpeed, speeds = [1, 1.25, 1.5, 2], error }: AudioPlayerProps) {
  const t = useTheme();
  const [w, setW] = useState(0);
  const live = useRef({ w, duration, onSeek, x0: 0 });
  live.current = { ...live.current, w, duration, onSeek };
  const seek = (s: number) => live.current.onSeek(Math.min(live.current.duration, Math.max(0, s)));
  const to = (x: number) => { if (live.current.w) seek((x / live.current.w) * live.current.duration); };
  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (e) => { live.current.x0 = e.nativeEvent.locationX; to(live.current.x0); },
      onPanResponderMove: (_, g) => to(live.current.x0 + g.dx),
    }),
  ).current;
  const done = duration ? Math.min(1, position / duration) : 0;
  const brutal = t.look.name === 'brutal';
  return (
    <Card style={{ gap: 12 }}>
      <Text variant="subhead" weight="600" numberOfLines={1}>{title}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <IconButton icon={(c, n) => <Svg width={n} height={n} viewBox="0 0 24 24" fill={c}><Path d={playing ? 'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z' : 'M8 5.2v13.6L19 12z'} /></Svg>} variant="filled" disabled={!!error} accessibilityLabel={playing ? 'Pause' : 'Play'} onPress={onToggle} />
        <View
          {...(error ? null : pan.panHandlers)}
          onLayout={(e) => setW(e.nativeEvent.layout.width)}
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel="Position"
          accessibilityValue={{ min: 0, max: Math.round(duration), now: Math.round(position), text: `${clock(position)} of ${clock(duration)}` }}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          onAccessibilityAction={(e) => seek(position + (e.nativeEvent.actionName === 'increment' ? 5 : -5))}
          style={[{ flex: 1, height: 44, flexDirection: 'row', alignItems: 'center', gap: 1 }, { cursor: 'pointer', userSelect: 'none', touchAction: 'none' } as object]}
        >
          {peaks?.length ? peaks.map((p, i) => (
            <View key={i} pointerEvents="none" style={{ flex: 1, height: `${Math.max(8, p * 100)}%`, borderRadius: brutal ? 0 : 2, backgroundColor: (i + 0.5) / peaks.length <= done ? t.c.accent : t.c.rule2 }} />
          )) : (
            <View pointerEvents="none" style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: t.c.fill, overflow: 'hidden' }}>
              <View style={{ width: `${done * 100}%`, height: '100%', backgroundColor: t.c.accent }} />
            </View>
          )}
        </View>
        {onSpeed ? <Button size="sm" variant="plain" accessibilityLabel={`Speed, ${speed} times`} onPress={() => onSpeed(speeds[(speeds.indexOf(speed) + 1) % speeds.length]!)}>{`${speed}×`}</Button> : null}
      </View>
      {error ? <Text variant="footnote" tone="danger">{error}</Text> : (
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text variant="footnote" tone="muted" style={{ fontVariant: ['tabular-nums'] }}>{clock(position)}</Text>
          <Text variant="footnote" tone="muted" style={{ fontVariant: ['tabular-nums'] }}>{clock(duration)}</Text>
        </View>
      )}
    </Card>
  );
}
