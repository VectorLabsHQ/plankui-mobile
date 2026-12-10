import { useState } from 'react';
import { Linking } from 'react-native';
import { useTheme, type TypeVariant } from '../theme';
import { Text } from './Text';

export type LinkProps = {
  children: string;
  /** Opens this URL in the browser or the app that handles it. */
  href?: string;
  /** Or runs this instead, such as to move to another screen. */
  onPress?: () => void;
  variant?: TypeVariant;
};

/** An inline text link in the accent colour. Nest it inside Text to link part of a sentence. */
export function Link({ children, href, onPress, variant }: LinkProps) {
  const t = useTheme();
  const [down, setDown] = useState(false);
  return (
    <Text
      variant={variant}
      accessibilityRole="link"
      accessibilityHint={href ? 'Opens in your browser' : undefined}
      onPress={() => (onPress ? onPress() : href ? Linking.openURL(href).catch(() => {}) : undefined)}
      onPressIn={() => setDown(true)}
      onPressOut={() => setDown(false)}
      suppressHighlighting
      style={{ color: t.washInk(), fontWeight: '500', textDecorationLine: down ? 'underline' : 'none', opacity: down ? 0.7 : 1 }}
    >
      {children}
    </Text>
  );
}
