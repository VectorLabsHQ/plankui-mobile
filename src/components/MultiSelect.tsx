import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { Button } from './Button';
import { Chip } from './Chip';
import { FieldButton } from './FieldButton';
import { ListItem } from './List';
import { SearchField } from './SearchField';
import type { SelectOption } from './Select';
import { Sheet } from './Sheet';
import { Text } from './Text';

export type MultiSelectProps = {
  label: string;
  values: string[];
  options: SelectOption[];
  onChange: (values: string[]) => void;
  placeholder?: string;
  /** Shows a search field above the options. Default: on past eight options. */
  search?: boolean;
  hint?: string;
  error?: string;
  disabled?: boolean;
};

/** A field for several choices: it opens a sheet to search and tick, and shows the picks as chips below. */
export function MultiSelect({ label, values, options, onChange, placeholder = 'Choose', search = options.length > 8, hint, error, disabled }: MultiSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const picked = options.filter((o) => values.includes(o.value));
  const q = query.trim().toLowerCase();
  const list = q ? options.filter((o) => o.label.toLowerCase().includes(q)) : options;
  const flip = (v: string) => onChange(values.includes(v) ? values.filter((x) => x !== v) : [...values, v]);
  const show = () => {
    setQuery('');
    setOpen(true);
  };
  return (
    <View style={{ gap: 8 }}>
      <FieldButton label={label} text={picked.length ? `${picked.length} chosen` : undefined} placeholder={placeholder} open={open} onPress={show} hint={hint} error={error} disabled={disabled} />
      {picked.length ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, opacity: disabled ? 0.5 : 1 }} pointerEvents={disabled ? 'none' : 'auto'}>
          {picked.map((o) => <Chip key={o.value} label={o.label} onRemove={() => flip(o.value)} />)}
        </View>
      ) : null}
      <Sheet open={open} onClose={() => setOpen(false)} title={label}>
        {search ? <SearchField value={query} onChangeText={setQuery} placeholder={`Search ${label.toLowerCase()}`} /> : null}
        <ScrollView style={{ marginHorizontal: -16, flexShrink: 1 }} keyboardShouldPersistTaps="handled">
          {list.map((o) => (
            <View key={o.value} style={{ opacity: o.disabled ? 0.4 : 1 }} pointerEvents={o.disabled ? 'none' : 'auto'}>
              <ListItem title={o.label} subtitle={o.description} selected={values.includes(o.value)} onPress={() => flip(o.value)} />
            </View>
          ))}
          {list.length ? null : <Text tone="muted" center style={{ padding: 24 }}>Nothing matches “{query.trim()}”.</Text>}
        </ScrollView>
        <View style={{ flexDirection: 'row', gap: 8, paddingTop: 12 }}>
          <Button variant="tinted" style={{ flex: 1 }} disabled={!values.length} onPress={() => onChange([])}>Clear</Button>
          <Button style={{ flex: 1 }} onPress={() => setOpen(false)}>Done</Button>
        </View>
      </Sheet>
    </View>
  );
}
