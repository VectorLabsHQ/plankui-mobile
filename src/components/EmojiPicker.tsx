import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useTheme } from '../theme';
import { haptic } from '../haptics';
import { SearchField } from './SearchField';
import { Text } from './Text';

export type EmojiGroup = {
  name: string;
  /** Emoji and the words people find it by. The first word is its name. */
  items: [emoji: string, words: string][];
};

/** A starting set. Pass your own `groups` for more, or for other languages. */
export const emojiGroups: EmojiGroup[] = [
  { name: 'Smileys', items: [
    ['😀', 'grin happy smile'], ['😄', 'laugh happy smile'], ['😁', 'beam happy teeth'], ['😅', 'relief sweat phew'], ['😂', 'joy tears laugh funny'], ['🙂', 'smile slight'], ['😉', 'wink'], ['😊', 'blush warm smile'], // taste-skill-ignore
    ['😍', 'love heart eyes'], ['😘', 'kiss'], ['😋', 'yum tasty food'], ['😎', 'cool sunglasses'], ['🤩', 'star struck wow'], ['🥳', 'party celebrate birthday'], ['🤔', 'thinking hmm'], ['🤨', 'doubt eyebrow'], // taste-skill-ignore
    ['😐', 'neutral meh'], ['🙄', 'eyeroll'], ['😬', 'grimace awkward'], ['😌', 'calm relieved'], ['😴', 'sleep tired'], ['🤒', 'ill sick thermometer'], ['🤯', 'mind blown'], ['😕', 'confused'], // taste-skill-ignore
    ['😟', 'worried'], ['😮', 'surprised wow'], ['😢', 'cry sad tear'], ['😭', 'sob cry'], ['😤', 'frustrated huff'], ['😡', 'angry mad'], ['🥺', 'pleading please'], ['🫠', 'melting'], // taste-skill-ignore
  ] },
  { name: 'People', items: [
    ['👍', 'thumbs-up yes good like ok'], ['👎', 'thumbs-down no bad dislike'], ['👏', 'clap applause well done'], ['🙌', 'raised hands hooray'], ['🙏', 'thanks please pray'], ['👋', 'wave hello bye'], ['🤝', 'handshake deal agree'], ['💪', 'strong muscle'], // taste-skill-ignore
    ['👌', 'okay perfect'], ['✌️', 'peace victory'], ['🤞', 'fingers crossed luck'], ['👀', 'eyes look watching'], ['🫶', 'heart hands love'], ['🤷', 'shrug unsure'], ['🤦', 'facepalm'], ['🙋', 'hand raised question me'], // taste-skill-ignore
    ['👩‍💻', 'developer computer work'], ['🧑‍🎨', 'artist designer'], ['🧑‍🍳', 'cook chef'], ['🏃', 'run hurry'], ['🧘', 'meditate calm yoga'], ['👶', 'baby'], ['👨‍👩‍👧', 'family'], ['🫡', 'salute yes'], // taste-skill-ignore
  ] },
  { name: 'Nature', items: [
    ['🐶', 'dog puppy pet'], ['🐱', 'cat pet'], ['🐻', 'bear'], ['🦊', 'fox'], ['🐼', 'panda'], ['🐸', 'frog'], ['🐢', 'turtle slow'], ['🐝', 'bee busy'], // taste-skill-ignore
    ['🦋', 'butterfly'], ['🐙', 'octopus'], ['🌱', 'seedling grow plant'], ['🌳', 'tree'], ['🌵', 'cactus'], ['🌸', 'blossom flower spring'], ['🌻', 'sunflower'], ['🍂', 'leaves autumn fall'], // taste-skill-ignore
    ['☀️', 'sun sunny weather'], ['🌧️', 'rain weather'], ['❄️', 'snow cold winter'], ['⚡', 'lightning fast energy'], ['🔥', 'fire hot great'], ['🌈', 'rainbow'], ['🌙', 'moon night'], ['🌍', 'earth world globe'], // taste-skill-ignore
  ] },
  { name: 'Food', items: [
    ['☕', 'coffee drink break'], ['🍵', 'tea drink'], ['🍺', 'beer drink'], ['🍷', 'wine drink'], ['🥂', 'cheers toast drink'], ['🍕', 'pizza'], ['🍔', 'burger'], ['🌮', 'taco'], // taste-skill-ignore
    ['🍜', 'noodles soup ramen'], ['🍣', 'sushi'], ['🥗', 'salad'], ['🥐', 'croissant breakfast'], ['🍞', 'bread'], ['🧀', 'cheese'], ['🍎', 'apple fruit'], ['🍌', 'banana fruit'], // taste-skill-ignore
    ['🍓', 'strawberry fruit'], ['🥑', 'avocado'], ['🍰', 'cake'], ['🎂', 'birthday cake'], ['🍪', 'cookie biscuit'], ['🍫', 'chocolate'], ['🍿', 'popcorn film'], ['🍦', 'ice cream'], // taste-skill-ignore
  ] },
  { name: 'Activities', items: [
    ['🎉', 'party celebrate launch hooray'], ['🎁', 'gift present'], ['🎈', 'balloon'], ['🏆', 'trophy win'], ['🥇', 'gold medal first'], ['⚽', 'football soccer'], ['🏀', 'basketball'], ['🎾', 'tennis'], // taste-skill-ignore
    ['🚴', 'cycling bike'], ['🏊', 'swim'], ['🎮', 'game controller'], ['🎲', 'dice game'], ['🎨', 'art paint design'], ['🎵', 'music note'], ['🎸', 'guitar'], ['🎬', 'film movie'], // taste-skill-ignore
    ['✈️', 'plane travel flight'], ['🚗', 'car drive'], ['🚆', 'train'], ['🚢', 'ship boat deliver'], ['🏠', 'home house'], ['🏖️', 'beach holiday'], ['🏔️', 'mountain'], ['🗺️', 'map'], // taste-skill-ignore
  ] },
  { name: 'Symbols', items: [
    ['❤️', 'heart love red'], ['🧡', 'orange heart'], ['💛', 'yellow heart'], ['💚', 'green heart'], ['💙', 'blue heart'], ['💔', 'broken heart'], ['💯', 'hundred perfect'], ['✨', 'sparkles new shine'], // taste-skill-ignore
    ['⭐', 'star favourite'], ['✅', 'check done yes'], ['❌', 'cross no wrong'], ['⚠️', 'warning careful'], ['❓', 'question'], ['❗', 'important exclamation'], ['🚀', 'rocket launch ship'], ['💡', 'idea bulb'], // taste-skill-ignore
    ['🐛', 'bug'], ['🔧', 'wrench fix'], ['🔒', 'lock secure'], ['🔑', 'key'], ['📌', 'pin'], ['📎', 'paperclip attach'], ['📅', 'calendar date'], ['⏰', 'alarm clock time'], // taste-skill-ignore
    ['📈', 'chart up growth'], ['📉', 'chart down'], ['💰', 'money'], ['💬', 'speech chat comment'], ['📣', 'megaphone announce'], ['🔔', 'bell notification'], ['🔗', 'link'], ['♻️', 'recycle'], // taste-skill-ignore
  ] },
];

export type EmojiPickerProps = {
  onPick: (emoji: string) => void;
  groups?: EmojiGroup[];
  /** Last used emoji, newest first. Keep them in your app's storage. */
  recent?: string[];
  /** Height of the list. Default 280. */
  height?: number;
};

const nameOf = (words: string) => words.split(' ')[0]!.replace('-', ' ');

/** Emoji by group, with search and the last ones people used. Put it in a Sheet over a message box. */
export function EmojiPicker({ onPick, groups = emojiGroups, recent = [], height = 280 }: EmojiPickerProps) {
  const t = useTheme();
  const [q, setQ] = useState('');
  const [width, setWidth] = useState(0);
  const columns = Math.max(1, Math.floor(width / t.hit));
  const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const all = groups.flatMap((g) => g.items);
  const hits = all.filter(([, w]) => words.every((x) => w.includes(x)));
  const shown: EmojiGroup[] = words.length ? [{ name: 'Results', items: hits }] : [...(recent.length ? [{ name: 'Recent', items: recent.flatMap((e) => all.filter(([x]) => x === e)) }] : []), ...groups];
  return (
    <View style={{ gap: 12 }}>
      <SearchField value={q} onChangeText={setQ} placeholder="Search emoji" />
      <ScrollView style={{ height }} contentContainerStyle={{ gap: 16, paddingBottom: 16 }} keyboardShouldPersistTaps="handled" onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        {words.length && !hits.length ? <Text tone="muted" center style={{ paddingVertical: 32 }}>{`No emoji for “${q.trim()}”.`}</Text> : null}
        {width ? shown.filter((g) => g.items.length).map((g) => (
          <View key={g.name} style={{ gap: 4 }}>
            <Text variant="footnote" tone="muted" weight="500" accessibilityRole="header">{g.name}</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
              {g.items.map(([emoji, w]) => (
                <Pressable
                  key={emoji}
                  accessibilityRole="button"
                  accessibilityLabel={nameOf(w)}
                  onPress={() => { haptic('select'); onPick(emoji); }}
                  style={({ pressed }) => ({ width: `${100 / columns}%`, height: t.hit, alignItems: 'center', justifyContent: 'center', borderRadius: t.look.r(8), backgroundColor: pressed ? t.c.fill : 'transparent' })}
                >
                  {/* Fixed size: the cell cannot grow with the reader's text size. */}
                  <Text allowFontScaling={false} style={{ fontSize: 28, lineHeight: 34 }}>{emoji}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        )) : null}
      </ScrollView>
    </View>
  );
}
