import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { FieldButton } from './FieldButton';
import { ListItem } from './List';
import { Sheet } from './Sheet';

export type SelectOption = { value: string; label: string; description?: string; disabled?: boolean };

export type SelectProps = {
  label: string;
  value: string | null;
  options: SelectOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  hint?: string;
  error?: string;
  disabled?: boolean;
};

/**
 * A field that opens a sheet of options and closes on a pick. Looks like TextField
 * with a chevron, so forms stay one style.
 */
export function Select({ label, value, options, onChange, placeholder = 'Choose', hint, error, disabled }: SelectProps) {
  const [open, setOpen] = useState(false);
  const current = options.find((o) => o.value === value);
  return (
    <View>
      <FieldButton label={label} text={current?.label} placeholder={placeholder} open={open} onPress={() => setOpen(true)} hint={hint} error={error} disabled={disabled} />
      <Sheet open={open} onClose={() => setOpen(false)} title={label}>
        <ScrollView style={{ marginHorizontal: -16 }} accessibilityRole="radiogroup">
          {options.map((o) => (
            <View key={o.value} style={{ opacity: o.disabled ? 0.4 : 1 }} pointerEvents={o.disabled ? 'none' : 'auto'}>
              <ListItem
                title={o.label}
                subtitle={o.description}
                selected={o.value === value}
                onPress={() => {
                  onChange(o.value);
                  setOpen(false);
                }}
              />
            </View>
          ))}
        </ScrollView>
      </Sheet>
    </View>
  );
}
