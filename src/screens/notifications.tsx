// name: Notifications
// group: Utility
// summary: Notifications grouped into Today and Earlier, a dot on each unread one, tap to mark it read and Mark all read.
import { useState } from 'react';
import { View } from 'react-native';
import { Avatar, ListItem, ListSection, NavBar, NavBarButton, Screen, StatusDot, Text, useToast } from '..';

const START = [
  { id: 1, day: 'Today', who: 'Ana Kovač', what: 'commented on Spring launch plan', when: '9:40', unread: true },
  { id: 2, day: 'Today', who: 'Leo Duarte', what: 'assigned you Fix the sign-in copy', when: '8:15', unread: true },
  { id: 3, day: 'Today', who: 'Priya Shah', what: 'shared Brand colours with you', when: '7:52', unread: false },
  { id: 4, day: 'Earlier', who: 'Noor Haddad', what: 'mentioned you in Design review', when: 'Mon', unread: true },
  { id: 5, day: 'Earlier', who: 'Ana Kovač', what: 'accepted your invite to Halyard', when: 'Sun', unread: false },
];

export default function Notifications() {
  const toast = useToast();
  const [items, setItems] = useState(START);
  const unread = items.filter((n) => n.unread).length;
  const read = (id: number) => setItems(items.map((n) => (n.id === id ? { ...n, unread: false } : n)));

  return (
    <Screen
      grouped
      header={
        <NavBar
          title="Notifications"
          variant="large"
          grouped
          right={<NavBarButton label="Mark all read" disabled={!unread} onPress={() => { setItems(items.map((n) => ({ ...n, unread: false }))); toast({ message: 'All marked as read' }); }} />}
        />
      }
    >
      <View accessibilityLiveRegion="polite">
        <Text variant="subhead" tone="muted">{unread ? `${unread} unread` : 'You are all caught up'}</Text>
      </View>
      {['Today', 'Earlier'].map((day) => (
        <ListSection key={day} title={day}>
          {items.filter((n) => n.day === day).map((n) => (
            <ListItem
              key={n.id}
              left={<Avatar name={n.who} size={36} />}
              title={`${n.who} ${n.what}`}
              subtitle={n.unread ? `${n.when} · Unread` : n.when}
              right={n.unread ? <StatusDot status="online" /> : undefined}
              onPress={() => read(n.id)}
            />
          ))}
        </ListSection>
      ))}
    </Screen>
  );
}
