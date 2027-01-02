// name: Bulk actions
// group: Lists
// summary: Pick several rows, see how many, then archive, mark or delete them with a way back.
import { useState } from 'react';
import { View } from 'react-native';
import Archive from '@plankui/icons-native/icons/archive';
import Mail from '@plankui/icons-native/icons/mail';
import Trash from '@plankui/icons-native/icons/trash';
import { Button, Checkbox, EmptyState, IconButton, ListItem, ListSection, NavBar, NavBarButton, Screen, StatusDot, Text, useTheme, useToast } from '..';

const START = [
  { id: '1', from: 'Halyard', text: 'Your invoice for December', unread: true },
  { id: '2', from: 'Noor Haddad', text: 'Can we move the tasting to Friday?', unread: true },
  { id: '3', from: 'Northline Post', text: 'Your parcel is on its way', unread: false },
  { id: '4', from: 'Tidewater Clinic', text: 'A reminder for Tuesday at ten', unread: false },
  { id: '5', from: 'Leo Duarte', text: 'Photos from the market', unread: true },
  { id: '6', from: 'City Library', text: 'Two books are due soon', unread: false },
];

export default function BulkActions() {
  const t = useTheme();
  const toast = useToast();
  const [mail, setMail] = useState(START);
  const [picking, setPicking] = useState(true);
  const [picked, setPicked] = useState<string[]>(['1', '3']);
  const all = mail.length > 0 && picked.length === mail.length;
  const stop = () => { setPicking(false); setPicked([]); };
  const act = (next: typeof mail, done: string) => {
    const before = mail;
    setMail(next);
    stop();
    toast({ message: done, action: { label: 'Undo', onPress: () => setMail(before) } });
  };
  const count = `${picked.length} ${picked.length === 1 ? 'message' : 'messages'}`;
  const rest = mail.filter((m) => !picked.includes(m.id));
  return (
    <Screen
      grouped
      header={<NavBar title={picking ? `${picked.length} picked` : 'Inbox'} grouped right={mail.length ? <NavBarButton label={picking ? 'Done' : 'Pick'} onPress={() => (picking ? stop() : setPicking(true))} /> : undefined} />}
      footer={picking && mail.length ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, padding: 16 }}>
          <View style={{ flex: 1, alignItems: 'flex-start' }}><Button size="sm" variant="plain" onPress={() => setPicked(all ? [] : mail.map((m) => m.id))}>{all ? 'Pick none' : 'Pick all'}</Button></View>
          <IconButton icon={(c, s) => <Mail color={c} size={s} />} accessibilityLabel={`Mark ${count} as read`} disabled={!picked.length} onPress={() => act(mail.map((m) => (picked.includes(m.id) ? { ...m, unread: false } : m)), `${count} marked as read`)} />
          <IconButton icon={(c, s) => <Archive color={c} size={s} />} accessibilityLabel={`Archive ${count}`} disabled={!picked.length} onPress={() => act(rest, `${count} archived`)} />
          <IconButton icon={(c, s) => <Trash color={c} size={s} />} accessibilityLabel={`Delete ${count}`} disabled={!picked.length} onPress={() => act(rest, `${count} deleted`)} />
        </View>
      ) : null}
    >
      {mail.length ? (
        <ListSection>
          {mail.map((m) => {
            const on = picked.includes(m.id);
            const flip = () => setPicked((p) => (on ? p.filter((x) => x !== m.id) : [...p, m.id]));
            return (
              <ListItem
                key={m.id}
                left={picking ? <View pointerEvents="none" importantForAccessibility="no-hide-descendants" aria-hidden><Checkbox checked={on} onChange={flip} /></View> : undefined}
                title={m.from}
                subtitle={m.text}
                right={m.unread ? <StatusDot status="online" /> : undefined}
                chevron={!picking}
                onPress={picking ? flip : () => toast({ message: `Open ${m.from}` })}
              />
            );
          })}
        </ListSection>
      ) : <EmptyState icon={<Mail size={28} color={t.washInk()} />} title="Nothing left here" message="New messages show up as they arrive." action={{ label: 'Start again', onPress: () => setMail(START) }} />}
      {picking ? null : <Text variant="footnote" tone="muted" center>Tap Pick to choose several at once.</Text>}
    </Screen>
  );
}
