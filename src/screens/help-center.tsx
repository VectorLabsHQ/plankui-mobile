// name: Help centre
// group: Support
// summary: A search over help topics, a list of topics that filters as you type, and ways to reach a person by chat or email.
import { useState } from 'react';
import { View } from 'react-native';
import CreditCard from '@plankui/icons-native/icons/credit-card';
import Lock from '@plankui/icons-native/icons/lock';
import Mail from '@plankui/icons-native/icons/mail';
import MessageCircle from '@plankui/icons-native/icons/message-circle';
import Truck from '@plankui/icons-native/icons/truck';
import User from '@plankui/icons-native/icons/user';
import { ListItem, ListSection, NavBar, Screen, SearchField, Text, useTheme, useToast } from '..';

const TOPICS = [
  { title: 'Orders and delivery', subtitle: 'Track, change or cancel an order', Icon: Truck },
  { title: 'Payments and refunds', subtitle: 'Cards, receipts and money back', Icon: CreditCard },
  { title: 'Your account', subtitle: 'Email, password and profile', Icon: User },
  { title: 'Privacy and security', subtitle: 'Two-factor sign-in and your data', Icon: Lock },
];

export default function HelpCenter() {
  const t = useTheme();
  const toast = useToast();
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const topics = TOPICS.filter((tp) => !q || `${tp.title} ${tp.subtitle}`.toLowerCase().includes(q));

  return (
    <Screen grouped header={<NavBar title="Help" variant="large" grouped onBack={() => toast({ message: 'Back' })} />}>
      <SearchField value={query} onChangeText={setQuery} placeholder="Search help" />
      <View accessibilityLiveRegion="polite">
        <ListSection title="Topics">
          {topics.map(({ title, subtitle, Icon }) => (
            <ListItem key={title} left={<Icon size={24} color={t.c.ink2} />} title={title} subtitle={subtitle} chevron onPress={() => toast({ message: `Open ${title}` })} />
          ))}
        </ListSection>
        {topics.length ? null : <Text tone="muted" style={{ paddingHorizontal: 16 }}>{`No topics match "${query.trim()}". Ask us below instead.`}</Text>}
      </View>
      <ListSection title="Still need help?" footer="We answer chats from 8 am to 8 pm, Monday to Saturday, and emails within a day.">
        <ListItem left={<MessageCircle size={24} color={t.c.ink2} />} title="Chat with us" subtitle="Usually replies in 5 minutes" chevron onPress={() => toast({ message: 'Open the support chat' })} />
        <ListItem left={<Mail size={24} color={t.c.ink2} />} title="Email us" subtitle="help@halyard.example" chevron onPress={() => toast({ message: 'Open a new email' })} />
      </ListSection>
    </Screen>
  );
}
