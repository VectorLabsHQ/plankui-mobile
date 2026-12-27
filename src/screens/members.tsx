// name: Members
// group: Teams
// summary: A team's people with their roles, a role picker for the one you tap, and a sheet to invite someone by email.
import { useState } from 'react';
import { View } from 'react-native';
import { Avatar, Badge, Button, Card, ListItem, ListSection, NavBar, NavBarButton, Screen, Select, Sheet, Text, TextField, useToast } from '..';

const ROLES = [
  { value: 'owner', label: 'Owner', description: 'Billing and everything else' },
  { value: 'admin', label: 'Admin', description: 'Manages people and settings' },
  { value: 'member', label: 'Member', description: 'Works on projects' },
  { value: 'viewer', label: 'Viewer', description: 'Can look but not change' },
];
const roleName = (v: string) => ROLES.find((r) => r.value === v)?.label ?? v;
const START = [
  { email: 'ana@halyard.example', name: 'Ana Kovač', role: 'owner', pending: false },
  { email: 'leo@halyard.example', name: 'Leo Duarte', role: 'admin', pending: false },
  { email: 'priya@halyard.example', name: 'Priya Shah', role: 'member', pending: false },
  { email: 'noor@halyard.example', name: 'Noor Haddad', role: 'viewer', pending: false },
];
const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);

export default function Members() {
  const toast = useToast();
  const [people, setPeople] = useState(START);
  const [editing, setEditing] = useState<string | null>(null);
  const [inviting, setInviting] = useState(false);
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string>();
  const person = people.find((p) => p.email === editing);

  const invite = () => {
    const e = email.trim().toLowerCase();
    if (!isEmail(e)) return setError('Enter an email address like name@example.com');
    if (people.some((p) => p.email === e)) return setError('This person is already on the team');
    // a real app posts the invite to its server here
    setPeople([...people, { email: e, name: e, role: 'member', pending: true }]);
    setInviting(false);
    setEmail('');
    toast({ message: `Invite sent to ${e}`, tone: 'success' });
  };

  return (
    <Screen
      grouped
      header={<NavBar title="Members" variant="large" grouped right={<NavBarButton icon="plus" accessibilityLabel="Invite someone" onPress={() => setInviting(true)} />} />}
    >
      <ListSection title={`Halyard · ${people.length} people`} footer="Tap someone to change their role or remove them.">
        {people.map((p) => (
          <ListItem
            key={p.email}
            left={<Avatar name={p.name} size={36} />}
            title={p.name}
            subtitle={p.email}
            right={p.pending ? <Badge tone="warning">Invited</Badge> : undefined}
            value={p.pending ? undefined : roleName(p.role)}
            selected={editing === p.email}
            onPress={p.role === 'owner' ? undefined : () => setEditing(editing === p.email ? null : p.email)}
          />
        ))}
      </ListSection>
      {person ? (
        <Card>
          <View style={{ gap: 16 }}>
            <Text variant="headline">{person.name}</Text>
            <Select
              label="Role"
              value={person.role}
              options={ROLES.filter((r) => r.value !== 'owner')}
              onChange={(v) => {
                setPeople(people.map((p) => (p.email === person.email ? { ...p, role: v } : p)));
                toast({ message: `${person.name} is now ${roleName(v)}` });
              }}
            />
            <Button block variant="plain" tone="danger" onPress={() => { setPeople(people.filter((p) => p.email !== person.email)); setEditing(null); toast({ message: `Removed ${person.name}` }); }}>Remove from team</Button>
          </View>
        </Card>
      ) : null}
      <Button block variant="tinted" onPress={() => setInviting(true)}>Invite someone</Button>
      <Sheet open={inviting} onClose={() => setInviting(false)} title="Invite someone">
        <View style={{ gap: 16, paddingTop: 8 }}>
          <TextField label="Email" value={email} onChangeText={(v) => { setEmail(v); setError(undefined); }} error={error} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" returnKeyType="send" onSubmitEditing={invite} />
          <Text variant="footnote" tone="muted">They join as a Member. You can change their role once they accept. The link works for 7 days.</Text>
          <Button block size="lg" disabled={!email.trim()} onPress={invite}>Send invite</Button>
        </View>
      </Sheet>
    </Screen>
  );
}
