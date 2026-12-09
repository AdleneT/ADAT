/* Service worker d'ADAT : le CRM et les démos restent utilisables hors ligne.
   Réseau d'abord pour /app, /demos et /pwa (toujours la dernière version en ligne), copie locale en secours.
   Polices Google : copie locale d'abord. Tout le reste (site, Supabase, API) passe sans être touché. */
const V = 'adat-v1'
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())))
self.addEventListener('fetch', e => {
  const r = e.request
  if (r.method !== 'GET') return
  const u = new URL(r.url)
  const crm = u.origin === location.origin && /^\/(app|demos|pwa)(\/|$)/.test(u.pathname)
  const font = /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)
  if (crm) {
    e.respondWith(fetch(r).then(res => {
      if (res.ok) { const c = res.clone(); caches.open(V).then(x => x.put(r, c)) }
      return res
    }).catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || Response.error())))
  } else if (font) {
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => { const c = res.clone(); caches.open(V).then(x => x.put(r, c)); return res })))
  }
})
