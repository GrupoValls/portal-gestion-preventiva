// Recibe los avisos del portal aunque la app esté cerrada
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('push', e => {
  let d = {};
  try { d = e.data.json(); } catch (error) {}
  e.waitUntil(self.registration.showNotification(d.titulo || 'Prevención Frimancha', {
    body: d.mensaje || 'Tienes un aviso nuevo',
    icon: 'icono-192.png',
    data: { url: d.url || './' }
  }));
});

// Al tocar el aviso se abre el portal
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(ventanas => {
    const abierta = ventanas.find(v => v.url.startsWith(self.registration.scope));
    return abierta ? abierta.focus() : self.clients.openWindow(e.notification.data.url);
  }));
});
