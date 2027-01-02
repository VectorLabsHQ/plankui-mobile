// name: Maintenance
// group: States
// summary: The app is down on purpose: why, when it is back in the reader's own time, and what still works.
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import Wrench from '@plankui/icons-native/icons/wrench';
import { Button, Card, Glyph, ProgressBar, Screen, Text, useTheme, useToast } from '..';

const LENGTH = 40 * 60000;
const WORKS = ['Card payments in the shop', 'Orders already on the way', 'Our help line'];

export default function Maintenance() {
  const t = useTheme();
  const toast = useToast();
  // Your server sends both times. Here the work began 15 minutes before the screen opened.
  const [start] = useState(() => Date.now() - 15 * 60000);
  const [now, setNow] = useState(start + 15 * 60000);
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 15000);
    return () => clearInterval(id);
  }, []);
  const left = Math.max(0, Math.ceil((start + LENGTH - now) / 60000));
  return (
    <Screen footer={<View style={{ padding: 16 }}><Button block size="lg" onPress={() => toast({ message: 'Still working on it. We check again every minute.' })}>Check again</Button></View>}>
      <View style={{ alignItems: 'center', gap: 8, paddingTop: 48, paddingBottom: 16 }}>
        <View style={{ width: 72, height: 72, borderRadius: t.look.r(20), backgroundColor: t.wash(), alignItems: 'center', justifyContent: 'center', marginBottom: 8 }}><Wrench size={32} color={t.washInk()} /></View>
        <Text variant="title" center accessibilityRole="header">Back in a little while</Text>
        <Text tone="muted" center>We are moving to faster servers. Nothing you saved is lost.</Text>
      </View>
      <Card style={{ gap: 12 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <Text variant="headline">{left ? `About ${left} minutes left` : 'Any moment now'}</Text>
          <Text variant="subhead" tone="muted">{`Until ${new Date(start + LENGTH).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`}</Text>
        </View>
        <ProgressBar value={Math.min(1, (now - start) / LENGTH)} accessibilityLabel="How far the work is" />
      </Card>
      <Card style={{ gap: 12 }}>
        <Text variant="headline" accessibilityRole="header">Still working</Text>
        {WORKS.map((w) => <View key={w} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><Glyph name="check" size={16} color={t.washInk(t.c.success)} /><Text variant="subhead" tone="ink2">{w}</Text></View>)}
      </Card>
    </Screen>
  );
}
