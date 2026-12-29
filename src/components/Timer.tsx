import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { haptic } from '../haptics';
import { clock } from './AudioPlayer';
import { Button } from './Button';
import { Card } from './Card';
import { ProgressCircle } from './Measure';
import { Text } from './Text';

export type TimerProps = {
  /** Length in seconds. */
  seconds: number;
  label: string;
  /** Called once when the time is up. Play your sound or send your notification here. */
  onDone?: () => void;
  autoStart?: boolean;
  /** Seconds the extra button adds. 0 hides it. Default 60. */
  extra?: number;
};

/** Seconds left until `end`, rounded up so it shows 0:01 until the very end. */
export function secondsLeft(end: number, now: number) {
  return Math.max(0, Math.ceil((end - now) / 1000));
}

/** A countdown with a ring, pause and one more minute. It counts from the clock, so time in the background is not lost. */
export function Timer({ seconds, label, onDone, autoStart = false, extra = 60 }: TimerProps) {
  const [total, setTotal] = useState(seconds);
  const [left, setLeft] = useState(seconds);
  const [end, setEnd] = useState<number | null>(() => (autoStart ? Date.now() + seconds * 1000 : null));
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    if (end === null) return;
    const id = setInterval(() => {
      const n = secondsLeft(end, Date.now());
      setLeft(n);
      if (n) return;
      setEnd(null);
      haptic('success');
      done.current?.();
    }, 200);
    return () => clearInterval(id);
  }, [end]);
  const running = end !== null;
  const over = left === 0;
  const reset = () => { setEnd(null); setTotal(seconds); setLeft(seconds); };
  const more = () => {
    setTotal((n) => n + extra);
    setLeft((n) => n + extra);
    setEnd((e) => (e === null ? (over ? Date.now() + extra * 1000 : null) : e + extra * 1000));
  };
  return (
    <Card style={{ alignItems: 'center', gap: 16, padding: 24 }}>
      <Text variant="headline" center>{label}</Text>
      <ProgressCircle value={left / total} size={176} thickness={8} accessibilityLabel={`${label}, ${clock(left)} left`}>
        <Text variant="largeTitle" style={{ fontVariant: ['tabular-nums'] }}>{clock(left)}</Text>
        <Text variant="footnote" tone="muted" accessibilityLiveRegion="polite">{over ? 'Time is up' : running ? 'Running' : left === total ? 'Ready' : 'Paused'}</Text>
      </ProgressCircle>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12 }}>
        {over ? <Button onPress={reset}>Set again</Button> : running
          ? <Button onPress={() => { setLeft(secondsLeft(end, Date.now())); setEnd(null); }}>Pause</Button>
          : <Button onPress={() => setEnd(Date.now() + left * 1000)}>{left === total ? 'Start' : 'Go on'}</Button>}
        {extra ? <Button variant="tinted" accessibilityLabel={`Add ${clock(extra)}`} onPress={more}>{`+${clock(extra)}`}</Button> : null}
        {!over && left !== total ? <Button variant="plain" onPress={reset}>Reset</Button> : null}
      </View>
    </Card>
  );
}
