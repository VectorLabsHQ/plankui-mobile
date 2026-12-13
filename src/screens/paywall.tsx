// name: Paywall
// group: Paywalls and pricing
// summary: An upgrade screen: what the plan adds, a yearly or monthly choice with the saving, and the trial button with its terms.
import { useState } from 'react';
import { View } from 'react-native';
import Crown from '@plankui/icons-native/icons/crown';
import { Badge, Button, Glyph, NavBar, RadioGroup, Screen, Text, useTheme, useToast } from '..';

const ADDS = ['Unlimited projects', 'Sync across every device', 'Export to PDF and CSV', 'Priority support'];
const PLANS = [
  { value: 'year', label: 'Yearly', description: '$48 a year, which is $4 a month', price: '$48' },
  { value: 'month', label: 'Monthly', description: '$6 a month, cancel any time', price: '$6' },
];

export default function Paywall() {
  const t = useTheme();
  const toast = useToast();
  const [plan, setPlan] = useState('year');

  return (
    <Screen
      header={<NavBar title="Upgrade" variant="modal" onBack={() => toast({ message: 'Closed' })} />}
      footer={
        <View style={{ padding: 16, gap: 8 }}>
          <Button block size="lg" onPress={() => toast({ message: 'Trial started', tone: 'success' })}>Start 7 days free</Button>
          <Text variant="footnote" tone="muted" center>{`Then ${PLANS.find((p) => p.value === plan)!.price} a ${plan}. Cancel any time in Settings.`}</Text>
        </View>
      }
    >
      <View style={{ gap: 8 }}>
        <View style={{ width: 56, height: 56, borderRadius: t.look.r(16), backgroundColor: t.wash(), alignItems: 'center', justifyContent: 'center' }}>
          <Crown size={28} color={t.washInk()} />
        </View>
        <Text variant="largeTitle">Do more with Pro</Text>
        <View style={{ flexDirection: 'row' }}><Badge tone="success">Yearly saves 33%</Badge></View>
      </View>
      <View style={{ gap: 12 }}>
        {ADDS.map((line) => (
          <View key={line} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Glyph name="check" color={t.c.success} size={20} strokeWidth={2.25} />
            <Text>{line}</Text>
          </View>
        ))}
      </View>
      <RadioGroup accessibilityLabel="Plan" value={plan} onChange={setPlan} options={PLANS.map(({ value, label, description }) => ({ value, label, description }))} />
    </Screen>
  );
}
