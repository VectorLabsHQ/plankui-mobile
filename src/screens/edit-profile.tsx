// name: Edit profile
// group: Account
// summary: Picture, name, username and bio with checks as you fix them, and a Save button that wakes up when something changed.
import { Button, AvatarUpload, ErrorSummary, NavBar, Screen, TextArea, TextField, useForm, useToast } from '..';
import { useState } from 'react';
import { View } from 'react-native';

const START = { name: 'Ana Kovač', username: 'anak', bio: 'Runs the morning shift at Corner Bakery.' };
const TAKEN = ['leo', 'priya', 'noor']; // a real app asks its server

export default function EditProfile() {
  const toast = useToast();
  const [picture, setPicture] = useState<string | null>(null);
  const [saved, setSaved] = useState(START);
  const form = useForm({
    values: START,
    rules: {
      name: (v) => !v.trim() && 'Enter your name.',
      username: (v) => (/^[a-z0-9_]{3,20}$/.test(v) ? null : 'Use 3 to 20 small letters, numbers or underscores.'),
    },
    onSubmit: async (values) => {
      await new Promise((r) => setTimeout(r, 600));
      if (TAKEN.includes(values.username)) return { username: 'Someone has that username. Try another.' };
      setSaved(values);
      toast({ message: 'Profile saved', tone: 'success' });
    },
  });
  const changed = (Object.keys(saved) as (keyof typeof saved)[]).some((k) => form.values[k] !== saved[k]);
  return (
    <Screen
      header={<NavBar title="Edit profile" onBack={() => toast({ message: 'Back to settings' })} />}
      footer={<View style={{ padding: 16 }}><Button block size="lg" disabled={!changed} loading={form.busy} onPress={form.submit}>Save</Button></View>}
    >
      <AvatarUpload
        name={form.values.name || 'You'}
        value={picture}
        onChange={setPicture}
        // Open your picker here, such as expo-image-picker, upload the file and return its address.
        onPick={async () => { toast({ message: 'Your photo picker opens here' }); return null; }}
      />
      <ErrorSummary errors={form.errors} onPress={form.focus} />
      <TextField label="Name" autoComplete="name" {...form.field('name')} />
      <TextField label="Username" autoCapitalize="none" autoCorrect={false} autoComplete="username" hint="People find you by this name." {...form.field('username')} />
      <TextArea label="Bio" rows={3} maxLength={160} counter {...form.field('bio')} />
    </Screen>
  );
}
