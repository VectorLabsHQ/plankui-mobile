// name: Product detail
// group: Commerce
// summary: Photos that swipe, name, price and rating, a colour and a size to pick, and an add to cart button fixed to the bottom.
import { useState } from 'react';
import { View } from 'react-native';
import ImageIcon from '@plankui/icons-native/icons/image';
import { Button, Carousel, Chip, ChipRow, NavBar, Rating, ReadMore, Screen, SegmentedControl, Text, useTheme, useToast } from '..';

const PHOTOS = ['Front', 'Side', 'Back', 'Detail'];
const COLOURS = ['Sand', 'Moss', 'Charcoal'];
const SIZES = ['S', 'M', 'L', 'XL'];

export default function ProductDetail() {
  const t = useTheme();
  const toast = useToast();
  const [colour, setColour] = useState('Sand');
  const [size, setSize] = useState(1);

  return (
    <Screen
      header={<NavBar title="Field jacket" onBack={() => toast({ message: 'Back to the shop' })} />}
      footer={
        <View style={{ padding: 16 }}>
          <Button block size="lg" onPress={() => toast({ message: `Added ${colour}, size ${SIZES[size]} to your cart`, tone: 'success' })}>Add to cart</Button>
        </View>
      }
    >
      <Carousel peek={1}>
        {PHOTOS.map((p) => (
          <View
            key={p}
            accessible
            accessibilityRole="image"
            accessibilityLabel={`Photo: ${p}`}
            style={{ height: 260, borderRadius: t.look.r(16), backgroundColor: t.c.fill, alignItems: 'center', justifyContent: 'center', gap: 8 }}
          >
            <ImageIcon size={40} color={t.c.muted} />
            <Text variant="footnote" tone="muted">{p}</Text>
          </View>
        ))}
      </Carousel>
      <View style={{ gap: 4 }}>
        <Text variant="title2">Field jacket</Text>
        <Text variant="title2" tone="accent">$128.00</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Rating value={4} size={18} accessibilityLabel="Rated 4 out of 5" />
          <Text variant="footnote" tone="muted">212 reviews</Text>
        </View>
      </View>
      <View style={{ gap: 8 }}>
        <Text variant="headline">{`Colour: ${colour}`}</Text>
        <ChipRow>
          {COLOURS.map((c) => <Chip key={c} label={c} selected={colour === c} onPress={() => setColour(c)} />)}
        </ChipRow>
      </View>
      <View style={{ gap: 8 }}>
        <Text variant="headline">Size</Text>
        <SegmentedControl accessibilityLabel="Size" options={SIZES} value={size} onChange={setSize} />
      </View>
      <ReadMore lines={2}>Waxed cotton with a corduroy collar, four outside pockets and a quilted lining you can take out in spring. Cut a little long so it covers a jumper.</ReadMore>
    </Screen>
  );
}
