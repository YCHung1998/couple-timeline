# Calendar sharing: share your busy times

Awake doesn't mean free. With this on, the times your calendar says you're busy show up as **stripes** on your partner's timeline,
and together time becomes the time when you're **both awake and neither of you is busy**.

## What your partner sees and doesn't see
| They see | They don't see |
|---|---|
| When you're busy, from–to (rounded out to 15 minutes, e.g. 10:07–10:52 becomes 10:00–11:00) | Event titles, locations, notes, attendees |
| "Busy until 16:00" next to your name (your local time) | Which calendar, or what kind of event |
| "Calendar connected" or "No calendar connected" | How many minutes ago your calendar updated (only you see that, so it can't be read as "how long since they touched their phone") |
| | Events you marked as "Free", all-day events |

Only those two numbers, start and end, ever leave your phone.

## How to turn it on
1. Site → Settings → "Advanced" → "Calendar" → turn on "Share busy times".
2. **Sharing only starts once the home screen widget is set up**: set it up with [Widget setup](guide:widget).
3. **You must tap "Our Time" in Scriptable to run it once by hand**, so your iPhone asks for calendar access → choose "Allow Full Access". (The widget can't show that question while running in the background. If you tapped Don't Allow before, see [Troubleshooting](guide:trouble).)
4. Back in the site's settings, the "Mine" cell under "Calendar" changes from "On, waiting for the iPhone widget's first upload" to "Shared · updated just now".

Google and Outlook calendars count too, as long as they're added to your iPhone (iOS 17: "Settings" → "Calendar" → "Accounts"; iOS 18: "Settings" → "Apps" → "Calendar" → "Calendar Accounts").

**Note: it reads every calendar on your iPhone**, including family-shared and subscribed ones (like public holidays or sports games). Events other people share with you become your stripes too; to leave a calendar out, open the iPhone Calendar app, tap "Calendars" at the bottom and uncheck it.

## Four states
What you see (Settings → "Advanced" → "Calendar" → "Mine"):
| State | Meaning |
|---|---|
| Not shared | Off; no stripes on the timeline |
| On, waiting for the iPhone widget's first upload | On, but the widget hasn't read your calendar yet (usually because you haven't run it once by hand in Scriptable) |
| Shared · updated N min ago | Working normally |
| Not updated in over a day (N d ago), left out of together time for now | The widget hasn't run in a long time (phone off, widget removed) |

What your partner sees about you: only "Calendar connected" or "No calendar connected", never how many minutes ago.
If someone hasn't connected a calendar, their name only says "Awake" or "Sleep time"; turning off sharing doesn't make you look "free".

## Which events count as busy
- Events with a start and end time whose "Show As" is "Busy", "Tentative", "Out of Office" or not set → count.
- "Show As" set to "Free" → doesn't count. **For a private event you don't want them to see, just set it to "Free"** (in the iPhone Calendar app, open the event → "Edit" → "Show As"). Some iCloud and Google events don't have "Show As": put private events in a separate calendar and uncheck it as described above.
- All-day events (birthdays, holidays) → don't count.
- "Together time · " events added with "Add to Calendar" → don't count.

## How often it updates
Each time the widget redraws (iOS decides when, usually every 5–30 minutes), it reads the next 36 hours of your calendar; it uploads only if something changed or it's been more than 30 minutes since the last upload.
A meeting added at the last minute may show up on their side a little later.
- Not updated for more than 3 hours: the stripes fade (both of you see this).
- Not updated for more than 24 hours: it's left out of together time for now, and the state says "Not updated in over a day".

## Turning it off
Turn the switch off in Settings, and any busy times already uploaded are deleted right away.

## Privacy reminder
Your room link is the key: anyone with it can see both of your timelines. Only send the link to your partner, and never post it anywhere public. For the full picture, see [Privacy](guide:privacy).
