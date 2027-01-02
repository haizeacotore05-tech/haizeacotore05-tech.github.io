// Guarda Buztin para usarla sin conexión. Con red, siempre carga lo último.
const CACHE = "buztin-v5";
const SHELL = ["./", "index.html", "manifest.webmanifest", "icon-192-nogal.png", "icon-512-nogal.png", "js/absurdo.js", "js/analysis.js", "js/app.js", "js/brushes.js", "js/clay.js", "js/data.js", "js/ficha.js", "js/guia.js", "js/math.js", "js/projects.js", "js/props.js", "js/render.js", "js/sdf.js", "js/shaders.js", "js/store.js", "js/ui.js", "js/use.js", "js/wheel.js"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL))); self.skipWaiting(); });
// Solo borra versiones viejas de Buztin, no lo guardado por las otras apps del dominio
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("buztin-") && k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const own = new URL(e.request.url).origin === location.origin;
  e.respondWith(
    fetch(e.request, own ? { cache: "no-cache" } : undefined).then(r => { if (r.ok || r.type === "opaque") { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === "navigate" ? caches.match("index.html") : Response.error())))
  );
});
