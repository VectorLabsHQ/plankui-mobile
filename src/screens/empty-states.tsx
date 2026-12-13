// name: Empty and error states
// group: Feedback and states
// summary: The four states a list needs besides its rows: nothing yet, loading, offline and failed, each with its way forward.
import { useState } from 'react';
import { View } from 'react-native';
import CloudOff from '@plankui/icons-native/icons/cloud-off';
import Inbox from '@plankui/icons-native/icons/inbox';
import WifiOff from '@plankui/icons-native/icons/wifi-off';
import { Banner, EmptyState, NavBar, Screen, SegmentedControl, Spinner, Text, useTheme, useToast } from '..';

const STATES = ['Empty', 'Loading', 'Offline', 'Failed'];

export default function EmptyStates() {
  const t = useTheme();
  const toast = useToast();
  const [state, setState] = useState(0);
  const retry = () => toast({ message: 'Trying again' });

  return (
    <Screen
      scroll={false}
      header={<NavBar title="Inbox" variant="standard" accessory={<SegmentedControl accessibilityLabel="State" options={STATES} value={state} onChange={setState} />} />}
    >
      {state === 3 ? <Banner tone="danger" title="Could not load your messages" message="The server did not answer." action={{ label: 'Try again', onPress: retry }} /> : null}
      <View style={{ flex: 1, justifyContent: 'center' }}>
        {state === 0 ? <EmptyState icon={<Inbox size={40} color={t.c.muted} />} title="No messages yet" message="When someone writes to you, it shows up here." action={{ label: 'Write the first one', onPress: () => toast({ message: 'Open the composer' }) }} /> : null}
        {state === 1 ? (
          <View style={{ alignItems: 'center', gap: 12 }}>
            <Spinner size="large" accessibilityLabel="Loading messages" />
            <Text tone="muted">Loading messages</Text>
          </View>
        ) : null}
        {state === 2 ? <EmptyState icon={<WifiOff size={40} color={t.c.muted} />} title="You are offline" message="Messages you already opened are still here." action={{ label: 'Try again', onPress: retry }} /> : null}
        {state === 3 ? <EmptyState icon={<CloudOff size={40} color={t.c.muted} />} title="Nothing to show" message="Pull down or try again in a moment." /> : null}
      </View>
    </Screen>
  );
}
