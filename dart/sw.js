/* Oche offline: newest version from the network, last saved version without it. Only files of this folder. */
const CACHE = "oche-v1", FILES = ["./", "manifest.webmanifest", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith("oche-") && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url); if (e.request.method !== "GET" || !u.href.startsWith(self.registration.scope)) return;
  const key = e.request.mode === "navigate" ? "./" : e.request;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), old = await c.match(key), net = fetch(e.request.mode === "navigate" ? "./" : e.request, {cache: "no-cache"}).then(r => { if (r.ok) c.put(key, r.clone()); return r; });
    if (!old) return net; /* slow or no network: the saved version after 2.5 s */
    return Promise.race([net.then(r => r.ok ? r : old).catch(() => old), new Promise(res => setTimeout(() => res(old), 2500))]);
  })());
});
