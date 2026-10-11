import { CartIcon, ChartIcon, ClipboardIcon, HomeIcon, UserIcon } from './Icons.jsx'

// Main vendor navigation: the bottom bar on phones, the header on desktop.
// `match` lists the other pages that keep the tab highlighted.
export const navItems = [
  { id: 'overview', label: 'Overview', to: '/vendor', Icon: HomeIcon, match: ['hours', 'stall'] },
  { id: 'menu', label: 'Menu', to: '/vendor/menu', Icon: ClipboardIcon, match: ['inventory', 'low-stock'] },
  { id: 'orders', label: 'Orders', to: '/vendor/orders', Icon: CartIcon, match: [] },
  { id: 'customers', label: 'Customers', to: '/vendor/customers', Icon: UserIcon, match: [] },
  { id: 'analytics', label: 'Analytics', to: '/vendor/analytics', Icon: ChartIcon, match: [] },
]

// The nav item for a path like "/vendor/menu/fb-201".
export function activeNavId(pathname) {
  const section = pathname.split('/')[2] ?? ''
  if (!section) return 'overview'
  return navItems.find((item) => item.id === section || item.match.includes(section))?.id
}
