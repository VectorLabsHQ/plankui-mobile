// name: Sign in
// group: Authentication
// summary: Email and password with a forgotten-password link, a loading state on the button and a second way in by email link.
import { useState } from 'react';
import { View } from 'react-native';
import Lock from '@plankui/icons-native/icons/lock';
import { Button, Divider, Link, PasswordField, Screen, Text, TextField, useTheme, useToast } from '..';

export default function SignIn() {
  const t = useTheme();
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const emailError = tried && !/^\S+@\S+\.\S+$/.test(email) ? 'Enter an email address, like ada@example.com.' : undefined;
  const passwordError = tried && password.length < 8 ? 'Passwords have at least 8 characters.' : undefined;

  const submit = () => {
    setTried(true);
    if (!/^\S+@\S+\.\S+$/.test(email) || password.length < 8) return;
    setBusy(true);
    // Replace with your sign-in call.
    setTimeout(() => {
      setBusy(false);
      toast({ message: 'Signed in', tone: 'success' });
    }, 900);
  };

  return (
    <Screen>
      <View style={{ gap: 8, marginTop: 24 }}>
        <View style={{ width: 48, height: 48, borderRadius: t.look.r(14), backgroundColor: t.wash(), alignItems: 'center', justifyContent: 'center' }}>
          <Lock size={24} color={t.washInk()} />
        </View>
        <Text variant="largeTitle">Welcome back</Text>
        <Text tone="ink2">Sign in to carry on where you left off.</Text>
      </View>
      <TextField label="Email" value={email} onChangeText={setEmail} error={emailError} placeholder="ada@example.com" keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
      <PasswordField label="Password" kind="current" value={password} onChangeText={setPassword} error={passwordError} />
      <View style={{ alignItems: 'flex-end' }}>
        <Link href="https://example.com/reset" onPress={() => toast({ message: 'Reset link sent' })}>Forgot password?</Link>
      </View>
      <Button block size="lg" loading={busy} onPress={submit}>Sign in</Button>
      <Divider />
      <Button block variant="outline" onPress={() => toast({ message: 'Check your inbox for the link' })}>Email me a sign-in link</Button>
      <Text variant="footnote" tone="muted" center>New here? Create an account from the first screen.</Text>
    </Screen>
  );
}
