// 總覽頁的 service worker：只負責顯示推播、點了打開總覽頁。
// 這個檔不加密，所以不放任何數據；也不攔截、不快取任何請求（沒有 fetch handler）。
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

self.addEventListener("push", e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = {}; }
  e.waitUntil(self.registration.showNotification(d.title || "流量總覽", {
    body: d.body || "有事情等您決定",
    icon: "icon-180.png",
    tag: "decide",
    data: { url: "./#decide" },
  }));
});

self.addEventListener("notificationclick", e => {
  e.notification.close();
  const target = new URL("./#decide", self.registration.scope).href;
  e.waitUntil((async () => {
    const list = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const c of list) {
      if (c.url.startsWith(self.registration.scope)) { await c.focus(); return c.navigate ? c.navigate(target) : null; }
    }
    return self.clients.openWindow(target);
  })());
});
