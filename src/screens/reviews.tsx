// name: Reviews
// group: Commerce
// summary: The average with a bar for each star, filters, and a sheet to write your own review.
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Avatar, Button, Card, Chip, ChipRow, EmptyState, Glyph, NavBar, ProgressBar, Rating, Screen, Sheet, Text, TextArea, useTheme, useToast } from '..';

const START = [
  { id: '1', name: 'Priya Shah', stars: 5, when: '3 days ago', text: 'Warm, light and the sleeves are long enough for once. I wear it most days.' },
  { id: '2', name: 'Tomas Reyes', stars: 4, when: '1 week ago', text: 'Good jacket. The zip was stiff for the first week, then fine.' },
  { id: '3', name: 'Mei Tanaka', stars: 5, when: '2 weeks ago', text: 'Kept me dry through a whole weekend of rain.' },
  { id: '4', name: 'Jonas Weber', stars: 2, when: '3 weeks ago', text: 'Runs small. I sent it back and took the next size, which fits.' },
  { id: '5', name: 'Noor Haddad', stars: 5, when: '1 month ago', text: 'The pockets hold a book, which is all I ask for.' },
];

export default function Reviews() {
  const t = useTheme();
  const toast = useToast();
  const [reviews, setReviews] = useState(START);
  const [only, setOnly] = useState<number | null>(null);
  const [writing, setWriting] = useState(false);
  const [stars, setStars] = useState(0);
  const [text, setText] = useState('');
  const average = reviews.reduce((n, r) => n + r.stars, 0) / reviews.length;
  const shown = reviews.filter((r) => only === null || r.stars === only);
  const send = () => {
    setReviews([{ id: String(reviews.length + 1), name: 'You', stars, when: 'Just now', text: text.trim() }, ...reviews]);
    setOnly(null);
    setWriting(false);
    setStars(0);
    setText('');
    toast({ message: 'Thank you for your review', tone: 'success' });
  };
  return (
    <Screen grouped header={<NavBar title="Reviews" subtitle="Field jacket" grouped onBack={() => toast({ message: 'Back to the jacket' })} />} footer={<View style={{ padding: 16 }}><Button block size="lg" onPress={() => setWriting(true)}>Write a review</Button></View>}>
      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 24 }}>
        <View style={{ alignItems: 'center', gap: 4 }} accessible accessibilityLabel={`${average.toFixed(1)} out of 5, from ${reviews.length} reviews`}>
          <Text variant="largeTitle" style={{ fontVariant: ['tabular-nums'] }}>{average.toFixed(1)}</Text>
          <Text variant="footnote" tone="muted">{`${reviews.length} reviews`}</Text>
        </View>
        <View style={{ flex: 1 }}>
          {[5, 4, 3, 2, 1].map((n) => {
            const count = reviews.filter((r) => r.stars === n).length;
            return (
              <Pressable key={n} onPress={() => setOnly(only === n ? null : n)} accessibilityRole="button" aria-selected={only === n} accessibilityLabel={`${n} stars, ${count} reviews`} style={{ height: 28, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Text variant="footnote" tone="muted" style={{ width: 8, fontVariant: ['tabular-nums'] }}>{n}</Text>
                <View style={{ flex: 1 }} importantForAccessibility="no-hide-descendants" aria-hidden><ProgressBar value={count / reviews.length} /></View>
                <Text variant="footnote" tone="muted" style={{ width: 12, textAlign: 'right', fontVariant: ['tabular-nums'] }}>{count}</Text>
              </Pressable>
            );
          })}
        </View>
      </Card>
      <ChipRow>
        <Chip label="All" selected={only === null} onPress={() => setOnly(null)} />
        {[5, 4, 3, 2, 1].map((n) => <Chip key={n} label={n === 1 ? '1 star' : `${n} stars`} selected={only === n} onPress={() => setOnly(n)} />)}
      </ChipRow>
      {shown.length ? shown.map((r) => (
        <Card key={r.id} style={{ gap: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Avatar name={r.name} size={36} />
            <View style={{ flex: 1 }}><Text variant="subhead" weight="600">{r.name}</Text><Text variant="footnote" tone="muted">{r.when}</Text></View>
            <Rating value={r.stars} size={16} accessibilityLabel={`${r.stars} stars`} />
          </View>
          {r.text ? <Text variant="subhead" tone="ink2">{r.text}</Text> : null}
        </Card>
      )) : <EmptyState icon={<Glyph name="search" size={24} color={t.washInk()} />} title={`No reviews with ${only} ${only === 1 ? 'star' : 'stars'}`} action={{ label: 'Show all', onPress: () => setOnly(null) }} />}
      <Sheet open={writing} onClose={() => setWriting(false)} title="Write a review">
        <View style={{ gap: 16 }}>
          <View style={{ alignItems: 'center' }}><Rating value={stars} onChange={setStars} size={36} accessibilityLabel="Your stars" /></View>
          <TextArea label="What should others know?" hint="Fit, feel, what you use it for." rows={4} value={text} onChangeText={setText} />
          <Button block size="lg" disabled={!stars} onPress={send}>{stars ? 'Post review' : 'Pick your stars first'}</Button>
        </View>
      </Sheet>
    </Screen>
  );
}
