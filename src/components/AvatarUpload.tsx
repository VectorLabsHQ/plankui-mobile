import { useState } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';
import { useTheme } from '../theme';
import { haptic } from '../haptics';
import { Avatar } from './Avatar';
import { Button } from './Button';
import { Glyph } from './Glyph';
import { Text } from './Text';

export type AvatarUploadProps = {
  /** Whose picture it is. Gives the initials when there is none. */
  name: string;
  /** Address of the picture, or null for initials. */
  value: string | null;
  onChange: (uri: string | null) => void;
  /** Opens your picker (such as expo-image-picker), uploads the file, and gives back its address. Null when people cancel. */
  onPick: () => Promise<string | null>;
  size?: number;
  hint?: string;
};

/** A profile picture people can change or take off. Your app brings the picker and the upload. */
export function AvatarUpload({ name, value, onChange, onPick, size = 88, hint }: AvatarUploadProps) {
  const t = useTheme();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const pick = async () => {
    haptic('tap');
    setBusy(true);
    setFailed(false);
    try {
      const uri = await onPick();
      if (uri) onChange(uri);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };
  return (
    <View style={{ alignItems: 'center', gap: 12 }}>
      <Pressable onPress={pick} disabled={busy} accessibilityRole="button" accessibilityLabel={value ? 'Change picture' : 'Add a picture'} aria-busy={busy} style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}>
        <View style={{ opacity: busy ? 0.4 : 1 }}><Avatar name={name} uri={value ?? undefined} size={size} /></View>
        {busy ? <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator color={t.c.ink} /></View> : (
          <View style={{ position: 'absolute', right: 0, bottom: 0, width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: t.c.surface, backgroundColor: t.c.accent, alignItems: 'center', justifyContent: 'center' }}>
            <Glyph name="plus" color={t.c.onAccent} size={14} strokeWidth={2.5} />
          </View>
        )}
      </Pressable>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Button size="sm" variant="tinted" disabled={busy} onPress={pick}>{busy ? 'Uploading' : value ? 'Change' : 'Add picture'}</Button>
        {value && !busy ? <Button size="sm" variant="plain" tone="danger" accessibilityLabel="Remove picture" onPress={() => onChange(null)}>Remove</Button> : null}
      </View>
      {failed || hint ? <Text variant="footnote" center tone={failed ? 'danger' : 'muted'} accessibilityLiveRegion={failed ? 'assertive' : 'none'}>{failed ? 'That picture did not upload. Try again, or pick a smaller one.' : hint}</Text> : null}
    </View>
  );
}
