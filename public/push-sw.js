// Loaded into the app's service worker (see workbox.importScripts in
// vite.config.js). Shows the alerts the server pushes for new notifications,
// even when the app is closed, and opens the right page when one is tapped.

self.addEventListener('push', (event) => {
  let data = {}
  try {
    data = event.data?.json() ?? {}
  } catch {
    data = { title: event.data?.text() }
  }

  event.waitUntil(
    (async () => {
      // The open app already shows its own pop-up, unless the window in front
      // is the other side's (e.g. a vendor window while a customer's order
      // updates, when testing both on one device).
      const link = data.link || '/'
      const isVendorPage = (path) => path.startsWith('/vendor')
      const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
      const showing = windows.some(
        (w) => w.visibilityState === 'visible' && w.focused && isVendorPage(new URL(w.url).pathname) === isVendorPage(link),
      )
      if (showing) return

      await self.registration.showNotification(data.title || 'LTO', {
        body: data.body || undefined,
        icon: '/pwa-192x192.png',
        badge: '/pwa-64x64.png',
        tag: data.tag,
        data: { link: data.link || '/' },
      })
    })(),
  )
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const link = event.notification.data?.link || '/'

  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
      const app = windows.find((w) => new URL(w.url).origin === self.location.origin)
      if (app) {
        await app.focus()
        if ('navigate' in app) await app.navigate(link).catch(() => {})
        return
      }
      await self.clients.openWindow(link)
    })(),
  )
})
