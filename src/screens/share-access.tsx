// name: Share access
// group: Team
// summary: Invite people to a document, change what each can do or remove them, and set who can open the link.
import { useState } from 'react';
import { Avatar, Badge, Button, Card, ListItem, ListSection, NavBar, Screen, SegmentedControl, Sheet, Switch, Text, TextField, useToast } from '..';

const ROLES = ['View', 'Comment', 'Edit'];
type Person = { id: string; name: string; email: string; role: number | 'owner' };
const START: Person[] = [
  { id: '1', name: 'Mara Lindqvist', email: 'mara@halyard.example', role: 'owner' },
  { id: '2', name: 'Tomas Reyes', email: 'tomas@halyard.example', role: 2 },
  { id: '3', name: 'Ines Okafor', email: 'ines@halyard.example', role: 0 },
];

export default function ShareAccess() {
  const toast = useToast();
  const [people, setPeople] = useState(START);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState(0);
  const [error, setError] = useState<string | undefined>();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const person = people.find((p) => p.id === editing);

  const invite = () => {
    const to = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) return setError('Enter an email address like name@example.com.');
    if (people.some((p) => p.email === to)) return setError('This person already has access.');
    // A real app sends the invite from its server here.
    setPeople([...people, { id: to, name: to.split('@')[0]!, email: to, role }]);
    setEmail('');
    toast({ message: `Invite sent to ${to}`, tone: 'success' });
  };

  return (
    <Screen grouped header={<NavBar title="Share Autumn plan" grouped onBack={() => toast('Back to the plan')} />}>
      <Card style={{ gap: 16 }}>
        <TextField label="Invite by email" value={email} onChangeText={(v) => { setEmail(v); setError(undefined); }} placeholder="name@company.example" keyboardType="email-address" autoCapitalize="none" autoComplete="email" error={error} />
        <SegmentedControl options={ROLES} value={role} onChange={setRole} accessibilityLabel="What they can do" />
        <Button block onPress={invite}>Send invite</Button>
      </Card>
      <ListSection title="People with access" footer="Tap a person to change what they can do.">
        {people.map((p) => (
          <ListItem key={p.id} left={<Avatar name={p.name} size={32} />} title={p.name} subtitle={p.email} right={<Badge tone="neutral">{p.role === 'owner' ? 'Owner' : ROLES[p.role]!}</Badge>} chevron={p.role !== 'owner'} onPress={p.role === 'owner' ? undefined : () => setEditing(p.id)} />
        ))}
      </ListSection>
      <ListSection title="Link">
        <ListItem title="Anyone with the link" subtitle={open ? 'Can view' : 'Only people invited'} right={<Switch value={open} onValueChange={setOpen} accessibilityLabel="Anyone with the link can view" />} />
        <ListItem title="Copy link" onPress={() => toast({ message: 'Link copied' })} chevron={false} />
      </ListSection>
      <Sheet open={!!person} onClose={() => setEditing(null)} title={person?.name}>
        <Text variant="subhead" tone="muted">{person?.email}</Text>
        <SegmentedControl options={ROLES} value={typeof person?.role === 'number' ? person.role : 0} onChange={(r) => setPeople(people.map((p) => (p.id === editing ? { ...p, role: r } : p)))} accessibilityLabel="What they can do" />
        <Button block variant="tinted" tone="danger" onPress={() => { setPeople(people.filter((p) => p.id !== editing)); setEditing(null); toast({ message: 'Access removed' }); }}>Remove access</Button>
      </Sheet>
    </Screen>
  );
}
