// name: Promo code
// group: Commerce
// summary: A code field with offers you already have, the reason when a code does not work, and the new total.
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import Tag from '@plankui/icons-native/icons/tag';
import { Badge, Button, Card, DescriptionList, NavBar, Screen, Text, TextField, useTheme, useToast } from '..';

type Offer = { code: string; text: string; until: string; off: (cents: number) => number; from?: number; over?: boolean };
const OFFERS: Offer[] = [
  { code: 'WINTER15', text: '15% off everything', until: 'Until 31 January', off: (c) => Math.round(c * 0.15) },
  { code: 'FIRST20', text: '$20 off orders over $200', until: 'Until 28 February', off: () => 2000, from: 20000 },
];
// Codes that exist but are not offered. A real app asks its server.
const HIDDEN: Offer[] = [{ code: 'AUTUMN10', text: '10% off', until: '', off: (c) => Math.round(c * 0.1), over: true }];
const SUBTOTAL = 16400;
const money = (c: number) => `$${(c / 100).toFixed(2)}`;

export default function PromoCode() {
  const t = useTheme();
  const toast = useToast();
  const [code, setCode] = useState('');
  const [offer, setOffer] = useState<Offer | null>(null);
  const [error, setError] = useState<string>();
  const off = offer ? offer.off(SUBTOTAL) : 0;

  const use = (text: string) => {
    const typed = text.trim().toUpperCase();
    const found = [...OFFERS, ...HIDDEN].find((o) => o.code === typed);
    setCode(typed);
    if (!found) return setError('We do not know that code. Check the letters and try again.');
    if (found.over) return setError('That code ended on 30 November.');
    if (found.from && SUBTOTAL < found.from) return setError(`Add ${money(found.from - SUBTOTAL)} more to use this code.`);
    setError(undefined);
    setOffer(found);
    setCode('');
    toast({ message: `${found.code} takes off ${money(found.off(SUBTOTAL))}`, tone: 'success' });
  };
  return (
    <Screen grouped header={<NavBar title="Promo code" grouped onBack={() => toast({ message: 'Back to the cart' })} />} footer={<View style={{ padding: 16 }}><Button block size="lg" onPress={() => toast({ message: 'Open checkout' })}>{`Pay ${money(SUBTOTAL - off)}`}</Button></View>}>
      <Card><TextField label="Code" value={code} onChangeText={(v) => { setCode(v); setError(undefined); }} error={error} autoCapitalize="characters" autoCorrect={false} returnKeyType="done" onSubmitEditing={() => use(code)} right={<Button size="sm" variant="plain" disabled={!code.trim()} onPress={() => use(code)}>Apply</Button>} /></Card>
      <Text variant="headline" accessibilityRole="header">Yours to use</Text>
      {OFFERS.map((o) => {
        const on = offer?.code === o.code;
        return (
          <Pressable key={o.code} onPress={() => (on ? setOffer(null) : use(o.code))} accessibilityRole="button" aria-selected={on} accessibilityLabel={`${o.code}, ${o.text}, ${o.until}${on ? ', in use' : ''}`} style={({ pressed }) => [t.look.card, { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderRadius: t.look.r(14), borderWidth: 2, borderColor: on ? t.c.accent : t.look.name === 'brutal' ? t.c.ink : 'transparent', opacity: pressed ? 0.7 : 1 }]}>
            <Tag size={24} color={t.washInk()} />
            <View style={{ flex: 1, gap: 4 }}>
              <Text variant="subhead" weight="600">{o.text}</Text>
              <Text variant="footnote" tone="muted">{`${o.code}. ${o.until}`}</Text>
            </View>
            {on ? <Badge tone="success">In use</Badge> : <Text variant="subhead" weight="500" tone="accent">Use</Text>}
          </Pressable>
        );
      })}
      <Card>
        <View accessibilityLiveRegion="polite">
          <DescriptionList items={[{ label: 'Subtotal', value: money(SUBTOTAL) }, ...(offer ? [{ label: offer.code, value: `-${money(off)}` }] : []), { label: 'Delivery', value: 'Free' }, { label: 'Total', value: money(SUBTOTAL - off), emphasis: true }]} />
        </View>
      </Card>
    </Screen>
  );
}
