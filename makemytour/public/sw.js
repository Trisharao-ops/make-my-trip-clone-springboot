self.addEventListener('push', function (event) {
  let data = { title: 'Notification', body: 'You have a new update!' };

  if (event.data) {
    try {
      data = event.data.json();
    } catch (e) {
      data.body = event.data.text();
    }
  }

  const options = {
    body: data.body,
    icon: '/favicon.ico',
    badge: '/favicon.ico'
  };

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (clientList) {
      const isTabFocused = clientList.some(client => client.focused);

      if (isTabFocused) {
        return;
      }
      return self.registration.showNotification(data.title, options);
    })
  );
});c

self.addEventListener('notificationclick', function (event) {
  event.notification.close();
  event.waitUntil(
    clients.openWindow('http://localhost:3000')
  );
});