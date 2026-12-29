import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { FieldButton } from './FieldButton';
import { ListItem, ListSection } from './List';
import { SearchField } from './SearchField';
import { Sheet } from './Sheet';
import { Text } from './Text';
import { TextField, type TextFieldProps } from './TextField';

export type PhoneCountry = {
  /** Two-letter country code. */
  code: string;
  name: string;
  /** Calling code without the plus. */
  dial: string;
  /** How the digits are grouped, such as [3, 3, 4]. The last group takes the rest. */
  groups?: number[];
  /** Fewest and most digits after the calling code. */
  length?: [number, number];
  /** The digit people type first at home and drop abroad. Most countries use 0. */
  trunk?: string;
};

const c = (code: string, name: string, dial: string, groups: number[], min: number, max = min, trunk = '0'): PhoneCountry => ({ code, name, dial, groups, length: [min, max], trunk });

/** A starting set. Pass your own `countries` for others. */
export const phoneCountries: PhoneCountry[] = [
  c('AR', 'Argentina', '54', [2, 4, 4], 10, 11), c('AU', 'Australia', '61', [3, 3, 3], 9), c('AT', 'Austria', '43', [3, 3, 4], 7, 13), c('BE', 'Belgium', '32', [3, 2, 2, 2], 8, 9),
  c('BR', 'Brazil', '55', [2, 5, 4], 10, 11), c('CA', 'Canada', '1', [3, 3, 4], 10, 10, '1'), c('CL', 'Chile', '56', [1, 4, 4], 9, 9, ''), c('CN', 'China', '86', [3, 4, 4], 11),
  c('CO', 'Colombia', '57', [3, 3, 4], 10, 10, ''), c('CZ', 'Czechia', '420', [3, 3, 3], 9, 9, ''), c('DK', 'Denmark', '45', [2, 2, 2, 2], 8, 8, ''), c('EG', 'Egypt', '20', [3, 3, 4], 9, 10),
  c('FI', 'Finland', '358', [2, 3, 4], 6, 11), c('FR', 'France', '33', [1, 2, 2, 2, 2], 9), c('DE', 'Germany', '49', [3, 4, 4], 7, 12), c('GR', 'Greece', '30', [3, 3, 4], 10, 10, ''),
  c('HK', 'Hong Kong', '852', [4, 4], 8, 8, ''), c('IN', 'India', '91', [5, 5], 10), c('ID', 'Indonesia', '62', [3, 4, 4], 8, 12), c('IE', 'Ireland', '353', [2, 3, 4], 7, 9),
  c('IL', 'Israel', '972', [2, 3, 4], 8, 9), c('IT', 'Italy', '39', [3, 3, 4], 6, 11, ''), c('JP', 'Japan', '81', [2, 4, 4], 9, 10), c('KE', 'Kenya', '254', [3, 3, 3], 9),
  c('MY', 'Malaysia', '60', [2, 3, 4], 8, 10), c('MX', 'Mexico', '52', [2, 4, 4], 10, 10, ''), c('NL', 'Netherlands', '31', [1, 4, 4], 9), c('NZ', 'New Zealand', '64', [2, 3, 4], 8, 10),
  c('NG', 'Nigeria', '234', [3, 3, 4], 8, 10), c('NO', 'Norway', '47', [3, 2, 3], 8, 8, ''), c('PH', 'Philippines', '63', [3, 3, 4], 8, 10), c('PL', 'Poland', '48', [3, 3, 3], 9, 9, ''),
  c('PT', 'Portugal', '351', [3, 3, 3], 9, 9, ''), c('RO', 'Romania', '40', [3, 3, 3], 9), c('SA', 'Saudi Arabia', '966', [2, 3, 4], 8, 9), c('SG', 'Singapore', '65', [4, 4], 8, 8, ''),
  c('ZA', 'South Africa', '27', [2, 3, 4], 9), c('KR', 'South Korea', '82', [2, 4, 4], 8, 10), c('ES', 'Spain', '34', [3, 3, 3], 9, 9, ''), c('SE', 'Sweden', '46', [2, 3, 2, 2], 7, 10),
  c('CH', 'Switzerland', '41', [2, 3, 2, 2], 9), c('TR', 'Türkiye', '90', [3, 3, 2, 2], 10), c('UA', 'Ukraine', '380', [2, 3, 2, 2], 9), c('AE', 'United Arab Emirates', '971', [2, 3, 4], 8, 9),
  c('GB', 'United Kingdom', '44', [4, 3, 3], 9, 10), c('US', 'United States', '1', [3, 3, 4], 10, 10, '1'), c('VN', 'Vietnam', '84', [2, 3, 4], 9, 10),
];

const digits = (s: string) => s.replace(/\D/g, '');

/** Groups typed digits the way the country writes them. A leading trunk digit stays with the first group. */
export function formatPhone(typed: string, country: PhoneCountry) {
  let rest = digits(typed);
  const parts: string[] = [];
  const lead = country.trunk && rest.startsWith(country.trunk) ? country.trunk.length : 0;
  const groups = country.groups ?? [3, 3, 4];
  groups.forEach((g, i) => {
    const n = i === groups.length - 1 ? rest.length : g + (i === 0 ? lead : 0);
    if (rest) parts.push(rest.slice(0, n));
    rest = rest.slice(n);
  });
  return parts.join(' ');
}

/** The number as it is stored and dialled from anywhere: a plus, the calling code and digits only. */
export function toE164(typed: string, country: PhoneCountry) {
  let n = digits(typed);
  if (country.trunk && n.startsWith(country.trunk)) n = n.slice(country.trunk.length);
  return n ? `+${country.dial}${n}` : '';
}

/** Splits a stored number into its country and the rest. `prefer` settles codes that countries share, such as +1. */
export function readPhone(value: string, countries: PhoneCountry[], prefer?: string) {
  const n = digits(value);
  const hits = countries.filter((x) => n.startsWith(x.dial)).sort((a, b) => b.dial.length - a.dial.length);
  const country = hits.find((x) => x.code === prefer && x.dial === hits[0]!.dial) ?? hits[0];
  return country && { country, number: n.slice(country.dial.length) };
}

/** Checks the length only. Whether the number exists takes a call, a text or a lookup service. */
export function isPhone(e164: string, country: PhoneCountry) {
  const n = e164.length - 1 - country.dial.length;
  const [min, max] = country.length ?? [4, 14];
  return n >= min && n <= max;
}

export type PhoneFieldProps = Omit<TextFieldProps, 'value' | 'defaultValue' | 'onChange' | 'onChangeText' | 'label'> & {
  /** Default "Phone number". */
  label?: string;
  /** Starting number with its calling code, such as "+4915123456789". */
  defaultValue?: string;
  /** Country picked at first when there is no number. Default US. */
  defaultCountry?: string;
  onChange?: (value: string, info: { country: PhoneCountry; valid: boolean }) => void;
  countries?: PhoneCountry[];
};

/** A phone number with its country. It groups digits while people type, and a pasted number that starts with + picks its own country. */
export function PhoneField({ label = 'Phone number', defaultValue = '', defaultCountry = 'US', onChange, countries = phoneCountries, editable = true, ...rest }: PhoneFieldProps) {
  const [first] = useState(() => {
    const at = defaultValue ? readPhone(defaultValue, countries, defaultCountry) : undefined;
    const country = at?.country ?? countries.find((x) => x.code === defaultCountry) ?? countries[0]!;
    return { country, text: formatPhone(at?.number ?? '', country) };
  });
  const [country, setCountry] = useState(first.country);
  const [text, setText] = useState(first.text);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const update = (typed: string, on: PhoneCountry) => {
    let next = on, raw = typed;
    if (/^\s*(\+|00)/.test(typed)) {
      const at = readPhone(typed.replace(/^\s*00/, '+'), countries, on.code);
      // Still typing the calling code: leave it as it is until it names a country.
      if (!at || !at.number) {
        setText(typed.replace(/[^\d+]/g, ''));
        onChange?.('', { country: on, valid: false });
        return;
      }
      next = at.country;
      raw = at.number;
    }
    setCountry(next);
    setText(formatPhone(raw, next));
    const value = toE164(raw, next);
    onChange?.(value, { country: next, valid: isPhone(value, next) });
  };
  const needle = q.trim().toLowerCase().replace('+', '');
  const found = countries.filter((x) => `${x.name} ${x.code} ${x.dial}`.toLowerCase().includes(needle));
  return (
    <View style={{ flexDirection: 'row', gap: 8 }}>
      <View style={{ width: 96 }}>
        <FieldButton label="Country" text={`+${country.dial}`} placeholder="" open={open} disabled={!editable} onPress={() => { setQ(''); setOpen(true); }} />
      </View>
      <View style={{ flex: 1 }}>
        <TextField {...rest} label={label} editable={editable} value={text} onChangeText={(v) => update(v, country)} keyboardType="phone-pad" autoComplete="tel" textContentType="telephoneNumber" />
      </View>
      <Sheet open={open} onClose={() => setOpen(false)} title="Country">
        <View style={{ gap: 12, flexShrink: 1 }}>
          <SearchField value={q} onChangeText={setQ} placeholder="Name or code" />
          <ScrollView style={{ flexShrink: 1 }} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 8 }}>
            {found.length ? (
              <ListSection>
                {found.map((x) => <ListItem key={x.code} title={x.name} value={`+${x.dial}`} selected={x.code === country.code} onPress={() => { update(text.replace('+', ''), x); setOpen(false); }} />)}
              </ListSection>
            ) : <Text tone="muted" center style={{ paddingVertical: 24 }}>No country matches.</Text>}
          </ScrollView>
        </View>
      </Sheet>
    </View>
  );
}
