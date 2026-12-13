// name: Profile
// group: Profile and settings
// summary: A person's page: avatar with status, short bio, three figures, Follow and Message, and a timeline of recent activity.
import { useState } from 'react';
import { View } from 'react-native';
import { Avatar, Button, NavBar, ReadMore, Screen, Stat, StatusDot, Text, Timeline, useToast } from '..';

export default function Profile() {
  const toast = useToast();
  const [following, setFollowing] = useState(false);

  return (
    <Screen header={<NavBar title="Profile" variant="center" onBack={() => toast({ message: 'Back' })} />}>
      <View style={{ alignItems: 'center', gap: 8 }}>
        <Avatar name="Lena Ortiz" size={88} />
        <Text variant="title">Lena Ortiz</Text>
        <StatusDot status="online" label="Online now" />
      </View>
      <ReadMore lines={2}>Product designer in Lisbon. Writes about type on small screens, draws icons at weekends and is slowly walking every tram line in the city.</ReadMore>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <View style={{ flex: 1 }}><Stat label="Posts" value="128" /></View>
        <View style={{ flex: 1 }}><Stat label="Followers" value="4,210" change="+86" tone="success" /></View>
      </View>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <View style={{ flex: 1 }}>
          <Button block variant={following ? 'tinted' : 'filled'} onPress={() => setFollowing(!following)}>{following ? 'Following' : 'Follow'}</Button>
        </View>
        <View style={{ flex: 1 }}>
          <Button block variant="outline" onPress={() => toast({ message: 'Open the chat' })}>Message</Button>
        </View>
      </View>
      <Text variant="headline">Recent activity</Text>
      <Timeline
        items={[
          { title: 'Published "Type that fits a thumb"', time: 'Today', state: 'current' },
          { title: 'Joined the Icons working group', time: 'Mon' },
          { title: 'Reached 4,000 followers', time: 'Last week' },
        ]}
      />
    </Screen>
  );
}
