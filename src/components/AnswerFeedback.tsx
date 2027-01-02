import { useState } from 'react';
import { View } from 'react-native';
import { Path, Svg } from 'react-native-svg';
import { Button } from './Button';
import { Chip } from './Chip';
import { TextArea } from './Fields';
import { IconButton } from './IconButton';
import { Sheet } from './Sheet';
import { Text } from './Text';

export type AnswerFeedbackValue = { vote: 'up' | 'down'; /** Labels of the picked reasons. */ reasons: string[]; note: string };
export type AnswerFeedbackProps = {
  /** Called at once with the vote, and again when someone says more. Null when they take the vote back. */
  onFeedback: (value: AnswerFeedbackValue | null) => void;
  /** Offered after a thumbs down. */
  reasons?: string[];
};

const WHY = ['Not true', 'Missed the question', 'Out of date', 'Too long', 'Harmful'];

/** A thumb pointing up; turned over for down. Drawn here so the package needs no icon set. */
const thumb = (down: boolean) => (color: string, size: number) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" style={down ? { transform: [{ rotate: '180deg' }] } : undefined}>
    <Path d="M4 11h3v9H4zM7 11l4-7.5c1.6 0 2.6 1.3 2.3 2.8L12.6 10H18a2 2 0 0 1 2 2.4l-1.2 6A2 2 0 0 1 16.8 20H7" />
  </Svg>
);

/** Thumbs under an answer. A thumbs down counts straight away, then asks what was wrong. */
export function AnswerFeedback({ onFeedback, reasons = WHY }: AnswerFeedbackProps) {
  const [vote, setVote] = useState<'up' | 'down' | null>(null);
  const [asking, setAsking] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [thanks, setThanks] = useState(false);
  const press = (v: 'up' | 'down') => {
    const next = vote === v ? null : v;
    setVote(next);
    setAsking(next === 'down');
    setThanks(next === 'up');
    setPicked([]);
    setNote('');
    onFeedback(next && { vote: next, reasons: [], note: '' });
  };
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
      <IconButton icon={thumb(false)} variant={vote === 'up' ? 'tinted' : 'plain'} accessibilityLabel={vote === 'up' ? 'Good answer, picked' : 'Good answer'} onPress={() => press('up')} />
      <IconButton icon={thumb(true)} variant={vote === 'down' ? 'tinted' : 'plain'} accessibilityLabel={vote === 'down' ? 'Bad answer, picked' : 'Bad answer'} onPress={() => press('down')} />
      <Text variant="footnote" tone="muted" accessibilityLiveRegion="polite">{thanks ? 'Thank you' : ''}</Text>
      <Sheet open={asking} onClose={() => setAsking(false)} title="What was wrong with it?">
        <View style={{ gap: 16 }}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
            {reasons.map((r) => <Chip key={r} label={r} selected={picked.includes(r)} onPress={() => setPicked((p) => (p.includes(r) ? p.filter((x) => x !== r) : [...p, r]))} />)}
          </View>
          <TextArea label="Tell us more, if you like" value={note} onChangeText={setNote} rows={3} />
          <Button block disabled={!picked.length && !note.trim()} onPress={() => { onFeedback({ vote: 'down', reasons: picked, note: note.trim() }); setAsking(false); setThanks(true); }}>Send</Button>
        </View>
      </Sheet>
    </View>
  );
}
