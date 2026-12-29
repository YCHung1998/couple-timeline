# Widget setup: the home screen widget

The widget lets you see it all from your Home Screen without opening the site: what time it is for them, whether they're awake or in their sleep time, whether their calendar is busy, and how long until together time.

> Don't want the widget? No problem: the site works on its own, and you can still add the site to your Home Screen (see the first section below). "Share busy times" and "Notifications" both need the widget.
>
> Too many steps? Ask your partner to set it up on your phone. It only takes 5 minutes.

## Add the site to your Home Screen first (recommended)
Links opened from LINE, Messenger or Instagram open inside that app, and **can't be added to the Home Screen**. Switch to Safari first:
1. Tap "⋯" at the top right (bottom right in LINE) → "Open in Safari" (or "Open in default browser"). If a blue banner at the top says "Open in Safari to add to Home Screen", you haven't switched yet.
2. In Safari, tap the Share button at the bottom center (a square with an arrow pointing up).
3. Scroll down, tap "Add to Home Screen" → "Add" at the top right.
4. From now on, open it from the "Our Time" icon on your Home Screen: full screen, no hunting for the link.

Also save the link in Notes: you'll need it when you change phones. Keep it to yourself and don't pass it on. For an animated demo, see [Home Screen icon](guide:home).

## What you need
- An iPhone (iOS 17 or later). Android isn't supported, see [Android](guide:android).
- The free app "Scriptable" (search for Scriptable in the App Store)

## Steps
1. Open the site → gear icon at the top right, "Settings".
2. "More" → "Home screen widget" → tap "Copy my widget script".
3. Open Scriptable and tap "+" at the top right.
4. Touch and hold the empty area → "Paste". Paste the **whole thing** and don't edit it; if you pasted the wrong thing, see "Copied a setting wrong" in [Troubleshooting](guide:trouble).
![Copy the script on the site → tap + in Scriptable → touch and hold to paste → Done → tap to run](gif:widget-paste)
5. Tap "Untitled Script" at the top and rename it "Our Time".
6. Tap "Done" at the top left.
7. **Tap "Our Time" once to run it.** A preview appears.
8. If you're asked about access to "Calendars" or "Notifications" → choose "Allow Full Access" / "Allow".
9. Go back to the Home Screen and touch and hold an empty spot until the icons start to jiggle.
10. iOS 17: tap "+" at the top left. iOS 18: tap "Edit" at the top left → "Add Widget".
11. Search for "Scriptable" → swipe to Medium (the wide one) → "Add Widget".
12. Touch and hold the new widget → "Edit Widget" → for Script, choose "Our Time".
13. Tap an empty spot next to it. Done.

## Small, medium, large and Lock Screen
- **Medium**: the full timeline (recommended).
- **Large**: the top half is the same as medium; the bottom half lists your next three together times (each person's local time, and how long until), with the latest ♥ or message at the bottom.
- **Small**: a big countdown, two short timelines for the 6 hours before and after now (theirs on top), their time and status (Awake, At work, DND…), and the latest ♥.
- **Lock Screen**: the circular one is a progress ring to your next together time (with a live countdown in the middle); the rectangular one has three lines: the countdown, their time and status, and a mini timeline; the one-line version shows just one thing, in this order: waiting for them to join / together now / their status (asleep, DND, busy…) / the countdown. To add one: touch and hold the Lock Screen → "Customize" → tap the row below the time → find Scriptable.
- To change the layout (Full day / Centered on now / Big countdown) or the style: on the site, Settings → "Advanced" → "Appearance". The widget follows.

## Reading the widget
| What you see | What it means |
|---|---|
| Yellow frame (change the color in Settings → Advanced → "Colors" → "Together time") | Together time: you're both awake and neither of you has anything on your calendar |
| Dashed frame | You're both awake, but both have plans |
| Stripes on the bar | A calendar event, or work hours |
| Orange "At work" | According to the work hours you set, they're at work now |
| Gray "Awake" next to the name | Awake according to their schedule, nothing on their calendar (doesn't guarantee they can reply right away) |
| Gray "Sleep time" | According to their schedule, they're usually asleep now (it's not actually detecting sleep) |
| Orange "Busy until 16:00" | Busy on their calendar until then (in that person's local time) |
| Purple "DND" | They have a Focus (Do Not Disturb) on |
| Sun / moon in the circle | Whether it's day or night for that person |
| Green "Free to talk · ends in 1:54:09" | You're in together time now, and this is how long is left |

On the site, tap the timeline card to open a legend of these symbols too.

## Frosted glass background (see your wallpaper)
By default the widget has a solid background. To make it see-through like iOS glass, showing a soft blur of your wallpaper:
1. On the Home Screen, touch and hold an empty spot to enter edit mode, swipe to the last empty page, and take a screenshot (no widgets on screen).
2. On the website, go to Settings → Home screen widget and tap “Set glass background”: it opens Scriptable directly (after you have opened the site from the widget once, it finds the script even if you renamed it). Or open Scriptable yourself and tap “Our Time” → “Set glass background”. Then tap “Choose screenshot” and pick that screenshot.
3. Choose, in order: your Home Screen icon size (only some iPhones ask), the widget size (small or medium), and where the widget sits (top, middle or bottom).
4. Go back to the Home Screen. Your wallpaper's colors show through the glass; on wallpapers where text would be hard to read, the glass gets a bit darker automatically.

> If you change your wallpaper or move the widget, set it up again. To go back, choose “Turn off glass background” in the same menu.
> Large widgets, and iPhones newer than the iPhone 16 Pro Max, aren't supported yet.

## Common questions
- **Can the time be off?** Both clocks and the countdown use iOS's built-in timer text, which ticks every second in sync with your phone. The "now" line on the timeline, messages, statuses and busy times update only when iOS redraws the widget (usually every 5–30 minutes).
- **Want to see the latest right away?** Tap the widget to open the site, which is always live.
- **Do I need to paste the script again?** No. The layout follows updates to the site, and the widget script checks for a new version once a day and updates itself.
- **No internet**: it shows the last data it got, with "Offline · updated HH:MM" at the bottom right. Wi-Fi that needs a login first (hotels, cafés) is handled the same way and won't break the widget.
- **Want notifications?** The widget can also remind you before together time starts and tell you when they tap ♥. See [Notifications](guide:notify).
- **Bottom right says "New time zone? Open the site to update"**: your phone's current time zone is different from the one in your settings (business trip, travel). Open the site and tap "Update time zone" under the title; the widget won't change it by itself. See [Travel & time zones](guide:travel).
- **Widget problems**: see [Troubleshooting](guide:trouble).
- **The time after the countdown**: e.g. "to go · starts 19:30". If iOS hasn't redrawn the widget for a long time, the countdown counts up after reaching 0; the clock time after it (your local time) keeps things clear.
