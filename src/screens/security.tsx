// name: Security
// group: Account
// summary: Devices that are signed in, each with a sign-out that asks first, and a switch for two-factor sign-in.
import { useState } from 'react';
import Laptop from '@plankui/icons-native/icons/laptop';
import Smartphone from '@plankui/icons-native/icons/smartphone';
import Tablet from '@plankui/icons-native/icons/tablet';
import { Badge, Dialog, ListItem, ListSection, NavBar, Screen, Switch, useTheme, useToast } from '..';

const ICONS = { phone: Smartphone, laptop: Laptop, tablet: Tablet };
const START = [
  { id: 'a', name: 'This phone', kind: 'phone' as const, where: 'Lisbon · Active now', current: true },
  { id: 'b', name: 'Work laptop', kind: 'laptop' as const, where: 'Lisbon · 2 hours ago', current: false },
  { id: 'c', name: 'Home tablet', kind: 'tablet' as const, where: 'Porto · 12 days ago', current: false },
];

export default function Security() {
  const t = useTheme();
  const toast = useToast();
  const [devices, setDevices] = useState(START);
  const [twoFactor, setTwoFactor] = useState(false);
  const [asking, setAsking] = useState<string | null>(null);
  const target = devices.find((d) => d.id === asking);
  const others = devices.filter((d) => !d.current);

  const signOut = (ids: string[]) => {
    // a real app revokes these sessions on its server here
    setDevices(devices.filter((d) => !ids.includes(d.id)));
    toast({ message: ids.length > 1 ? 'Signed out of other devices' : 'Device signed out' });
  };

  return (
    <Screen grouped header={<NavBar title="Security" variant="large" grouped onBack={() => toast({ message: 'Back to settings' })} />}>
      <ListSection title="Two-factor sign-in" footer={twoFactor ? 'You will enter a code from your authenticator app when you sign in on a new device.' : 'Ask for a code as well as your password when you sign in on a new device.'}>
        <ListItem
          title="Two-factor sign-in"
          subtitle={twoFactor ? 'On' : 'Off'}
          right={<Switch value={twoFactor} onValueChange={(v) => { setTwoFactor(v); toast({ message: v ? 'Two-factor sign-in is on' : 'Two-factor sign-in is off' }); }} accessibilityLabel="Two-factor sign-in" />}
        />
      </ListSection>
      <ListSection title="Signed in" footer="Tap a device to sign it out.">
        {devices.map((d) => {
          const Icon = ICONS[d.kind];
          return (
            <ListItem
              key={d.id}
              left={<Icon size={24} color={t.c.ink2} />}
              title={d.name}
              subtitle={d.where}
              right={d.current ? <Badge tone="success">This device</Badge> : undefined}
              chevron={!d.current}
              onPress={d.current ? undefined : () => setAsking(d.id)}
            />
          );
        })}
      </ListSection>
      {others.length ? (
        <ListSection>
          <ListItem title="Sign out of all other devices" destructive onPress={() => setAsking('others')} />
        </ListSection>
      ) : null}
      <Dialog
        open={!!asking}
        onClose={() => setAsking(null)}
        title={target ? `Sign out ${target.name}?` : 'Sign out other devices?'}
        message={target ? 'It will need your password to sign in again.' : `${others.length} ${others.length === 1 ? 'device' : 'devices'} will need your password to sign in again.`}
        buttons={[
          { label: 'Cancel', style: 'cancel' },
          { label: 'Sign out', style: 'destructive', onPress: () => signOut(target ? [target.id] : others.map((d) => d.id)) },
        ]}
      />
    </Screen>
  );
}
