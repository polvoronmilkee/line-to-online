import { CartIcon, HomeIcon, SearchIcon, StarIcon, UserIcon } from './Icons.jsx'

// Main customer navigation: the bottom bar on phones, the header on desktop.
export const navItems = [
  { id: 'favorites', label: 'Favorites', Icon: (props) => <StarIcon filled {...props} /> },
  { id: 'search', label: 'Search', Icon: SearchIcon },
  { id: 'home', label: 'Home', Icon: HomeIcon },
  { id: 'cart', label: 'Cart', Icon: CartIcon },
  { id: 'profile', label: 'Profile', Icon: UserIcon },
]
