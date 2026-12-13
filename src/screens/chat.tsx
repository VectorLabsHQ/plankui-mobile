// name: Chat
// group: Chat
// summary: A message thread with runs of bubbles, a typing indicator and a composer that sends on the button or the keyboard.
import { useState } from 'react';
import { View } from 'react-native';
import { IconButton, MessageBubble, NavBar, Screen, TextField, TypingIndicator, useToast } from '..';

type Message = { id: number; from: 'me' | 'them'; text: string };
const START: Message[] = [
  { id: 1, from: 'them', text: 'Are we still on for the review?' },
  { id: 2, from: 'them', text: 'Thursday, 3 pm.' },
  { id: 3, from: 'me', text: 'Yes. I moved it to the big room.' },
];

export default function Chat() {
  const toast = useToast();
  const [messages, setMessages] = useState(START);
  const [draft, setDraft] = useState('');
  const send = () => {
    const text = draft.trim();
    if (!text) return;
    setMessages((m) => [...m, { id: m.length + 1, from: 'me', text }]);
    setDraft('');
  };

  return (
    <Screen
      header={<NavBar title="Ravi Menon" subtitle="Online" onBack={() => toast({ message: 'Back' })} />}
      footer={
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8, padding: 12 }}>
          <View style={{ flex: 1 }}>
            <TextField label="Message" value={draft} onChangeText={setDraft} placeholder="Write a message" returnKeyType="send" onSubmitEditing={send} />
          </View>
          <IconButton icon="arrow-right" variant="filled" accessibilityLabel="Send" disabled={!draft.trim()} onPress={send} />
        </View>
      }
    >
      <View style={{ gap: 4 }}>
        {messages.map((m, i) => (
          <MessageBubble key={m.id} from={m.from} last={messages[i + 1]?.from !== m.from} meta={i === messages.length - 1 && m.from === 'me' ? 'Delivered' : undefined}>
            {m.text}
          </MessageBubble>
        ))}
        <TypingIndicator accessibilityLabel="Ravi is typing" />
      </View>
    </Screen>
  );
}
