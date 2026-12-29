import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { Button } from './Button';
import { Calendar } from './Calendar';
import { Chip } from './Chip';
import { ListItem, ListSection } from './List';
import { SegmentedControl } from './SegmentedControl';
import { Sheet } from './Sheet';
import { Text } from './Text';
import { TextField } from './TextField';

export type FilterField = {
  key: string;
  label: string;
  type: 'text' | 'number' | 'date' | 'select';
  /** Choices for a select field. */
  options?: string[];
};
export type FilterRule = { id: string; field: string; op: string; value: string };
export type FilterGroup = {
  /** Whether a row must meet every rule or any one of them. */
  match: 'all' | 'any';
  rules: FilterRule[];
};
export type FilterBuilderProps = { fields: FilterField[]; value: FilterGroup; onChange: (filter: FilterGroup) => void };

const EMPTY = [['empty', 'is empty'], ['filled', 'is not empty']] as const;
const OPS: Record<FilterField['type'], readonly (readonly [string, string])[]> = {
  text: [['has', 'contains'], ['hasnt', 'does not contain'], ['is', 'is'], ['isnt', 'is not'], ...EMPTY],
  number: [['is', 'is'], ['over', 'is over'], ['under', 'is under'], ...EMPTY],
  date: [['is', 'is on'], ['over', 'is after'], ['under', 'is before'], ...EMPTY],
  select: [['is', 'is'], ['isnt', 'is not'], ...EMPTY],
};
const needsValue = (op: string) => op !== 'empty' && op !== 'filled';
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const toDate = (s: string) => {
  const [y, m, d] = s.split('-').map(Number);
  return y && m && d ? new Date(y, m - 1, d) : null;
};

/** True when a row passes. Rules without a value are left out, so they hide nothing. */
export function matchesFilter(row: object, filter: FilterGroup, fields: FilterField[]) {
  const ready = filter.rules.filter((r) => !needsValue(r.op) || r.value.trim() !== '');
  if (!ready.length) return true;
  const test = (r: FilterRule) => {
    const type = fields.find((f) => f.key === r.field)?.type;
    const raw = (row as Record<string, unknown>)[r.field];
    const blank = raw === undefined || raw === null || raw === '';
    if (r.op === 'empty') return blank;
    if (r.op === 'filled') return !blank;
    if (blank) return r.op === 'isnt' || r.op === 'hasnt';
    // Dates compare as YYYY-MM-DD text, which sorts in date order.
    const [a, b] = type === 'number' ? [Number(raw), Number(r.value)] : [(raw instanceof Date ? iso(raw) : String(raw)).toLowerCase(), r.value.trim().toLowerCase()];
    const cell = type === 'date' ? String(a).slice(0, 10) : a;
    if (r.op === 'is') return cell === b;
    if (r.op === 'isnt') return cell !== b;
    if (r.op === 'over') return cell > b;
    if (r.op === 'under') return cell < b;
    return String(cell).includes(String(b)) === (r.op === 'has');
  };
  return filter.match === 'all' ? ready.every(test) : ready.some(test);
}

/** Rules people put together themselves. Each reads as a sentence; tapping one opens it in a sheet. Pair it with `matchesFilter`. */
export function FilterBuilder({ fields, value, onChange }: FilterBuilderProps) {
  const [draft, setDraft] = useState<FilterRule | null>(null);
  const [open, setOpen] = useState(false);
  const field = draft ? fields.find((f) => f.key === draft.field) : undefined;
  const isNew = !!draft && !value.rules.some((r) => r.id === draft.id);
  const text = draft?.value.trim() ?? '';
  const badNumber = field?.type === 'number' && text !== '' && !Number.isFinite(Number(text));
  const ready = !!draft && (!needsValue(draft.op) || (text !== '' && !badNumber));

  const edit = (r: FilterRule) => {
    setDraft(r);
    setOpen(true);
  };
  const add = () => {
    const f = fields[0];
    if (f) edit({ id: `${Date.now()}`, field: f.key, op: OPS[f.type][0]![0], value: '' });
  };
  const save = () => {
    if (!draft) return;
    onChange({ ...value, rules: isNew ? [...value.rules, draft] : value.rules.map((r) => (r.id === draft.id ? draft : r)) });
    setOpen(false);
  };
  const remove = () => {
    onChange({ ...value, rules: value.rules.filter((r) => r.id !== draft?.id) });
    setOpen(false);
  };
  const say = (r: FilterRule) => {
    const type = fields.find((f) => f.key === r.field)?.type ?? 'text';
    const op = OPS[type].find(([k]) => k === r.op)?.[1] ?? r.op;
    const day = type === 'date' ? toDate(r.value) : null;
    return needsValue(r.op) ? `${op} ${day ? day.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : r.value}` : op;
  };
  const label = (s: string) => <Text variant="footnote" tone="ink2" weight="500">{s}</Text>;
  const wrap = { flexDirection: 'row', flexWrap: 'wrap', gap: 8 } as const;

  return (
    <View style={{ gap: 12 }}>
      {value.rules.length > 1 ? (
        <SegmentedControl accessibilityLabel="Rows must meet" options={['All rules', 'Any rule']} value={value.match === 'all' ? 0 : 1} onChange={(i) => onChange({ ...value, match: i ? 'any' : 'all' })} />
      ) : null}
      {value.rules.length ? (
        <View style={{ marginBottom: -16 }}>
          <ListSection>
            {value.rules.map((r) => <ListItem key={r.id} title={fields.find((f) => f.key === r.field)?.label ?? r.field} subtitle={say(r)} onPress={() => edit(r)} />)}
          </ListSection>
        </View>
      ) : null}
      <Button variant="tinted" onPress={add}>Add a rule</Button>
      <Sheet open={open} onClose={() => setOpen(false)} title={isNew ? 'New rule' : 'Edit rule'}>
        {draft && field ? (
          <>
            <ScrollView style={{ flexShrink: 1 }} contentContainerStyle={{ gap: 24, paddingBottom: 16 }} keyboardShouldPersistTaps="handled">
              <View style={{ gap: 8 }}>
                {label('Field')}
                <View style={wrap}>{fields.map((f) => <Chip key={f.key} label={f.label} selected={f.key === draft.field} onPress={() => setDraft({ ...draft, field: f.key, op: OPS[f.type][0]![0], value: '' })} />)}</View>
              </View>
              <View style={{ gap: 8 }}>
                {label('Condition')}
                <View style={wrap}>{OPS[field.type].map(([k, name]) => <Chip key={k} label={name} selected={k === draft.op} onPress={() => setDraft({ ...draft, op: k })} />)}</View>
              </View>
              {!needsValue(draft.op) ? null : field.type === 'select' ? (
                <View style={{ gap: 8 }}>
                  {label('Value')}
                  <View style={wrap}>{field.options?.map((o) => <Chip key={o} label={o} selected={o === draft.value} onPress={() => setDraft({ ...draft, value: o })} />)}</View>
                </View>
              ) : field.type === 'date' ? (
                <Calendar key={draft.id} value={toDate(draft.value)} onChange={(d) => setDraft({ ...draft, value: iso(d) })} />
              ) : (
                <TextField label="Value" value={draft.value} onChangeText={(v) => setDraft({ ...draft, value: v })} keyboardType={field.type === 'number' ? 'numbers-and-punctuation' : 'default'} autoCapitalize="none" error={badNumber ? 'Enter a number, such as 20.' : undefined} onSubmitEditing={() => ready && save()} />
              )}
            </ScrollView>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {isNew ? null : <Button variant="tinted" tone="danger" style={{ flex: 1 }} onPress={remove}>Remove</Button>}
              <Button style={{ flex: 1 }} disabled={!ready} onPress={save}>{isNew ? 'Add rule' : 'Save'}</Button>
            </View>
          </>
        ) : null}
      </Sheet>
    </View>
  );
}
