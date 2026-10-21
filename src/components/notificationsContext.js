import { createContext, useContext } from 'react'

export const NotificationsContext = createContext(null)

// { notifications, unread, status, reload, markAllRead, open, remove }. See NotificationsProvider.
export const useNotifications = () => useContext(NotificationsContext)
