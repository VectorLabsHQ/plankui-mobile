import { Pressable, View } from 'react-native';
import { useTheme } from '../theme';
import { haptic } from '../haptics';
import { Glyph } from './Glyph';
import { Text } from './Text';

type Props = {
  label: string;
  /** What is chosen, or undefined to show the placeholder. */
  text?: string;
  placeholder: string;
  open: boolean;
  onPress: () => void;
  hint?: string;
  error?: string;
  disabled?: boolean;
};

/** The closed state of a field that opens a sheet: Select, MultiSelect and DateTimeField share it. */
export function FieldButton({ label, text, placeholder, open, onPress, hint, error, disabled }: Props) {
  const t = useTheme();
  const ripple = t.os === 'android'; // ripple instead of a fade
  return (
    <View style={{ gap: 8, opacity: disabled ? 0.5 : 1 }}>
      <Text variant="footnote" tone={error ? 'danger' : 'ink2'} weight="500">
        {label}
      </Text>
      <Pressable
        disabled={disabled}
        onPress={() => {
          haptic('select');
          onPress();
        }}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${text ?? placeholder}`}
        accessibilityHint={error ?? hint}
        aria-disabled={!!disabled} aria-expanded={open}
        android_ripple={{ color: t.wash(t.c.ink) }}
        style={({ pressed }) => ({
          minHeight: 44,
          paddingHorizontal: 12,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8,
          overflow: 'hidden',
          ...(t.look.field),
          borderRadius: t.look.r(10),
          borderWidth: Math.max(1.5, Number(t.look.field.borderWidth ?? 0)),
          borderColor: error ? t.c.danger : (t.look.field.borderColor as string),
          backgroundColor: (t.look.field.backgroundColor as string),
          opacity: pressed && !ripple ? 0.7 : 1,
        })}
      >
        <Text style={{ flex: 1, fontSize: 16, color: text ? t.c.ink : t.c.muted }} numberOfLines={1}>
          {text ?? placeholder}
        </Text>
        <View style={{ transform: [{ rotate: '90deg' }] }}>
          <Glyph name="chevron-right" color={t.c.muted} size={12} />
        </View>
      </Pressable>
      {error || hint ? (
        <Text variant="footnote" tone={error ? 'danger' : 'muted'} accessibilityLiveRegion={error ? 'polite' : 'none'}>
          {error ?? hint}
        </Text>
      ) : null}
    </View>
  );
}
