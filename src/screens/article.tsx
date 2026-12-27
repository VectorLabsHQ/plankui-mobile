// name: Article
// group: Content
// summary: A post with its title, author, date and reading time, the body with Read more, and related posts underneath.
import { useState } from 'react';
import { View } from 'react-native';
import { Avatar, Badge, Divider, ListItem, ListSection, NavBar, NavBarButton, ReadMore, Screen, Text, useToast } from '..';

const BODY =
  'Most screens are read with one thumb on a moving bus. That changes what good type looks like. Body text wants 16 points or more, lines of about 35 to 45 characters, and a line height near 1.4 so the eye finds the next line without trying.\n\nHeadings can be tighter. Give them less line height and a little less tracking, and let the weight do the work instead of the size. Two sizes of heading are usually enough on a phone.\n\nLast, test in the dark. Light text on a dark ground looks heavier, so a weight that reads well in daylight can feel loud at night. Drop one step of weight in dark mode if your type family has it.';
const RELATED = [
  { title: 'Icons at 24 points', meta: 'Leo Duarte · 4 min' },
  { title: 'When to use a sheet', meta: 'Priya Shah · 6 min' },
  { title: 'Colour that passes in the dark', meta: 'Noor Haddad · 5 min' },
];

export default function Article() {
  const toast = useToast();
  const [saved, setSaved] = useState(false);

  return (
    <Screen
      header={
        <NavBar
          title="Journal"
          onBack={() => toast({ message: 'Back to the journal' })}
          right={<NavBarButton label={saved ? 'Saved' : 'Save'} onPress={() => { setSaved(!saved); toast({ message: saved ? 'Removed from saved' : 'Saved for later' }); }} />}
        />
      }
    >
      <View style={{ gap: 12 }}>
        <View style={{ flexDirection: 'row' }}><Badge tone="neutral">Typography</Badge></View>
        <Text variant="title" accessibilityRole="header">Type that fits a thumb</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Avatar name="Ana Kovač" size={36} />
          <View style={{ gap: 2 }}>
            <Text variant="subhead" weight="600">Ana Kovač</Text>
            <Text variant="footnote" tone="muted">12 March 2026 · 5 min read</Text>
          </View>
        </View>
      </View>
      <Divider />
      <ReadMore lines={6}>{BODY}</ReadMore>
      <ListSection title="Related">
        {RELATED.map((r) => <ListItem key={r.title} title={r.title} subtitle={r.meta} chevron onPress={() => toast({ message: `Open ${r.title}` })} />)}
      </ListSection>
    </Screen>
  );
}
