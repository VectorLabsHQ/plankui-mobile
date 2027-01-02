# PlankUI Mobile

React Native components that draw Apple's patterns on an iPhone and Material 3 on Android, from the same code. Same six themes and five styles as [PlankUI](https://plankui.com). Runs on the web too, through React Native Web.

Live demo: [plankui.com/mobile/live](https://plankui.com/mobile/live). Docs: [plankui.com/docs/mobile](https://plankui.com/docs/mobile).

## Install

In an Expo app:

```bash
npx expo install plankui-mobile react-native-safe-area-context react-native-svg expo-haptics
```

Icons are a separate, optional package: `plankui-mobile` carries only the few glyphs its own components draw. For your own icons add [PlankUI Icons](https://plankui.com/docs/icons), 6,349 of them with the same names as on the web:

```bash
npx expo install @plankui/icons-native
```

```tsx
import HeartIcon from '@plankui/icons-native/icons/heart';

<HeartIcon size={22} color="#18181b" />
```

## Use

```tsx
import { useState } from 'react';
import { PlankProvider, ToastProvider, Screen, NavBar, ListSection, ListItem, Switch } from 'plankui-mobile';

export default function App() {
  const [on, setOn] = useState(true);
  return (
    <PlankProvider theme="ember" look="keycap">
      <ToastProvider>
        <Screen grouped header={<NavBar title="Settings" variant="large" />}>
          <ListSection title="Notifications">
            <ListItem title="Push" right={<Switch value={on} onValueChange={setOn} />} />
          </ListSection>
        </Screen>
      </ToastProvider>
    </PlankProvider>
  );
}
```

`PlankProvider` props:

- `theme`: volt, ember, grove, nebula, terminal, candy
- `look`: soft, flat, glass, keycap, brutal
- `accent`: blue, violet, emerald, vermilion, rose, amber, mono, or any hex colour
- `radius`: corner multiplier, 0 to 2
- `scheme`: force light or dark (default: the device); `platform` forces iOS or Android behaviour (tap targets, ripple)

## Components

Navigation: NavBar (standard, center, large, medium, search, transparent, modal), NavBarButton, TabBar, SearchField, Steps.
Inputs: Button, IconButton, TextField, PasswordField, TextArea, Select, Checkbox, RadioGroup, Switch, Slider, Stepper, SegmentedControl, Chip, ChipRow, Rating, Calendar, Link, HoldButton, SlideConfirm, MoneyField, SignaturePad, RangeHistogram, AutonomyDial, MultiSelect, FilterBuilder, DateTimeField, PhoneField, RepeatPicker, OpeningHours, EmojiPicker, TagInput, Toolbar, useForm, ErrorSummary, MaskedField, TimeField, MonthField, DurationField, TimeZoneField, SurveyScale, AvatarUpload.
Lists and layout: Screen, Card, ListSection, ListItem, DescriptionList, Divider, Collapsible, Carousel, PageControl, Timeline, SortableList, ImageCompare, ChatThread, TreeList, DataTable, OverflowRow, Pager.
Overlays: Sheet, Drawer, Dialog, Popover, Toast, Coachmark.
Feedback: Banner, ProgressBar, ProgressCircle, Meter, Spinner, EmptyState, Timer, OfflineNotice, StateSwitch, ScreenStatus, useOutbox, Placeholder, PlaceholderRows.
Display: Text, Avatar, AvatarGroup, Badge, StatusDot, Glyph, Stat, CountUp, BarList, BarChart, Sparkline, WaffleChart, MessageBubble, ReactionBar, TypingIndicator, ReadMore, Marquee, Markdown, CommentPins, AudioPlayer, CodeBlock, Citation, PieChart, Histogram, BulletChart, PromptSuggestions, AnswerFeedback.

Every component looks the same on iOS, Android and the web, in PlankUI's own design. Only behaviour follows the platform: touch targets are at least 44 pt on iOS and 48 dp on Android, Android presses show its ripple, and the Android back button closes sheets and dialogs. Every control has screen-reader roles and labels.

## Screens

Thirty-one ready-made screens built from these components ship in the package: sign-in, onboarding, settings, profile, chat, checkout, wallet, paywall, empty states, product detail, cart, order tracking, search, notifications, members, security, article, help center, ticket picker, two-factor setup, share access, email draft, edit profile, notification settings, delete account, bulk actions, maintenance, reviews, promo code, wishlist and order history. Each has its code and a prompt for your agent at [plankui.com/docs/mobile](https://plankui.com/docs/mobile).

```tsx
import { SettingsScreen } from 'plankui-mobile/screens';
```

They draw icons from `@plankui/icons-native`, so install it first. To change one, copy its file from `node_modules/plankui-mobile/src/screens` into your app.

## Every state of a screen

A screen that loads data can be full, loading, empty, broken, offline or closed to this person. `useScreenState` keeps that in one place, `StateSwitch` flips through the six while you build, and `useOutbox` holds what people do offline until they are back.

```tsx
import { StateSwitch, useScreenState } from 'plankui-mobile';

const { switchProps, screenProps } = useScreenState();

<StateSwitch {...switchProps} />
<Orders {...screenProps} />
```

Your screen takes `state` and `onStateChange` (`ScreenStateProps`). Fifteen free templates with all six states written out are at [plankui.com/docs/mobile](https://plankui.com/docs/mobile). Leave the switch out of the app you ship.

## For AI agents

The PlankUI MCP server gives your agent every component's props and usage, the screens' code and the setup:

```bash
claude mcp add plankui -- npx -y @plankui/mcp
```

The `plankui-mobile` skill teaches any agent (Claude Code, Codex, Cursor and others) how to build with it:

```bash
npx skills add VectorLabsHQ/plankui
```

Or paste this with the screens you want:

> Build this app's screens with PlankUI Mobile (plankui-mobile). Wrap the app in PlankProvider and ToastProvider. Every page is a Screen with a NavBar: variant "large" for tab roots, "standard" for pushed screens, "modal" inside sheets. Settings and forms use ListSection with ListItem, Switch and TextField. Use Sheet instead of a custom modal, Toast to confirm, Dialog only before something destructive. Never hard-code colours, radii or sizes: read them from useTheme().

## Licence

MIT, by Vector Labs.
