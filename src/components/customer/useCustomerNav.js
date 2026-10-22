import { useNavigate } from 'react-router'

// Where each navigation tab goes. Profile comes later.
const TAB_PATHS = { home: '/home', search: '/search', cart: '/cart', favorites: '/favorites', profile: '/profile' }

export function useCustomerNav() {
  const navigate = useNavigate()
  return (id) => {
    if (TAB_PATHS[id]) navigate(TAB_PATHS[id])
  }
}
