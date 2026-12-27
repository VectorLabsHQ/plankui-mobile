'use no memo'; // The pan responder reads live values from a ref.
import { useRef, useState } from 'react';
import { PanResponder, View } from 'react-native';
import { Path, Svg } from 'react-native-svg';
import { useTheme } from '../theme';
import { Button } from './Button';
import { Text } from './Text';
import { TextField } from './TextField';

export type Signature = { kind: 'drawn'; svg: string } | { kind: 'typed'; name: string };
export type SignaturePadProps = {
  /** Called with an SVG of the drawn strokes or the typed name, or null once cleared. */
  onChange?: (signature: Signature | null) => void;
  label?: string;
};

const H = 176;

/** Sign with a finger, or type a name instead for anyone who cannot draw. */
export function SignaturePad({ onChange, label = 'Signature' }: SignaturePadProps) {
  const t = useTheme();
  const [typing, setTyping] = useState(false);
  const [name, setName] = useState('');
  const [paths, setPaths] = useState<string[]>([]);
  const [w, setW] = useState(0);
  const ref = useRef({ x: 0, y: 0, w, paths, onChange });
  ref.current = { ...ref.current, w, paths, onChange };

  // One source of truth for strokes: the ref is written first, so a release never reads a stale render.
  const write = (next: string[]) => { ref.current.paths = next; setPaths(next); };
  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (e) => {
        const { locationX: x, locationY: y } = e.nativeEvent;
        Object.assign(ref.current, { x, y });
        write([...ref.current.paths, `M${x.toFixed(1)} ${y.toFixed(1)}h0.1`]);
      },
      onPanResponderMove: (_, g) => {
        const r = ref.current;
        const x = Math.max(0, Math.min(r.w, r.x + g.dx));
        const y = Math.max(0, Math.min(H, r.y + g.dy));
        write([...r.paths.slice(0, -1), `${r.paths[r.paths.length - 1]}L${x.toFixed(1)} ${y.toFixed(1)}`]);
      },
      onPanResponderRelease: () => {
        const r = ref.current;
        r.onChange?.({ kind: 'drawn', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${Math.round(r.w)} ${H}" fill="none" stroke="#000" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="${r.paths.join('')}"/></svg>` });
      },
    }),
  ).current;

  const clear = () => { write([]); setName(''); onChange?.(null); };
  return (
    <View style={{ gap: 8 }}>
      {typing ? (
        <TextField label={label} value={name} onChangeText={(v) => { setName(v); onChange?.(v.trim() ? { kind: 'typed', name: v.trim() } : null); }} autoComplete="name" hint="Your typed name counts as your signature." />
      ) : (
        <>
          <Text variant="footnote" tone="ink2" weight="500">{label}</Text>
          <View
            {...pan.panHandlers}
            onLayout={(e) => setW(e.nativeEvent.layout.width)}
            accessible
            accessibilityRole="image"
            accessibilityLabel={paths.length ? `${label}, signed` : `${label}, empty. Use Type instead if you cannot draw.`}
            style={[{ height: H, borderRadius: t.look.r(12), overflow: 'hidden', ...t.look.field }, { touchAction: 'none', cursor: 'crosshair' } as object]}
          >
            <View pointerEvents="none" style={{ position: 'absolute', left: 24, right: 24, bottom: 48, height: 1, backgroundColor: t.c.rule2 }} />
            <Svg width="100%" height={H} pointerEvents="none">
              <Path d={paths.join('')} fill="none" stroke={t.c.ink} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
            </Svg>
          </View>
        </>
      )}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Button variant="plain" size="sm" onPress={() => { clear(); setTyping(!typing); }}>{typing ? 'Draw instead' : 'Type instead'}</Button>
        <Button variant="plain" size="sm" disabled={!paths.length && !name} onPress={clear}>Clear</Button>
      </View>
    </View>
  );
}
