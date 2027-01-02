import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Platform, View } from 'react-native';
import { useTheme, type TypeVariant } from '../theme';
import { Chip, ChipRow } from './Chip';
import { ListSection } from './List';
import { Text } from './Text';

/** Everything a screen that loads data can be: full of it, still waiting, without any, broken, out of reach, or not for this person. */
export type ScreenState = 'ready' | 'loading' | 'empty' | 'error' | 'offline' | 'denied';

/** What a screen takes, so the same file works with your data and with the switch. */
export type ScreenStateProps = {
  state?: ScreenState;
  /** The screen asks for another state: "loading" from Try again, "offline" to show the saved copy. */
  onStateChange?: (state: ScreenState) => void;
};

export const screenStates: { value: ScreenState; label: string }[] = [
  { value: 'ready', label: 'Full' }, { value: 'loading', label: 'Loading' }, { value: 'empty', label: 'Empty' },
  { value: 'error', label: 'Error' }, { value: 'offline', label: 'Offline' }, { value: 'denied', label: 'No access' },
];

export type StateSwitchProps = {
  value: ScreenState;
  onValueChange: (state: ScreenState) => void;
  /** The states to offer. All six unless you say so. */
  states?: ScreenState[];
};

/** Shows a screen in each of its states, so none is forgotten. For your own eyes while you build, not for customers. */
export function StateSwitch({ value, onValueChange, states }: StateSwitchProps) {
  return (
    <View accessibilityLabel="State of this screen">
      <ChipRow>
        {screenStates.filter((s) => !states || states.includes(s.value)).map((s) => <Chip key={s.value} label={s.label} selected={s.value === value} onPress={() => onValueChange(s.value)} />)}
      </ChipRow>
    </View>
  );
}

/** Joins a switch to a screen. Loading picked on the switch stays; loading asked for by Try again ends after `wait`. */
export function useScreenState(start: ScreenState = 'ready', wait = 1200) {
  const [state, setState] = useState(start);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const pick = useCallback((next: ScreenState) => { clearTimeout(timer.current); setState(next); }, []);
  const ask = useCallback((next: ScreenState) => {
    pick(next);
    if (next === 'loading') timer.current = setTimeout(() => setState('ready'), wait);
  }, [pick, wait]);
  useEffect(() => () => clearTimeout(timer.current), []);
  return { pick, switchProps: { value: state, onValueChange: pick }, screenProps: { state, onStateChange: ask } };
}

/** Says the state out loud to people who use a screen reader. Shows nothing. */
export function ScreenStatus({ children }: { children: string }) {
  const first = useRef(true);
  useEffect(() => {
    // VoiceOver has no live regions, so it is told directly. The first state is simply the screen that opened.
    if (!first.current && Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(children);
    first.current = false;
  }, [children]);
  return (
    <View accessibilityLiveRegion="polite" pointerEvents="none" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', opacity: 0.01 }}>
      <Text variant="caption">{children}</Text>
    </View>
  );
}

/**
 * Holds what people do while they are offline and hands it over once they are back.
 * shortcut: the list lives in memory, keep it in your app's storage if it must survive a restart.
 */
export function useOutbox<T>(offline: boolean, onSend?: (items: T[]) => void) {
  const [waiting, setWaiting] = useState<T[]>([]);
  const send = useRef(onSend);
  useEffect(() => { send.current = onSend; });
  useEffect(() => {
    if (offline || !waiting.length) return;
    send.current?.(waiting);
    setWaiting([]);
  }, [offline, waiting]);
  return {
    waiting,
    add: (...items: T[]) => setWaiting((w) => [...w, ...items.filter((i) => !w.includes(i))]),
    remove: (item: T) => setWaiting((w) => w.filter((i) => i !== item)),
  };
}

export type PlaceholderProps = {
  /** Takes the height of one line of this text, so nothing moves when the words arrive. */
  text?: TypeVariant;
  width?: number | `${number}%`;
  /** For a picture or a button, in place of `text`. */
  height?: number;
  circle?: boolean;
  radius?: number;
};

/** A still grey shape where something is about to be. */
export function Placeholder({ text, width = '100%', height = 16, circle, radius = 6 }: PlaceholderProps) {
  const t = useTheme();
  const size = text ? t.type[text] : undefined;
  const tall = size ? Math.round((size.fontSize ?? 16) * 0.8) : height;
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" aria-hidden style={{ width: circle ? height : width, height: size?.lineHeight ?? height, justifyContent: 'center' }}>
      <View style={{ height: tall, borderRadius: circle ? height / 2 : t.look.r(radius), backgroundColor: t.c.fill }} />
    </View>
  );
}

export type PlaceholderRowsProps = {
  count?: number;
  /** A section title that is known already. */
  title?: string;
  /** 1 for a title, 2 for a title and a line under it. */
  lines?: 1 | 2;
  /** Size of the picture or face in front. */
  left?: number;
  /** The one in front is round. */
  face?: boolean;
  /** Width of what sits at the end: a price, a badge. */
  right?: number;
  /** Stands in for a DataTable or a TreeList: one line a row, and no space under the card. */
  table?: boolean;
};

// Uneven on purpose, so the rows read as text. The widths repeat after five.
const WIDTHS = [58, 72, 46, 64, 52] as const;
const Row = ({ i, lines, left, face, right, table }: PlaceholderRowsProps & { i: number }) => {
  const t = useTheme();
  return (
    <View style={{ minHeight: table ? 48 : lines === 2 ? 60 : 44, paddingHorizontal: 16, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      {left ? <Placeholder width={left} height={left} circle={face} radius={10} /> : null}
      <View style={{ flex: 1, gap: 4 }}>
        <Placeholder text={table ? 'callout' : 'body'} width={`${WIDTHS[i % 5]!}%`} />
        {lines === 2 ? <Placeholder text="subhead" width={`${WIDTHS[(i + 2) % 5]! - 10}%`} /> : null}
      </View>
      {right ? <Placeholder text="subhead" width={right} /> : null}
    </View>
  );
};

/** The rows of a ListSection before they arrive, in the same size. */
export function PlaceholderRows({ count = 4, title, lines = 2, table, ...row }: PlaceholderRowsProps) {
  return (
    <View style={table ? { marginBottom: -16 } : null}>
      <ListSection title={title}>{Array.from({ length: count }, (_, i) => <Row key={i} i={i} lines={table ? 1 : lines} table={table} {...row} />) as ReactNode}</ListSection>
    </View>
  );
}
