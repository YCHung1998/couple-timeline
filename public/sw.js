// 不快取房間資料，也不把連結寫入通知。
// 文字：[標題, 共同時光提醒, 倒數 7 天清除, 倒數 1 天清除]（#31）
const LABELS = {
  'zh-TW': ['我們的時間','共同時光提醒','我們的時間 7 天後會清除。打開一次就會保留 180 天。','我們的時間明天會清除。打開一次就會保留 180 天。'],
  en: ['Our Time','Together time reminder','Our Time will be cleared in 7 days. Open it once to keep it for 180 more days.','Our Time will be cleared tomorrow. Open it once to keep it for 180 more days.'],
  ja: ['ふたりの時間','一緒の時間のお知らせ','ふたりの時間は7日後に消去されます。一度開くと、さらに180日間保存されます。','ふたりの時間は明日消去されます。一度開くと、さらに180日間保存されます。'],
  ko: ['우리의 시간','함께할 시간 알림','우리의 시간이 7일 후에 삭제돼요. 한 번 열면 180일 더 보관돼요.','우리의 시간이 내일 삭제돼요. 한 번 열면 180일 더 보관돼요.'],
};
self.addEventListener('push', event => {
  const { kind, lang } = event.data.json();
  const [title, reminder, expiry7, expiry1] = LABELS[lang] || LABELS.en;
  const body = { heart: '♥', expiry7, expiry1 }[kind] || reminder;
  event.waitUntil(self.registration.showNotification(title, { body, icon:'/icon-180.png' }));
});
self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil(self.clients.openWindow('/?open=1')   // 回到這支手機上次打開的房間（app.js）);
});
