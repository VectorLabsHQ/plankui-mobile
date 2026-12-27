// name: Two-factor setup
// group: Account
// summary: Adds an authenticator app in three steps: copy the key, enter the code, save the recovery codes.
import { useState } from 'react';
import { View } from 'react-native';
import { Banner, Button, Card, Checkbox, NavBar, Screen, Steps, Text, TextField, useToast } from '..';

// Your server makes the key and the codes. This demo takes any six digits except 000000.
const KEY = 'PLNK DEMO 4X7Q 2M9T';
const CODES = ['7f3k-92mx', 'q8wd-41vn', 'b5tr-07hc', 'm2zp-68js', 'x9ga-35le', 'c4uy-80rf'];

export default function TwoFactorSetup() {
  const toast = useToast();
  const [step, setStep] = useState(0);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);

  const verify = async () => {
    if (code.length < 6) return setError('Enter all six digits.');
    setBusy(true);
    await new Promise((ok) => setTimeout(ok, 600));
    setBusy(false);
    if (code === '000000') return setError('That code has expired. Try the next one your app shows.');
    setStep(2);
  };

  return (
    <Screen grouped header={<NavBar title="Two-factor sign-in" grouped onBack={() => (step === 1 ? setStep(0) : toast('Back to security'))} />}>
      <Steps steps={['Add the key', 'Enter a code', 'Save your codes']} current={step} />
      {step === 0 ? (
        <>
          <Text tone="ink2">Open your authenticator app, add an account, and paste this key. We ask for its code when you sign in on a new device.</Text>
          <Card>
            <Text variant="footnote" tone="muted">Setup key</Text>
            <Text variant="title2" selectable>{KEY}</Text>
            {/* Put the key on the clipboard with expo-clipboard here. */}
            <Button variant="tinted" onPress={() => toast({ message: 'Key copied' })}>Copy key</Button>
          </Card>
          <Button block size="lg" onPress={() => setStep(1)}>I have added it</Button>
        </>
      ) : null}
      {step === 1 ? (
        <>
          <TextField label="Code from your app" value={code} onChangeText={(v) => { setCode(v.replace(/\D/g, '').slice(0, 6)); setError(undefined); }} keyboardType="number-pad" textContentType="oneTimeCode" autoComplete="one-time-code" hint="Six digits. It changes every 30 seconds." error={error} />
          <Button block size="lg" loading={busy} onPress={() => void verify()}>Check the code</Button>
        </>
      ) : null}
      {step === 2 ? (
        <>
          <Banner tone="success" title="Two-factor sign-in is on" />
          <Card>
            <Text variant="headline">Recovery codes</Text>
            <Text variant="subhead" tone="muted">Each works once, if you lose your phone.</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 12, paddingVertical: 8 }}>
              {CODES.map((c) => <Text key={c} selectable weight="500" style={{ width: '50%', fontVariant: ['tabular-nums'] }}>{c}</Text>)}
            </View>
            <Button variant="tinted" onPress={() => toast({ message: 'Codes copied' })}>Copy codes</Button>
          </Card>
          <Checkbox label="I have saved these codes" checked={saved} onChange={setSaved} />
          <Button block size="lg" disabled={!saved} onPress={() => toast({ message: 'All set', tone: 'success' })}>Finish</Button>
        </>
      ) : null}
    </Screen>
  );
}
