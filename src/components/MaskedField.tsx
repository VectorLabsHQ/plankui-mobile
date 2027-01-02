import { TextField, type TextFieldProps } from './TextField';

/** In a mask, # is a digit, A is a letter and * is either. Everything else is typed for people. */
const slots: Record<string, RegExp> = { '#': /\d/, A: /[a-z]/i, '*': /[a-z\d]/i };

/** Only what people typed, without the mask's own characters. */
export function unmask(text: string, mask: string) {
  let out = '';
  let i = 0;
  for (const m of mask) {
    if (i >= text.length) break;
    const slot = slots[m];
    if (!slot) { if (text[i] === m) i++; continue; }
    while (i < text.length && !slot.test(text[i]!)) i++;
    if (i < text.length) out += text[i++];
  }
  return out;
}

/** Puts the mask around what people typed. Its own characters appear once something follows them. */
export function applyMask(raw: string, mask: string) {
  let out = '';
  let wait = '';
  let i = 0;
  for (const m of mask) {
    if (i >= raw.length) break;
    if (slots[m]) { out += wait + raw[i++]; wait = ''; } else wait += m;
  }
  return out;
}

export type MaskedFieldProps = Omit<TextFieldProps, 'value' | 'defaultValue' | 'onChange' | 'onChangeText' | 'maxLength' | 'counter'> & {
  /** Such as "##/##/####" or "AA-####". */
  mask: string;
  /** The characters people typed, without the mask. */
  value: string;
  /** The typed characters, and whether the mask is full. */
  onChange: (raw: string, complete: boolean) => void;
};

/** A field that adds the slashes, spaces and dashes of a fixed pattern while people type or paste. */
export function MaskedField({ mask, value, onChange, ...rest }: MaskedFieldProps) {
  const full = [...mask].filter((m) => slots[m]).length;
  const shown = applyMask(value, mask);
  return (
    <TextField
      autoCorrect={false}
      autoCapitalize={/[A*]/.test(mask) ? 'characters' : 'none'}
      keyboardType={/[A*]/.test(mask) ? 'default' : 'number-pad'}
      placeholder={mask.replace(/[#A*]/g, '_')}
      inputStyle={{ fontVariant: ['tabular-nums'] }}
      {...rest}
      value={shown}
      onChangeText={(text) => {
        const raw = unmask(text, mask);
        onChange(raw, raw.length === full);
      }}
    />
  );
}
