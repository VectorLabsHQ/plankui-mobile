// Ready-made screens built only from plankui-mobile components. Each is a whole page: render it inside
// PlankProvider and ToastProvider. Icons come from @plankui/icons-native, so install it to use these.
// Copy a file into your app to change it: the source is in node_modules/plankui-mobile/src/screens.
import type { ComponentType } from 'react';
import SignIn from './sign-in';
import Onboarding from './onboarding';
import Settings from './settings';
import Profile from './profile';
import Chat from './chat';
import Checkout from './checkout';
import Wallet from './wallet';
import Paywall from './paywall';
import EmptyStates from './empty-states';

export { SignIn as SignInScreen, Onboarding as OnboardingScreen, Settings as SettingsScreen, Profile as ProfileScreen, Chat as ChatScreen, Checkout as CheckoutScreen, Wallet as WalletScreen, Paywall as PaywallScreen, EmptyStates as EmptyStatesScreen };

/** Every screen by its docs slug (plankui.com/docs/mobile/blocks/<slug>). */
export const SCREENS: Record<string, ComponentType> = {
  'sign-in': SignIn,
  'onboarding': Onboarding,
  'settings': Settings,
  'profile': Profile,
  'chat': Chat,
  'checkout': Checkout,
  'wallet': Wallet,
  'paywall': Paywall,
  'empty-states': EmptyStates,
};
