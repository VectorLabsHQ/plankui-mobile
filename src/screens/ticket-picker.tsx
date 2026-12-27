// name: Ticket picker
// group: Events
// summary: Ticket types with steppers, sold-out and few-left states, a running total and a slide to pay.
import { useState } from 'react';
import { View } from 'react-native';
import { Badge, Button, Card, NavBar, Screen, SlideConfirm, Stepper, Text, useToast } from '..';

// Prices in cents. `left` is only set when tickets are running out.
const TIERS: { id: string; name: string; text: string; price: number; left?: number }[] = [
  { id: 'early', name: 'Early', text: 'Both days, at the first price.', price: 9000, left: 0 },
  { id: 'standard', name: 'Standard', text: 'Both days, lunch included.', price: 14000 },
  { id: 'workshop', name: 'With workshop', text: 'Both days and one hands-on class.', price: 26000, left: 7 },
  { id: 'online', name: 'Online', text: 'Live talks and the recordings.', price: 0 },
];
const MAX = 10;
const money = (cents: number) => (cents ? `$${(cents / 100).toLocaleString('en-US', { minimumFractionDigits: 2 })}` : 'Free');

export default function TicketPicker() {
  const toast = useToast();
  const [count, setCount] = useState<Record<string, number>>({ standard: 1 });
  const total = TIERS.reduce((s, x) => s + x.price * (count[x.id] ?? 0), 0);
  const tickets = Object.values(count).reduce((a, b) => a + b, 0);
  const book = async () => {
    // A real app takes the payment on its server here.
    await new Promise((ok) => setTimeout(ok, 900));
    toast({ message: 'Your tickets are in your email', tone: 'success' });
  };
  return (
    <Screen
      grouped
      header={<NavBar title="Tickets" variant="large" grouped onBack={() => toast('Back to the event')} />}
      footer={
        <View style={{ padding: 16, gap: 12 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text variant="subhead" tone="muted">{tickets ? `${tickets} ${tickets === 1 ? 'ticket' : 'tickets'}` : 'No tickets yet'}</Text>
            <Text variant="headline" style={{ fontVariant: ['tabular-nums'] }}>{tickets ? money(total) : '$0.00'}</Text>
          </View>
          {total ? <SlideConfirm key={total} label={`Slide to pay ${money(total)}`} doneLabel="Booked" onConfirm={book} /> : <Button block size="lg" disabled={!tickets} onPress={() => void book()}>Get free tickets</Button>}
        </View>
      }
    >
      {TIERS.map((x) => {
        const gone = x.left === 0;
        return (
          <Card key={x.id} style={{ gap: 12, opacity: gone ? 0.6 : 1 }}>
            <View style={{ gap: 4 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
                <Text variant="headline" style={{ flex: 1 }}>{x.name}</Text>
                <Text variant="headline" style={{ fontVariant: ['tabular-nums'] }}>{money(x.price)}</Text>
              </View>
              <Text variant="subhead" tone="muted">{x.text}</Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 32 }}>
              {gone ? <Badge tone="neutral">Sold out</Badge> : x.left ? <Badge tone="warning">{`${x.left} left`}</Badge> : <View />}
              {gone ? null : <Stepper value={count[x.id] ?? 0} min={0} max={Math.min(MAX, x.left ?? MAX)} onChange={(n) => setCount({ ...count, [x.id]: n })} accessibilityLabel={`${x.name} tickets`} />}
            </View>
          </Card>
        );
      })}
    </Screen>
  );
}
