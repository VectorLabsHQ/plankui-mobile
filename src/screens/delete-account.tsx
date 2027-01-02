// name: Delete account
// group: Account
// summary: What goes and what stays, a download first, and a word to type before the delete button works.
import { useState } from 'react';
import { Banner, Button, Card, Dialog, EmptyState, Glyph, NavBar, Screen, Text, TextField, useTheme, useToast } from '..';
import { View } from 'react-native';

const GOES = ['Your profile and picture', '3 projects that only you can open', 'Comments in the app, shown as from a former member'];
const STAYS = ['Shared projects, now owned by Leo Duarte', 'Invoices, which the law has us keep for seven years'];

export default function DeleteAccount() {
  const t = useTheme();
  const toast = useToast();
  const [word, setWord] = useState('');
  const [sure, setSure] = useState(false);
  const [done, setDone] = useState(false);
  const list = (title: string, items: string[], icon: 'close' | 'check') => (
    <Card style={{ gap: 12 }}>
      <Text variant="headline" accessibilityRole="header">{title}</Text>
      {items.map((x) => (
        <View key={x} style={{ flexDirection: 'row', gap: 12 }}>
          <View style={{ height: 20, justifyContent: 'center' }}><Glyph name={icon} size={16} color={icon === 'close' ? t.washInk(t.c.danger) : t.washInk(t.c.success)} /></View>
          <Text variant="subhead" tone="ink2" style={{ flex: 1 }}>{x}</Text>
        </View>
      ))}
    </Card>
  );
  if (done) {
    return (
      <Screen grouped header={<NavBar title="Delete account" grouped />}>
        <EmptyState icon={<Glyph name="clock" size={28} color={t.washInk()} />} title="Your account goes in 30 days" message="Sign in before then to keep it. After that it is gone for good." action={{ label: 'Keep my account', onPress: () => { setDone(false); setWord(''); toast({ message: 'Your account stays', tone: 'success' }); } }} />
      </Screen>
    );
  }
  return (
    <Screen grouped header={<NavBar title="Delete account" grouped onBack={() => toast({ message: 'Back to settings' })} />}>
      {list('This goes', GOES, 'close')}
      {list('This stays', STAYS, 'check')}
      <Banner title="Take your work with you" message="We send a file with everything you made." action={{ label: 'Ask for a download', onPress: () => toast({ message: 'We will email you a link', tone: 'success' }) }} />
      <Card><TextField label="Type DELETE to go on" value={word} onChangeText={setWord} autoCapitalize="characters" autoCorrect={false} /></Card>
      <Button block size="lg" tone="danger" disabled={word.trim().toUpperCase() !== 'DELETE'} onPress={() => setSure(true)}>Delete my account</Button>
      <Dialog open={sure} onClose={() => setSure(false)} title="Delete your account?" message="You have 30 days to change your mind." buttons={[{ label: 'Keep it', style: 'cancel' }, { label: 'Delete', style: 'destructive', onPress: () => setDone(true) }]} />
    </Screen>
  );
}
