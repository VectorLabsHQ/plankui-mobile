// name: Onboarding
// group: Onboarding
// summary: Three welcome steps with a progress row, Next and Skip, ending on the button that starts the app.
import { useState } from 'react';
import { View } from 'react-native';
import Bell from '@plankui/icons-native/icons/bell';
import Rocket from '@plankui/icons-native/icons/rocket';
import ShieldCheck from '@plankui/icons-native/icons/shield-check';
import { Button, Screen, Steps, Text, useTheme, useToast } from '..';

const PAGES = [
  { icon: Rocket, title: 'Plan the week in a minute', body: 'Add what matters, and the app sorts it into days you can finish.' },
  { icon: Bell, title: 'Reminders that wait for you', body: 'Quiet during focus time, then one summary when you are free.' },
  { icon: ShieldCheck, title: 'Your notes stay yours', body: 'Everything is stored on this phone until you choose to sync.' },
];

export default function Onboarding() {
  const t = useTheme();
  const toast = useToast();
  const [step, setStep] = useState(0);
  const page = PAGES[step];
  const Drawn = page.icon;
  const last = step === PAGES.length - 1;
  const done = () => toast({ message: 'Welcome aboard', tone: 'success' });

  return (
    <Screen
      scroll={false}
      footer={
        <View style={{ padding: 16, gap: 8 }}>
          <Button block size="lg" onPress={() => (last ? done() : setStep(step + 1))}>{last ? 'Get started' : 'Next'}</Button>
          <Button block variant="plain" disabled={last} onPress={done}>Skip</Button>
        </View>
      }
    >
      <Steps variant="dots" steps={PAGES.map((p) => p.title)} current={step} />
      <View style={{ flex: 1, justifyContent: 'center', gap: 16 }}>
        <View style={{ width: 96, height: 96, borderRadius: t.look.r(28), backgroundColor: t.wash(), alignItems: 'center', justifyContent: 'center' }}>
          <Drawn size={44} color={t.washInk()} />
        </View>
        <Text variant="largeTitle">{page.title}</Text>
        <Text tone="ink2">{page.body}</Text>
      </View>
    </Screen>
  );
}
