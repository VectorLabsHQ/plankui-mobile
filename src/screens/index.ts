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
import ProductDetail from './product-detail';
import Cart from './cart';
import OrderTracking from './order-tracking';
import Search from './search';
import Notifications from './notifications';
import Members from './members';
import Security from './security';
import Article from './article';
import HelpCenter from './help-center';
import TicketPicker from './ticket-picker';
import TwoFactorSetup from './two-factor-setup';
import ShareAccess from './share-access';
import EmailDraft from './email-draft';
import EditProfile from './edit-profile';
import NotificationSettings from './notification-settings';
import DeleteAccount from './delete-account';
import BulkActions from './bulk-actions';
import Maintenance from './maintenance';
import Reviews from './reviews';
import PromoCode from './promo-code';
import Wishlist from './wishlist';
import OrderHistory from './order-history';

export { SignIn as SignInScreen, Onboarding as OnboardingScreen, Settings as SettingsScreen, Profile as ProfileScreen, Chat as ChatScreen, Checkout as CheckoutScreen, Wallet as WalletScreen, Paywall as PaywallScreen, EmptyStates as EmptyStatesScreen, ProductDetail as ProductDetailScreen, Cart as CartScreen, OrderTracking as OrderTrackingScreen, Search as SearchScreen, Notifications as NotificationsScreen, Members as MembersScreen, Security as SecurityScreen, Article as ArticleScreen, HelpCenter as HelpCenterScreen, TicketPicker as TicketPickerScreen, TwoFactorSetup as TwoFactorSetupScreen, ShareAccess as ShareAccessScreen, EmailDraft as EmailDraftScreen, EditProfile as EditProfileScreen, NotificationSettings as NotificationSettingsScreen, DeleteAccount as DeleteAccountScreen, BulkActions as BulkActionsScreen, Maintenance as MaintenanceScreen, Reviews as ReviewsScreen, PromoCode as PromoCodeScreen, Wishlist as WishlistScreen, OrderHistory as OrderHistoryScreen };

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
  'product-detail': ProductDetail,
  'cart': Cart,
  'order-tracking': OrderTracking,
  'search': Search,
  'notifications': Notifications,
  'members': Members,
  'security': Security,
  'article': Article,
  'help-center': HelpCenter,
  'ticket-picker': TicketPicker,
  'two-factor-setup': TwoFactorSetup,
  'share-access': ShareAccess,
  'email-draft': EmailDraft,
  'edit-profile': EditProfile,
  'notification-settings': NotificationSettings,
  'delete-account': DeleteAccount,
  'bulk-actions': BulkActions,
  'maintenance': Maintenance,
  'reviews': Reviews,
  'promo-code': PromoCode,
  'wishlist': Wishlist,
  'order-history': OrderHistory,
};
