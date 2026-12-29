import { Fragment, type ReactNode } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useTheme } from '../theme';
import { haptic } from '../haptics';
import { Glyph, type GlyphName } from './Glyph';

export type ToolbarAction = {
  /** Read out by screen readers. */
  label: string;
  /** A built-in glyph, or a function that draws your own icon in the colour and size it is given. */
  icon: GlyphName | ((color: string, size: number) => ReactNode);
  onPress: () => void;
  /** Makes it a switch that is on or off, such as Bold. */
  on?: boolean;
  disabled?: boolean;
};
export type ToolbarProps = {
  /** Names the bar for screen readers, such as "Text style". */
  label: string;
  /** Actions that belong together, with a line between the groups. */
  groups: ToolbarAction[][];
};

/** A bar of actions for what is being edited. It scrolls sideways when they do not all fit. */
export function Toolbar({ label, groups }: ToolbarProps) {
  const t = useTheme();
  const edge = Number(t.look.card.borderWidth ?? 0);
  return (
    <View accessibilityRole="toolbar" accessibilityLabel={label} style={[t.look.card, { borderRadius: t.look.r(14), alignSelf: 'flex-start', maxWidth: '100%' }]}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" style={{ borderRadius: t.look.r(14) - edge }} contentContainerStyle={{ padding: 4, alignItems: 'center', gap: 4 }}>
        {groups.map((group, i) => (
          <Fragment key={i}>
            {i ? <View style={{ width: 1, height: 24, marginHorizontal: 4, backgroundColor: t.c.rule2 }} /> : null}
            {group.map((a) => {
              const color = a.on ? t.washInk() : t.c.ink;
              return (
                <Pressable
                  key={a.label}
                  onPress={() => { haptic('select'); a.onPress(); }}
                  disabled={a.disabled}
                  accessibilityRole={a.on === undefined ? 'button' : 'togglebutton'}
                  accessibilityLabel={a.label}
                  accessibilityState={{ disabled: !!a.disabled, ...(a.on === undefined ? null : { checked: a.on }) }}
                  {...(a.on === undefined ? null : ({ 'aria-pressed': a.on } as object))}
                  android_ripple={{ color: t.wash(t.c.ink) }}
                  style={({ pressed }) => ({ width: t.hit, height: t.hit, borderRadius: t.look.r(10), overflow: 'hidden', alignItems: 'center', justifyContent: 'center', backgroundColor: a.on ? t.wash() : pressed ? t.c.fill : 'transparent', opacity: a.disabled ? 0.35 : 1 })}
                >
                  {typeof a.icon === 'string' ? <Glyph name={a.icon} color={color} size={20} /> : a.icon(color, 20)}
                </Pressable>
              );
            })}
          </Fragment>
        ))}
      </ScrollView>
    </View>
  );
}
