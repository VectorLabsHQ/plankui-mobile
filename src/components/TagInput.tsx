import { useState } from 'react';
import { View } from 'react-native';
import { Chip, ChipRow } from './Chip';
import { TextField } from './TextField';

export type TagInputProps = {
  label: string;
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
  /** Offered under the field while they are not picked yet. */
  suggestions?: string[];
  /** Most tags allowed. */
  max?: number;
  hint?: string;
  error?: string;
};

/** Adds what was typed or pasted: split at commas and new lines, trimmed, without repeats, up to `max`. */
export function addTags(value: string[], text: string, max = Infinity) {
  const out = [...value];
  for (const tag of text.split(/[,\n]/).map((s) => s.trim())) {
    if (tag && out.length < max && !out.some((v) => v.toLowerCase() === tag.toLowerCase())) out.push(tag);
  }
  return out;
}

/** Type a tag, then a comma or return. Tap a tag to take it off. */
export function TagInput({ label, value, onChange, placeholder, suggestions = [], max, hint, error }: TagInputProps) {
  const [text, setText] = useState('');
  const full = max !== undefined && value.length >= max;
  const add = (raw: string) => {
    const next = addTags(value, raw, max);
    if (next.length !== value.length) onChange(next);
    setText('');
  };
  const q = text.trim().toLowerCase();
  const offers = full ? [] : suggestions.filter((s) => s.toLowerCase().includes(q) && !value.some((v) => v.toLowerCase() === s.toLowerCase())).slice(0, 6);
  return (
    <View style={{ gap: 12 }}>
      <TextField
        label={label}
        value={text}
        onChangeText={(s) => (/[,\n]/.test(s) ? add(s) : setText(s))}
        onSubmitEditing={() => add(text)}
        onBlur={() => add(text)}
        submitBehavior="submit"
        returnKeyType="done"
        autoCapitalize="none"
        editable={!full}
        placeholder={placeholder}
        hint={full ? `${max} is the most. Tap one to take it off.` : hint ?? 'Add each one with a comma or return.'}
        error={error}
      />
      {value.length ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }} accessibilityLabel={`${label}: ${value.join(', ')}`}>
          {value.map((v) => <Chip key={v} label={v} onRemove={() => onChange(value.filter((x) => x !== v))} />)}
        </View>
      ) : null}
      {offers.length ? <ChipRow>{offers.map((s) => <Chip key={s} label={`+ ${s}`} onPress={() => add(s)} />)}</ChipRow> : null}
    </View>
  );
}
