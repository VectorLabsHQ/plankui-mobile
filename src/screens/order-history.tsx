// name: Order history
// group: Commerce
// summary: Past orders by month with their state, a search, and a sheet with the items, the total and Buy again.
import { useState } from 'react';
import { View } from 'react-native';
import { Badge, Button, DescriptionList, EmptyState, Glyph, ListItem, ListSection, NavBar, Screen, SearchField, Sheet, useTheme, useToast } from '..';

type State = 'On the way' | 'Delivered' | 'Returned';
type Order = { id: string; month: string; day: string; state: State; items: [string, number][] };
const ORDERS: Order[] = [
  { id: '4821', month: 'December', day: '29 Dec', state: 'On the way', items: [['Field jacket', 12800], ['Wool socks, 3 pairs', 1800]] },
  { id: '4790', month: 'December', day: '12 Dec', state: 'Delivered', items: [['Stone mug', 1800], ['Coffee beans, 1 kg', 2400]] },
  { id: '4655', month: 'November', day: '20 Nov', state: 'Returned', items: [['Canvas cap', 2400]] },
  { id: '4602', month: 'November', day: '3 Nov', state: 'Delivered', items: [['Reading lamp', 8000]] },
];
const TONE = { 'On the way': 'accent', Delivered: 'success', Returned: 'neutral' } as const;
const money = (c: number) => `$${(c / 100).toFixed(2)}`;
const total = (o: Order) => o.items.reduce((n, [, c]) => n + c, 0);

export default function OrderHistory() {
  const t = useTheme();
  const toast = useToast();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<Order | null>(null);
  const q = query.trim().toLowerCase();
  const found = ORDERS.filter((o) => `${o.id} ${o.state} ${o.items.map(([n]) => n).join(' ')}`.toLowerCase().includes(q));
  return (
    <Screen grouped header={<NavBar title="Orders" variant="large" grouped />}>
      <SearchField value={query} onChangeText={setQuery} placeholder="Item or order number" />
      {[...new Set(found.map((o) => o.month))].map((m) => (
        <ListSection key={m} title={m}>
          {found.filter((o) => o.month === m).map((o) => (
            <ListItem key={o.id} title={o.items[0]![0] + (o.items.length > 1 ? ` and ${o.items.length - 1} more` : '')} subtitle={`${o.day}, ${money(total(o))}`} right={<Badge tone={TONE[o.state]}>{o.state}</Badge>} onPress={() => setOpen(o)} />
          ))}
        </ListSection>
      ))}
      {found.length ? null : <EmptyState icon={<Glyph name="search" size={24} color={t.washInk()} />} title="No order like that" message="Try an item's name or the number in your email." action={{ label: 'Clear search', onPress: () => setQuery('') }} />}
      <Sheet open={!!open} onClose={() => setOpen(null)} title={open ? `Order ${open.id}` : undefined}>
        {open ? (
          <View style={{ gap: 16 }}>
            <DescriptionList items={[{ label: 'State', value: open.state }, { label: 'Ordered', value: open.day }, ...open.items.map(([label, c]) => ({ label, value: money(c) })), { label: 'Total', value: money(total(open)), emphasis: true }]} />
            <Button block onPress={() => { setOpen(null); toast({ message: 'Added to your cart', tone: 'success' }); }}>Buy again</Button>
            <Button block variant="tinted" onPress={() => { setOpen(null); toast({ message: open.state === 'On the way' ? 'Open tracking' : 'The receipt is in your email' }); }}>{open.state === 'On the way' ? 'Track it' : 'Get the receipt'}</Button>
          </View>
        ) : null}
      </Sheet>
    </Screen>
  );
}
