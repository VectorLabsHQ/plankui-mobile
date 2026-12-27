// name: Order tracking
// group: Commerce
// summary: Where an order is from placed to delivered, the courier with a call button, and a sheet of ways to get help.
import { useState } from 'react';
import { View } from 'react-native';
import Phone from '@plankui/icons-native/icons/phone';
import { Avatar, Badge, Button, Card, IconButton, ListItem, ListSection, NavBar, NavBarButton, Screen, Sheet, Steps, Text, Timeline, useToast } from '..';

const STAGES = ['Placed', 'Packed', 'On the way', 'Delivered'];
const AT = 2;

export default function OrderTracking() {
  const toast = useToast();
  const [help, setHelp] = useState(false);
  const pick = (message: string) => {
    setHelp(false);
    toast({ message });
  };

  return (
    <Screen
      header={<NavBar title="Order 4821" onBack={() => toast({ message: 'Back to orders' })} right={<NavBarButton label="Help" onPress={() => setHelp(true)} />} />}
    >
      <Card>
        <View style={{ gap: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <Text variant="headline">Arrives today, 2 to 4 pm</Text>
            <Badge tone="success">On time</Badge>
          </View>
          <Steps steps={STAGES} current={AT} />
        </View>
      </Card>
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Avatar name="Leo Duarte" size={44} />
          <View style={{ flex: 1, gap: 4 }}>
            <Text variant="headline">Leo Duarte</Text>
            <Text variant="subhead" tone="muted">Your courier · 3 stops away</Text>
          </View>
          <IconButton icon={(color, size) => <Phone size={size} color={color} />} accessibilityLabel="Call Leo Duarte" onPress={() => toast({ message: 'Calling Leo Duarte' })} />
        </View>
      </Card>
      <Text variant="headline">Progress</Text>
      <Timeline
        items={[
          { title: 'Order placed', detail: '3 items, $170.00', time: 'Mon 9:12', state: 'done' },
          { title: 'Packed', detail: 'Halyard warehouse, Leeds', time: 'Mon 16:40', state: 'done' },
          { title: 'On the way', detail: 'With Leo since 8:05', time: 'Today', state: 'current' },
          { title: 'Delivered', detail: 'To 14 Mill Lane', state: 'next' },
        ]}
      />
      <Button block variant="outline" onPress={() => setHelp(true)}>Get help with this order</Button>
      <Sheet open={help} onClose={() => setHelp(false)} title="Help with order 4821">
        <ListSection>
          <ListItem title="Change the delivery time" chevron onPress={() => pick('Open delivery times')} />
          <ListItem title="Leave it with a neighbour" chevron onPress={() => pick('Open delivery notes')} />
          <ListItem title="Something is missing" chevron onPress={() => pick('Open a missing item report')} />
          <ListItem title="Chat with support" chevron onPress={() => pick('Open the support chat')} />
        </ListSection>
      </Sheet>
    </Screen>
  );
}
