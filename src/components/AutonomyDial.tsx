import { View } from 'react-native';
import { useTheme } from '../theme';
import { Badge } from './Badge';
import { Slider } from './Slider';
import { Text } from './Text';

export type AutonomyLevel = {
  name: string;
  /** One sentence on what the agent does at this level. */
  description: string;
};
export type AutonomyAction = {
  label: string;
  /** The first level (counting from 0) at which the agent does this without asking. Leave out if it must always ask. */
  from?: number;
};
export type AutonomyDialProps = {
  levels?: AutonomyLevel[];
  actions: AutonomyAction[];
  value: number;
  onChange: (level: number) => void;
};

const LEVELS: AutonomyLevel[] = [
  { name: 'Suggest', description: 'It drafts, you do the rest.' },
  { name: 'Ask first', description: 'It works, and asks before anything others will see.' },
  { name: 'Act, then tell', description: 'It acts on its own and lists what it did.' },
  { name: 'On its own', description: 'It acts and only speaks up when something goes wrong.' },
];

/** How much an AI agent may do alone, with what each setting means for real actions. */
export function AutonomyDial({ levels = LEVELS, actions, value, onChange }: AutonomyDialProps) {
  const t = useTheme();
  const level = levels[value]!;
  return (
    <View style={{ gap: 12 }}>
      <View style={{ gap: 4 }} accessibilityLiveRegion="polite">
        <Text variant="title2">{level.name}</Text>
        <Text variant="subhead" tone="muted">{level.description}</Text>
      </View>
      <Slider value={value} onChange={onChange} max={levels.length - 1} accessibilityLabel={`Independence, ${level.name}`} />
      <View>
        {actions.map((a, i) => {
          const alone = a.from !== undefined && value >= a.from;
          return (
            <View key={a.label} accessible accessibilityLabel={`${a.label}: ${alone ? 'does it' : 'asks you'}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 44, borderTopWidth: i ? 0.5 : 0, borderColor: t.c.rule }}>
              <Text variant="subhead" style={{ flex: 1 }}>{a.label}</Text>
              <View><Badge tone={alone ? 'success' : 'neutral'}>{alone ? 'Does it' : 'Asks you'}</Badge></View>
            </View>
          );
        })}
      </View>
    </View>
  );
}
