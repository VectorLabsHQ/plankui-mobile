// name: Email draft
// group: AI
// summary: A reply written by an agent in three tones, editable before it goes, with a few seconds to undo sending.
import { useEffect, useState } from 'react';
import { Banner, Button, Card, DescriptionList, NavBar, Screen, SegmentedControl, Text, TextArea, useToast } from '..';

const VERSIONS = [
  { tone: 'Friendly', body: 'Hi Ines,\n\nThanks for your patience with the export. It is fixed, and customers without a country now come through with an empty column.\n\nCould you try it once more and tell me if anything still looks off?\n\nJon' },
  { tone: 'Short', body: 'Hi Ines,\n\nThe export is fixed. Customers without a country now export with an empty column. Please try again.\n\nJon' },
  { tone: 'Formal', body: 'Dear Ines,\n\nThe fault in the customer export has been corrected. Records without a country are now included with an empty value.\n\nPlease let us know if you need anything further.\n\nKind regards,\nJon Halvorsen' },
];
const UNDO = 5;

export default function EmailDraft() {
  const toast = useToast();
  const [tone, setTone] = useState(0);
  const [edits, setEdits] = useState<Record<number, string>>({});
  const [left, setLeft] = useState<number | null>(null);
  const body = edits[tone] ?? VERSIONS[tone]!.body;

  useEffect(() => {
    if (!left) return;
    const id = setTimeout(() => setLeft(left - 1), 1000); // at 0 a real app hands the mail to its server
    return () => clearTimeout(id);
  }, [left]);

  return (
    <Screen grouped header={<NavBar title="Reply to Ines" grouped onBack={() => toast('Back to the inbox')} />}>
      <Text variant="subhead" tone="muted">Written by your support agent. Nothing is sent until you press Send.</Text>
      <SegmentedControl options={VERSIONS.map((v) => v.tone)} value={tone} onChange={setTone} accessibilityLabel="Tone" />
      <Card>
        <DescriptionList items={[{ label: 'To', value: 'ines@corner-bakery.example' }, { label: 'Subject', value: 'Your export is fixed' }]} />
      </Card>
      <Card><TextArea label="Message" value={body} onChangeText={(v) => setEdits({ ...edits, [tone]: v })} rows={9} editable={left === null} /></Card>
      {left === null ? (
        <Button block size="lg" disabled={!body.trim()} onPress={() => setLeft(UNDO)}>Send</Button>
      ) : left ? (
        <Banner title={`Sending in ${left} s`} action={{ label: 'Undo', onPress: () => setLeft(null) }} />
      ) : (
        <Banner tone="success" title="Sent to Ines" />
      )}
    </Screen>
  );
}
