import { createContext, useContext } from 'react'

// undefined while the saved session is still loading, then a session or null.
export const AuthContext = createContext(undefined)

export const useSession = () => useContext(AuthContext)
