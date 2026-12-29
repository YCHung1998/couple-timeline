// 不快取房間資料，也不把連結寫入通知。
self.addEventListener('push', event => {
  const { kind, lang } = event.data.json();
  const labels = {
    'zh-TW': ['我們的時間','共同時光提醒'], en: ['Our Time','Together time reminder'],
    ja: ['ふたりの時間','一緒の時間のお知らせ'], ko: ['우리의 시간','함께할 시간 알림'],
  };
  const [title, reminder] = labels[lang] || labels.en;
  event.waitUntil(self.registration.showNotification(title, { body: kind === 'heart' ? '♥' : reminder, icon:'/icon-180.png' }));
});
self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil(self.clients.openWindow('/'));
});
