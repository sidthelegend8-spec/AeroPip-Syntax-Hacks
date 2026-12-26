// Shows Pip's calls and opens PilotPip when one is tapped. It doesn't touch pages or save anything.

self.addEventListener("push", (event) => {
  const { title, body, image, url } = event.data.json();
  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      image, // Android and Windows show it, Apple doesn't
      icon: "/icons/pip-192.png",
      badge: "/icons/badge-96.png",
      tag: "pip", // a new call takes the place of an old one
      data: { url },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(open(new URL(event.notification.data.url, self.location.origin).href));
});

/** Goes to the page if it is already open. A lesson in another tab is left alone. */
async function open(address) {
  const tabs = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
  const tab = tabs.find((t) => t.url === address);
  return tab ? tab.focus() : self.clients.openWindow(address);
}
