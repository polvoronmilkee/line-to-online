import { useNavigate } from 'react-router'

// Where each navigation tab goes. Favorites and profile come later.
const TAB_PATHS = { home: '/home', search: '/search', cart: '/cart' }

export function useCustomerNav() {
  const navigate = useNavigate()
  return (id) => {
    if (TAB_PATHS[id]) navigate(TAB_PATHS[id])
  }
}
