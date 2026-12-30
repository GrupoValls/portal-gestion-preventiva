// Recibe los avisos del portal aunque la app esté cerrada
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('push', e => {
  let d = {};
  try { d = e.data.json(); } catch (error) {}
  e.waitUntil(Promise.all([
    self.registration.showNotification(d.titulo || 'Prevención Frimancha', {
      body: d.mensaje || 'Tienes un aviso nuevo',
      icon: 'icono-192.png',
      data: { url: d.url || 'avisos.html' }
    }),
    // Marca en el icono de la app y aviso a las pantallas abiertas
    self.navigator.setAppBadge ? self.navigator.setAppBadge().catch(() => {}) : null,
    self.clients.matchAll({ type: 'window' }).then(v => v.forEach(c => c.postMessage('aviso')))
  ]));
});

// Al tocar el aviso se abre su pantalla (sin cerrar un formulario a medio rellenar)
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(ventanas => {
    const destino = e.notification.data.url;
    const abierta = destino.includes('/avisos.html') && ventanas.find(v => v.url.includes('/avisos.html'));
    return abierta ? abierta.focus() : self.clients.openWindow(destino);
  }));
});
