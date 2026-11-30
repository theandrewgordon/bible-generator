self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil((async () => {
    const target = new URL(event.notification.data?.url || '/labs/chess-coach', self.location.origin);
    if (target.origin !== self.location.origin || !['/labs/chess-coach', '/chess-invite'].includes(target.pathname)) return;
    const windows = await self.clients.matchAll({type: 'window', includeUncontrolled: true});
    const page = windows.find(client => client.url === target.href);
    if (page) await page.focus();
    else await self.clients.openWindow(target.href);
  })());
});
