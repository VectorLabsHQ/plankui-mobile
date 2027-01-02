import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Pressable, View } from 'react-native';
import { useTheme } from '../theme';
import { haptic } from '../haptics';
import { Glyph } from './Glyph';
import { Text } from './Text';

/** Returns what is wrong with a value, or nothing when it is fine. */
export type FormRule<V, K extends keyof V = keyof V> = (value: V[K], values: V) => string | null | undefined | false;
export type FormRules<V> = { [K in keyof V]?: FormRule<V, K> };
export type FormErrors<V> = Partial<Record<keyof V, string>>;

/** Runs every rule over the values. */
export function checkForm<V extends object>(values: V, rules: FormRules<V>): FormErrors<V> {
  const errors: FormErrors<V> = {};
  for (const name of Object.keys(rules) as (keyof V)[]) {
    const text = rules[name]?.(values[name], values);
    if (text) errors[name] = text;
  }
  return errors;
}

export type FormOptions<V> = {
  /** What each field starts with. */
  values: V;
  /** One rule for each field name. */
  rules?: FormRules<V>;
  /** Called when every rule passes. Return errors by field name to show what the server refused. */
  onSubmit: (values: V) => void | FormErrors<V> | Promise<void | FormErrors<V>>;
};

/** Keeps a form's values and errors. It checks when the form is sent, then again as people fix things. */
export function useForm<V extends object>({ values: start, rules = {}, onSubmit }: FormOptions<V>) {
  const [values, setValues] = useState(start);
  const [errors, setErrors] = useState<FormErrors<V>>({});
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const tried = useRef(false);
  const server = useRef<FormErrors<V>>({});
  const fields = useRef<Partial<Record<keyof V, { focus: () => void } | null>>>({});

  const set = <K extends keyof V>(name: K, value: V[K]) => {
    const next = { ...values, [name]: value };
    setValues(next);
    if (!tried.current) return;
    delete server.current[name]; // what the server refused stays until that field changes
    setErrors({ ...server.current, ...checkForm(next, rules) });
  };
  const refuse = (e: FormErrors<V>) => {
    haptic('error');
    setErrors(e);
  };
  const submit = async () => {
    if (busy) return;
    tried.current = true;
    server.current = {};
    setFailed(false);
    const wrong = checkForm(values, rules);
    if (Object.keys(wrong).length) return refuse(wrong);
    setErrors({});
    setBusy(true);
    try {
      const said = await onSubmit(values);
      if (said && Object.keys(said).length) {
        server.current = { ...said };
        refuse(said);
      }
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };
  return {
    values,
    errors,
    /** True while onSubmit runs. */
    busy,
    /** True when onSubmit threw. The answers are kept. */
    failed,
    set,
    submit,
    /** Moves to a field that was given `field(name)`. */
    focus: (name: keyof V) => fields.current[name]?.focus(),
    /** Props for a TextField, PasswordField or TextArea that holds text. */
    field: (name: { [K in keyof V]: V[K] extends string ? K : never }[keyof V]) => ({
      value: values[name] as string,
      onChangeText: (text: string) => set(name, text as V[typeof name]),
      error: errors[name],
      ref: (el: { focus: () => void } | null) => { fields.current[name] = el; },
    }),
  };
}

export type ErrorSummaryProps<V> = {
  /** From useForm, or your own by field name. */
  errors: FormErrors<V>;
  /** Called with the field's name when its line is tapped. Move to that field here. */
  onPress?: (name: keyof V) => void;
  title?: string;
};

/** What to fix, at the top of a form. Each line moves to its field. Shows nothing when there are no errors. */
export function ErrorSummary<V>({ errors, onPress, title }: ErrorSummaryProps<V>) {
  const t = useTheme();
  const list = (Object.entries(errors) as [string, string | undefined][]).filter((e): e is [string, string] => !!e[1]);
  const heading = title ?? (list.length === 1 ? 'Fix one thing to continue' : `Fix ${list.length} things to continue`);
  const shown = list.length > 0;
  useEffect(() => {
    if (shown) AccessibilityInfo.announceForAccessibility(heading);
  }, [shown]); // eslint-disable-line react-hooks/exhaustive-deps -- say it once, not after every fix
  if (!shown) return null;
  const ink = t.washInk(t.c.danger);
  return (
    <View style={{ padding: 16, paddingBottom: 4, borderRadius: t.look.r(12), backgroundColor: t.wash(t.c.danger), ...(t.look.name === 'brutal' ? { borderWidth: 2, borderColor: t.c.ink } : null) }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Glyph name="alert" color={ink} size={18} />
        <Text variant="subhead" weight="600" accessibilityRole="header" style={{ flex: 1, color: ink }}>{heading}</Text>
      </View>
      <View style={{ paddingVertical: 4 }}>
        {list.map(([name, text]) => (
          <Pressable key={name} disabled={!onPress} onPress={() => onPress?.(name as keyof V)} accessibilityRole={onPress ? 'link' : 'text'} style={({ pressed }) => ({ minHeight: 44, paddingLeft: 24, justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}>
            <Text variant="subhead" style={onPress ? { textDecorationLine: 'underline' } : null}>{text}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
