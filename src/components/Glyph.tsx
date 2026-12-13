// Small icons inside the components, from PlankUI Icons (../icons.tsx holds just these). Apps take their own
// icons from @plankui/icons-native.
import { Icon, type IconName } from '../icons';

// Older glyph names, kept so existing code still works.
const ALIAS = { close: 'x', alert: 'alert-circle', 'circle-check': 'check-circle' } as const satisfies Record<string, IconName>;

export type GlyphName = IconName | keyof typeof ALIAS;

/** The glyphs the components use, for galleries and docs. */
export const GLYPHS: GlyphName[] = [
  'chevron-right', 'chevron-left', 'chevron-up', 'chevron-down', 'arrow-left', 'arrow-right',
  'check', 'close', 'plus', 'minus', 'search', 'more', 'more-vertical', 'menu', 'filter', 'grid',
  'info', 'alert', 'circle-check', 'clock', 'user',
];

type Props = { name: GlyphName; color: string; size?: number; strokeWidth?: number };

export function Glyph({ name, color, size = 14, strokeWidth }: Props) {
  // Small sizes get a heavier stroke so the glyph keeps about 1.5 px of line, as native controls do.
  const px = Math.max(1.5, size * 0.11);
  const icon = (ALIAS as Record<string, IconName>)[name] ?? (name as IconName);
  return <Icon name={icon} size={size} color={color} strokeWidth={strokeWidth ?? (px * 24) / size} />;
}
