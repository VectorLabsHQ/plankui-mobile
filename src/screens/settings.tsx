// name: Settings
// group: Profile and settings
// summary: A grouped settings screen: account row, switches, values that open pickers and a sign-out that asks first.
import { useState } from 'react';
import { Avatar, Dialog, ListItem, ListSection, NavBar, Screen, Switch, useToast } from '..';

export default function Settings() {
  const toast = useToast();
  const [push, setPush] = useState(true);
  const [digest, setDigest] = useState(false);
  const [sounds, setSounds] = useState(true);
  const [asking, setAsking] = useState(false);

  return (
    <Screen grouped header={<NavBar title="Settings" variant="large" grouped />}>
      <ListSection>
        <ListItem left={<Avatar name="Ada Park" size={44} />} title="Ada Park" subtitle="ada@example.com" chevron onPress={() => toast({ message: 'Open the account screen' })} />
      </ListSection>
      <ListSection title="Notifications" footer="The weekly digest arrives on Monday morning.">
        <ListItem title="Push notifications" right={<Switch value={push} onValueChange={setPush} accessibilityLabel="Push notifications" />} />
        <ListItem title="Weekly digest" right={<Switch value={digest} onValueChange={setDigest} accessibilityLabel="Weekly digest" />} />
        <ListItem title="Sounds" right={<Switch value={sounds} onValueChange={setSounds} accessibilityLabel="Sounds" />} />
      </ListSection>
      <ListSection title="App">
        <ListItem title="Appearance" value="System" chevron onPress={() => toast({ message: 'Open the appearance picker' })} />
        <ListItem title="Language" value="English" chevron onPress={() => toast({ message: 'Open the language picker' })} />
        <ListItem title="Help" chevron onPress={() => toast({ message: 'Open help' })} />
      </ListSection>
      <ListSection>
        <ListItem title="Sign out" destructive onPress={() => setAsking(true)} />
      </ListSection>
      <Dialog
        open={asking}
        onClose={() => setAsking(false)}
        title="Sign out?"
        message="You will need your password to sign in again."
        buttons={[
          { label: 'Cancel', style: 'cancel' },
          { label: 'Sign out', style: 'destructive', onPress: () => toast({ message: 'Signed out' }) },
        ]}
      />
    </Screen>
  );
}
