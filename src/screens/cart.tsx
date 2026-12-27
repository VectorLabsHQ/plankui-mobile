// name: Cart
// group: Commerce
// summary: Items with quantities and a remove button, a promo code that takes money off, totals and a checkout button.
import { useState } from 'react';
import { View } from 'react-native';
import ShoppingBag from '@plankui/icons-native/icons/shopping-bag';
import { Button, Card, DescriptionList, EmptyState, IconButton, NavBar, Screen, Stepper, Text, TextField, useTheme, useToast } from '..';

const START = [
  { id: 'jacket', name: 'Field jacket', detail: 'Sand, M', price: 128, qty: 1 },
  { id: 'socks', name: 'Wool socks, 3 pairs', detail: 'Grey', price: 18, qty: 2 },
  { id: 'cap', name: 'Canvas cap', detail: 'Moss', price: 24, qty: 1 },
];
const CODE = 'WELCOME10'; // a real app checks the code on the server
const money = (n: number) => `$${n.toFixed(2)}`;

export default function Cart() {
  const t = useTheme();
  const toast = useToast();
  const [items, setItems] = useState(START);
  const [code, setCode] = useState('');
  const [applied, setApplied] = useState(false);
  const [error, setError] = useState<string>();
  const subtotal = items.reduce((sum, it) => sum + it.price * it.qty, 0);
  const discount = applied ? subtotal * 0.1 : 0;
  const total = subtotal - discount;

  const apply = () => {
    if (code.trim().toUpperCase() === CODE) {
      setApplied(true);
      setError(undefined);
      toast({ message: '10% off applied', tone: 'success' });
    } else setError('That code is not valid. Try WELCOME10.');
  };

  return (
    <Screen
      header={<NavBar title="Cart" onBack={() => toast({ message: 'Back to the shop' })} />}
      footer={
        items.length ? (
          <View style={{ padding: 16 }}>
            <Button block size="lg" onPress={() => toast({ message: 'Open checkout' })}>{`Checkout, ${money(total)}`}</Button>
          </View>
        ) : null
      }
    >
      {items.length === 0 ? (
        <EmptyState icon={<ShoppingBag size={40} color={t.c.muted} />} title="Your cart is empty" message="Things you add show up here." action={{ label: 'Keep shopping', onPress: () => toast({ message: 'Back to the shop' }) }} />
      ) : (
        <>
          <Card>
            <View style={{ gap: 16 }}>
              {items.map((it) => (
                <View key={it.id} style={{ gap: 8 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text variant="headline">{it.name}</Text>
                      <Text variant="subhead" tone="muted">{`${it.detail} · ${money(it.price)} each`}</Text>
                    </View>
                    <IconButton icon="close" variant="plain" size="sm" accessibilityLabel={`Remove ${it.name}`} onPress={() => setItems(items.filter((x) => x.id !== it.id))} />
                  </View>
                  <Stepper value={it.qty} min={1} max={9} onChange={(v) => setItems(items.map((x) => (x.id === it.id ? { ...x, qty: v } : x)))} accessibilityLabel={`Quantity of ${it.name}`} />
                </View>
              ))}
            </View>
          </Card>
          <TextField
            label="Promo code"
            value={code}
            onChangeText={(v) => { setCode(v); setError(undefined); }}
            autoCapitalize="characters"
            autoCorrect={false}
            error={error}
            hint={applied ? '10% off everything in the cart' : undefined}
            editable={!applied}
            returnKeyType="done"
            onSubmitEditing={apply}
            right={<Button size="sm" variant="plain" disabled={applied || !code.trim()} onPress={apply}>{applied ? 'Applied' : 'Apply'}</Button>}
          />
          <View accessibilityLiveRegion="polite">
            <DescriptionList
              items={[
                { label: 'Subtotal', value: money(subtotal) },
                ...(applied ? [{ label: 'Promo WELCOME10', value: `-${money(discount)}` }] : []),
                { label: 'Delivery', value: 'Free' },
                { label: 'Total', value: money(total), emphasis: true },
              ]}
            />
          </View>
        </>
      )}
    </Screen>
  );
}
