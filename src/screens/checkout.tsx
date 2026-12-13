// name: Checkout
// group: Commerce
// summary: An order summary with quantities, a delivery choice that changes the total, and a pay button fixed to the bottom.
import { useState } from 'react';
import { View } from 'react-native';
import { Banner, Button, Card, DescriptionList, NavBar, RadioGroup, Screen, Stepper, Text, useToast } from '..';

const ITEMS = [
  { id: 'beans', name: 'House blend, 250 g', price: 14 },
  { id: 'filters', name: 'Paper filters, 100', price: 6 },
];
const DELIVERY = [
  { value: 'standard', label: 'Standard', description: '3 to 5 days, free', cost: 0 },
  { value: 'express', label: 'Express', description: 'Tomorrow, $6.00', cost: 6 },
];
const money = (n: number) => `$${n.toFixed(2)}`;

export default function Checkout() {
  const toast = useToast();
  const [qty, setQty] = useState<Record<string, number>>({ beans: 2, filters: 1 });
  const [delivery, setDelivery] = useState('standard');
  const subtotal = ITEMS.reduce((sum, it) => sum + it.price * qty[it.id], 0);
  const shipping = DELIVERY.find((d) => d.value === delivery)!.cost;
  const total = subtotal + shipping;

  return (
    <Screen
      header={<NavBar title="Checkout" onBack={() => toast({ message: 'Back to the basket' })} />}
      footer={
        <View style={{ padding: 16 }}>
          <Button block size="lg" disabled={subtotal === 0} onPress={() => toast({ message: `Paid ${money(total)}`, tone: 'success' })}>{`Pay ${money(total)}`}</Button>
        </View>
      }
    >
      <Card>
        <View style={{ gap: 16 }}>
          {ITEMS.map((it) => (
            <View key={it.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={{ flex: 1, gap: 2 }}>
                <Text variant="headline">{it.name}</Text>
                <Text variant="subhead" tone="muted">{money(it.price)} each</Text>
              </View>
              <Stepper value={qty[it.id]} min={0} max={9} onChange={(v) => setQty({ ...qty, [it.id]: v })} accessibilityLabel={`Quantity of ${it.name}`} />
            </View>
          ))}
        </View>
      </Card>
      <Text variant="headline">Delivery</Text>
      <RadioGroup accessibilityLabel="Delivery" value={delivery} onChange={setDelivery} options={DELIVERY.map(({ value, label, description }) => ({ value, label, description }))} />
      <DescriptionList
        items={[
          { label: 'Subtotal', value: money(subtotal) },
          { label: 'Delivery', value: shipping ? money(shipping) : 'Free' },
          { label: 'Total', value: money(total), emphasis: true },
        ]}
      />
      <Banner tone="info" title="Pay when it ships" message="Your card is charged on the day the order leaves." />
    </Screen>
  );
}
