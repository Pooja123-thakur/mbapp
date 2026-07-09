export const PROFILE_MENU_ROUTES = {
  payment: '/profile/payment-invoice',
  wallet: '/profile/wallet',
  travellers: '/profile/travellers',
  security: '/profile/security-privacy',
  help: '/profile/help-support',
  about: '/profile/about',
} as const;

export type ProfileMenuRouteId = keyof typeof PROFILE_MENU_ROUTES;
