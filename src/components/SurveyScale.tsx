import { View } from 'react-native';
import { ChoiceGrid } from './ChoiceGrid';
import { Text } from './Text';

export type SurveyScaleProps = {
  question: string;
  value: number | null;
  onChange: (value: number) => void;
  /** First and last number. Default 0 to 10. */
  from?: number;
  to?: number;
  /** What the lowest and highest number mean. */
  low?: string;
  high?: string;
};

/** A question answered with a number, such as 0 to 10 for how likely people are to recommend you. */
export function SurveyScale({ question, value, onChange, from = 0, to = 10, low = 'Not likely', high = 'Very likely' }: SurveyScaleProps) {
  const count = to - from + 1;
  return (
    <View style={{ gap: 12 }}>
      <Text variant="headline">{question}</Text>
      <ChoiceGrid
        label={question}
        columns={count > 7 ? Math.ceil(count / 2) : count}
        value={value}
        onChange={onChange}
        cells={Array.from({ length: count }, (_, i) => from + i).map((n) => ({ value: n, label: String(n), spoken: n === from ? `${n}, ${low}` : n === to ? `${n}, ${high}` : String(n) }))}
      />
      <View importantForAccessibility="no-hide-descendants" aria-hidden style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
        <Text variant="footnote" tone="muted">{`${from}: ${low}`}</Text>
        <Text variant="footnote" tone="muted">{`${to}: ${high}`}</Text>
      </View>
    </View>
  );
}
