// Sends a push alert to each of a user's devices. Called by the database for
// every new notification (the notify_push trigger), never by the app.
//
// Secrets (Supabase → Edge Functions → Secrets):
//   PUSH_SECRET        shared with the database, proves the call came from it
//   VAPID_PUBLIC_KEY   the same key as PUSH_PUBLIC_KEY in notificationService.js
//   VAPID_PRIVATE_KEY  its private half
// Deploy with JWT verification off; the database sends PUSH_SECRET instead.

import webpush from 'npm:web-push@3.6.7'
import { createClient } from 'npm:@supabase/supabase-js@2'

type Subscription = { endpoint: string; p256dh: string; auth: string }

webpush.setVapidDetails(
  Deno.env.get('VAPID_SUBJECT') ?? Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('VAPID_PUBLIC_KEY')!,
  Deno.env.get('VAPID_PRIVATE_KEY')!,
)

Deno.serve(async (req) => {
  if (req.method !== 'POST' || req.headers.get('x-push-secret') !== Deno.env.get('PUSH_SECRET')) {
    return new Response('Forbidden', { status: 403 })
  }

  const { subscriptions, notification } = (await req.json()) as {
    subscriptions: Subscription[]
    notification: { title: string; body: string | null; link: string; tag: string }
  }
  const payload = JSON.stringify(notification)

  // Devices that unsubscribed or uninstalled the app.
  const gone: string[] = []
  await Promise.all(
    subscriptions.map(async ({ endpoint, p256dh, auth }) => {
      try {
        await webpush.sendNotification({ endpoint, keys: { p256dh, auth } }, payload, { TTL: 60 * 60, urgency: 'high' })
      } catch (error) {
        const status = (error as { statusCode?: number }).statusCode
        if (status === 404 || status === 410) gone.push(endpoint)
        else console.error('push failed', status, (error as Error).message)
      }
    }),
  )

  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  if (gone.length > 0 && serviceKey) {
    const admin = createClient(Deno.env.get('SUPABASE_URL')!, serviceKey)
    await admin.from('push_subscriptions').delete().in('endpoint', gone)
  }

  return Response.json({ sent: subscriptions.length - gone.length, gone: gone.length })
})
