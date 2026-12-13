// name: Wallet
// group: Finance
// summary: A balance that counts up over a trend line, three quick actions, a week of spending as bars and the latest payments.
import { View } from 'react-native';
import { Avatar, BarChart, Button, Card, CountUp, ListItem, ListSection, NavBar, Screen, Sparkline, Text, useToast } from '..';

const WEEK = [
  { label: 'Mon', value: 42 }, { label: 'Tue', value: 18 }, { label: 'Wed', value: 64 }, { label: 'Thu', value: 30 },
  { label: 'Fri', value: 96 }, { label: 'Sat', value: 71 }, { label: 'Sun', value: 25 },
];
const PAYMENTS = [
  { who: 'Corner Bakery', when: 'Today, 8:14', amount: '-$6.40' },
  { who: 'Noor Haddad', when: 'Yesterday', amount: '+$120.00' },
  { who: 'City Transit', when: 'Monday', amount: '-$2.90' },
];

export default function Wallet() {
  const toast = useToast();
  return (
    <Screen grouped header={<NavBar title="Wallet" variant="large" grouped />}>
      <Card>
        <View style={{ gap: 4 }}>
          <Text variant="subhead" tone="muted">Balance</Text>
          <CountUp value={12480.52} decimals={2} prefix="$" variant="largeTitle" />
          <Sparkline data={[9.8, 10.4, 10.1, 11.2, 11.0, 11.9, 12.5]} trend height={48} accessibilityLabel="Balance over the last seven days, rising" />
        </View>
      </Card>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {['Send', 'Request', 'Top up'].map((label) => (
          <View key={label} style={{ flex: 1 }}>
            <Button block variant="tinted" onPress={() => toast({ message: label })}>{label}</Button>
          </View>
        ))}
      </View>
      <Card>
        <View style={{ gap: 12 }}>
          <Text variant="headline">Spent this week</Text>
          <BarChart data={WEEK} height={140} format={(n) => `$${n}`} defaultSelected={4} accessibilityLabel="Spending by day this week" />
        </View>
      </Card>
      <ListSection title="Latest">
        {PAYMENTS.map((p) => (
          <ListItem key={p.who} left={<Avatar name={p.who} size={36} />} title={p.who} subtitle={p.when} value={p.amount} />
        ))}
      </ListSection>
    </Screen>
  );
}
