// name: Wishlist
// group: Commerce
// summary: Saved items in two columns with price drops and sold-out ones, a move to the cart and an undo when one goes.
import { useState } from 'react';
import { Image, View } from 'react-native';
import Heart from '@plankui/icons-native/icons/heart';
import { Badge, Button, Card, EmptyState, IconButton, NavBar, Screen, SegmentedControl, Text, useTheme, useToast } from '..';

/** Sample photos from plankui.com. Put your own here. */
const photo = (name: string) => ({ uri: `https://plankui.com/demo/photos/${name}.webp` });
const START = [
  { id: 'lamp', name: 'Reading lamp', price: 64, was: 80, stock: true, photo: 'reading-lamp' },
  { id: 'bag', name: 'Day pack, 18 L', price: 96, was: 0, stock: true, photo: 'day-pack' },
  { id: 'mug', name: 'Stone mug', price: 18, was: 0, stock: false, photo: 'mug' },
  { id: 'phones', name: 'Headphones', price: 129, was: 149, stock: true, photo: 'headphones' },
];

export default function Wishlist() {
  const t = useTheme();
  const toast = useToast();
  const [items, setItems] = useState(START);
  const [view, setView] = useState(0);
  const shown = items.filter((x) => !view || x.was > 0);
  const take = (id: string, message: string) => {
    const before = items;
    setItems(items.filter((x) => x.id !== id));
    toast({ message, action: { label: 'Undo', onPress: () => setItems(before) } });
  };
  return (
    <Screen grouped header={<NavBar title="Wishlist" variant="large" grouped />}>
      <SegmentedControl options={['All', 'Price drops']} value={view} onChange={setView} accessibilityLabel="Which items" />
      {shown.length ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', margin: -6 }}>
          {shown.map(({ id, name, price, was, stock, photo: file }) => (
            <View key={id} style={{ width: '50%', padding: 6 }}>
              <Card padded={false} style={{ flex: 1, padding: 8, gap: 8 }}>
                <Image source={photo(file)} accessibilityIgnoresInvertColors style={{ width: '100%', height: 120, borderRadius: t.look.r(6), opacity: stock ? 1 : 0.5 }} />
                <View style={{ position: 'absolute', right: 12, top: 12 }}><IconButton size="sm" icon="close" variant="plain" accessibilityLabel={`Remove ${name}`} onPress={() => take(id, `${name} removed`)} /></View>
                {was ? <View style={{ position: 'absolute', left: 16, top: 16, borderRadius: 999, backgroundColor: t.c.surface }}><Badge tone="success">{`$${was - price} less`}</Badge></View> : null}
                <View style={{ paddingHorizontal: 4, gap: 4, flex: 1 }}>
                  <Text variant="subhead" weight="500" numberOfLines={1}>{name}</Text>
                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    <Text variant="subhead" weight="600" style={{ fontVariant: ['tabular-nums'] }}>{`$${price}`}</Text>
                    {was ? <Text variant="subhead" tone="muted" accessibilityLabel={`was $${was}`} style={{ textDecorationLine: 'line-through', fontVariant: ['tabular-nums'] }}>{`$${was}`}</Text> : null}
                  </View>
                </View>
                {stock
                  ? <Button size="sm" variant="tinted" accessibilityLabel={`Add ${name} to cart`} onPress={() => take(id, `${name} is in your cart`)}>Add to cart</Button>
                  : <Button size="sm" variant="outline" accessibilityLabel={`Tell me when ${name} is back`} onPress={() => toast({ message: 'We will tell you when it is back', tone: 'success' })}>Tell me</Button>}
              </Card>
            </View>
          ))}
        </View>
      ) : (
        <EmptyState icon={<Heart size={28} color={t.washInk()} />} title={view ? 'No price drops today' : 'Nothing saved yet'} message={view ? 'We mark an item here when it gets cheaper.' : 'Tap the heart on something you like.'} action={view ? { label: 'Show all', onPress: () => setView(0) } : { label: 'Bring them back', onPress: () => setItems(START) }} />
      )}
    </Screen>
  );
}
