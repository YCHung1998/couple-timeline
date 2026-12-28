// 問問看（RAG）的 en 設定：翻譯分支 i18n-en 填這裡（只改這個檔，不會跟其他語言衝突）。
// SYNONYMS：使用者常用的說法 → 說明書（docs/en/）裡的寫法，關鍵字檢索才對得到；[正規表示式, '補上的字']
// STOP：問句的功能詞（每題都有、不代表在問哪件事），不拿來比對
// KW_MIN：最高分低於這個＝說明書沒寫到（範圍外）；用 npm run rag -- --lang en 的門檻掃描挑
// MSG：伺服器自己回的幾句話（沒填的用繁中）：refusal 拒答、empty 沒寫到、offline／offlineHead prototype 離線回答、see: t => '看〈t〉' 的連結字
// 英文只比對整個詞（沒有詞幹還原）：複數、縮寫、口語說法在這裡對回說明書的用字
export const EN = {
  SYNONYMS: [
    // 這是什麼／給誰用／跟 LINE 差在哪
    [/\bwhat('?s| is) (this|it)\b(?! (for|called))|\bwhat does (this|it)( \w+)?( even)? do\b|\bwhat('?s| is) (this|it) for\b|\bpurpose\b|\bpoint of (this|it)\b|\bexplain (this|it)\b|\bintroduc\w*|\boverview\b/i, 'two people problem solves example'],
    [/\bwho\b.*\b(for|use|uses|using|made)\b|\bfor whom?\b|\bonly for\b|\bsuitable\b|\btarget\b/i, 'long distance couples shifts'],
    [/\binstead of\b|\bvs\.?\b|\bversus\b|\bwhy (would|should) (i|we)\b|\bwhy not just\b|\bdifferent from\b/i, 'problem solves not chat app'],
    [/\b(free|cost|costs|price|pricing|pay|paid|money|subscription|charge)\b/i, 'free cost'],
    [/\b(account|sign ?up|signup|register|registration|log ?in|login|password)\b/i, 'account free'],
    [/\bdownload\w*|\binstall (an |the )?app\b/i, 'download app'],
    [/\binvit\w*|\badd (my|him|her|them)\b|\bjoin\w*/i, 'invite link'],
    // 畫面上的符號
    [/\byellow\b|\b(box|border|square|rectangle|outline|highlight\w*)\b/i, 'yellow frame together time'],
    [/\bdiagonal\b|\bhatch\w*|\bstriped?\b|\blines? on\b/i, 'stripes'],
    [/\bhearts?\b|<3|\blove button\b/i, '♥ Miss you'],
    [/\bcalculat\w*|\bcomput\w*|\bdetermin\w*|\bfigured?\b/i, 'worked out'],
    [/\bsizes?\b|\bbigger\b|\bsmaller\b/i, 'small medium large'],
    [/\baccura\w*|\bprecise\b|\bexact\b|\bin sync\b/i, 'time off clocks'],
    [/\bthemes?\b|\bcolou?rs?\b|\bdark mode\b|\blight mode\b|\bappearance\b|\blooks?\b/i, 'appearance style colors'],
    // 聯絡、♥ 會不會吵
    [/\b(message|text|texting|msg|chat|call|reach|contact|dm)\b.*\bline\b|\bline\b.*\b(message|text|msg|chat|call)\b/i, 'contact button'],
    [/\bwake (her|him|them|me|my \w+)? ?up\b|\bbother\w*|\bdisturb (her|him|them)\b|\bannoy\w*|\bring\w*|\bbuzz\w*/i, 'bother'],
    [/\b(kinds?|types?|sorts?) of\b|\bwhat \w+ (are there|can i get|do you have)\b/i, 'kinds'],
    [/\bnotifs?\b|\bnotification\b|\bnotify\b|\balerts?\b|\bpush\b/i, 'notifications'],
    [/\bspam\w*|\bnoisy\b|\btoo many\b|\bloud\b/i, 'noisy'],
    // 作息、出差、時區
    [/\bweekends?\b|\bsaturdays?\b|\bfridays?\b|\bsleep in\b/i, 'weekend schedule'],
    [/\btonight\b|\bstay(ing)? up\b|\bjust (for )?today\b|\bone night\b|\bearly tomorrow\b/i, 'tonight staying up late'],
    [/\bjob\b|\boffice\b|\bwork ?(hours|time|schedule)\b/i, 'work hours'],
    [/\btime ?zones?\b|\btimezones?\b/i, 'time zone'],
    [/\btrips?\b|\btravel\w*|\bflying\b|\bflight\b|\bvacation\b|\babroad\b/i, 'trip'],
    [/\bmov(e|ed|ing)\b|\brelocat\w*/i, 'moving'],
    [/\bdaylight sav\w*|\bdst\b|\bsummer time\b|\bclocks? (go|change|spring|fall)\w*/i, 'daylight saving time'],
    [/\bnew (iphone|phone)\b|\bswitch\w* phones?\b|\bchang\w* phones?\b|\bupgrad\w* (my )?(iphone|phone)\b/i, 'new phone'],
    // 主畫面、小工具
    [/\bhome ?screen\b|\bdesktop\b/i, 'home screen'],
    [/\b(into|as|like) an? app\b|\bpwa\b|\bweb ?app\b/i, 'add to home screen icon'],
    [/\b(install\w*|set ?up|setup|add|get|put)\b.*\bwidget\b|\bwidget\b.*\b(install\w*|set ?up|setup)\b/i, 'widget setup steps need'],
    [/\b(delet\w*|remov\w*|gone|disappear\w*)\b.*\b(icon|app)\b|\b(icon|app)\b.*\b(delet\w*|remov\w*|gone|disappear\w*)\b/i, 'remove start over'],
    [/\bsafari\b/i, 'opened in line open in safari'],
    [/\bsync\w*|\brefresh\w*|\bupdat\w*/i, 'updates update'],
    // 設定複製錯了、出問題：描述「壞了」的說法 → 疑難排解
    [/\bnot (getting|receiving|working|showing|updating)\b|\bdoesn'?t work\b|\bisn'?t working\b|\bbroken\b|\bstuck\b|\bwrong\b|\bnever (shows?|arrives?|comes?)\b/i, 'troubleshooting'],
    [/\berrors?\b|\bcrash\w*|\bred\b|\bwo?n'?t run\b|\bdoesn'?t run\b/i, 'red text syntaxerror'],
    [/\bblank\b|\bempty\b|\bnothing shows\b/i, 'blank'],
    [/\bdnd\b|\bdo not disturb\b|\bfocus\b|\bsilenc\w*|\bsleep mode\b/i, 'do not disturb dnd focus'],
    [/\bmeetings?\b|\bevents?\b|\bappointments?\b/i, 'calendar events'],
    [/\bcalled\b|\btitles?\b|\bdetails\b/i, 'titles'],
    [/\bstor(e|ed|es|ing)\b|\bservers?\b|\bdata\b|\bcollect\w*/i, 'server stores'],
    [/\bgr[ae]y(ed)?\b|\bdisabled\b|\bcan'?t (tap|press|click)\b|\bunclickable\b/i, 'tap'],
    [/\b(samsung|galaxy|pixel|xiaomi|oneplus|oppo|vivo|huawei|motorola)\b/i, 'android'],
  ],
  STOP: ['how', 'what', 'whats', 'why', 'who', 'where', 'when', 'which', 'do', 'does', 'did', 'doesn', 'don', 'dont', 'can', 'could', 'will', 'would', 'should',
    'is', 'isn', 'are', 'am', 'was', 'be', 'it', 'its', 'this', 'that', 'there', 'theres', 'the', 'an', 'to', 'of', 'in', 'on', 'at', 'for', 'from', 'with', 'by', 'into',
    'and', 'or', 'but', 'so', 'if', 'me', 'my', 'mine', 'im', 'you', 'your', 'we', 'us', 'our', 'he', 'she', 'him', 'her', 'his', 'hers', 'hes', 'shes', 'they', 'them', 'their',
    'have', 'has', 'need', 'get', 'got', 'just', 'any', 'some', 'up', 'out', 'here', 'now', 'even', 'too', 'also', 'really', 'actually', 'thing', 'stuff',
    'someone', 'anyone', 'something', 'anything', 'everyone', 'lol', 'pls', 'please', 'hi', 'hey', 'ok', 'okay'],
  KW_MIN: 1.9,
  MSG: {
    refusal: 'I can’t answer that one. Try “Troubleshooting”, or just ask your partner.',
    empty: 'The guides don’t cover that. Try “Troubleshooting”, or just ask your partner.',
    offline: '(The prototype doesn’t actually ask Claude) The guides don’t cover that. I can only help with how to use “Our Time”; try “Troubleshooting”, or just ask your partner.',
    offlineHead: '(The prototype doesn’t actually ask Claude; here’s the most relevant part of the guides)',
    see: t => `See “${t}”`,
  },
};
