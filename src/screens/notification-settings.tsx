// name: Notification settings
// group: Account
// summary: What to send and how, quiet hours with two times, and one switch that pauses everything.
import { useState } from 'react';
import { View } from 'react-native';
import { Banner, Card, ListItem, ListSection, NavBar, Screen, Switch, TimeField, useToast } from '..';

const KINDS = [
  { key: 'orders', title: 'New orders', subtitle: 'When someone buys' },
  { key: 'messages', title: 'Messages', subtitle: 'From customers and your team' },
  { key: 'stock', title: 'Low stock', subtitle: 'When an item drops under its limit' },
  { key: 'news', title: 'Product news', subtitle: 'At most once a month' },
];
const WAYS = [{ key: 'push', title: 'Push' }, { key: 'email', title: 'Email' }, { key: 'sms', title: 'Text message' }];

export default function NotificationSettings() {
  const toast = useToast();
  const [on, setOn] = useState(['orders', 'messages', 'stock', 'push', 'email', 'quiet']);
  const [paused, setPaused] = useState(false);
  const [from, setFrom] = useState(22 * 60);
  const [to, setTo] = useState(7 * 60);
  const flip = (k: string) => setOn((l) => (l.includes(k) ? l.filter((x) => x !== k) : [...l, k]));
  const row = (r: { key: string; title: string; subtitle?: string }) => (
    <ListItem key={r.key} title={r.title} subtitle={r.subtitle} right={<Switch value={on.includes(r.key)} onValueChange={() => flip(r.key)} disabled={paused} accessibilityLabel={r.title} />} />
  );
  const silent = !WAYS.some((w) => on.includes(w.key));
  return (
    <Screen grouped header={<NavBar title="Notifications" variant="large" grouped onBack={() => toast({ message: 'Back to settings' })} />}>
      <ListSection footer="You still get messages about your account and payments.">
        <ListItem title="Pause all" subtitle={paused ? 'Nothing is sent until you turn this off' : undefined} right={<Switch value={paused} onValueChange={setPaused} accessibilityLabel="Pause all" />} />
      </ListSection>
      <ListSection title="Tell me about">{KINDS.map(row)}</ListSection>
      <ListSection title="How">{WAYS.map(row)}</ListSection>
      {silent && !paused ? <Banner tone="warning" title="Nothing will reach you" message="Turn on at least one way to hear from us." /> : null}
      <ListSection title="Quiet hours" footer="Messages wait and arrive together in the morning.">
        {row({ key: 'quiet', title: 'Stay quiet at night' })}
      </ListSection>
      {on.includes('quiet') ? (
        <Card style={{ flexDirection: 'row', gap: 12 }}>
          <View style={{ flex: 1 }}><TimeField label="From" value={from} onChange={setFrom} disabled={paused} /></View>
          <View style={{ flex: 1 }}><TimeField label="Until" value={to} onChange={setTo} disabled={paused} /></View>
        </Card>
      ) : null}
    </Screen>
  );
}
