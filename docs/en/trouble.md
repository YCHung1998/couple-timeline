# Troubleshooting

## Widget is blank or says "Can't connect"
- **"Can't connect: HTTP 404 (Room not found…)"**: the link in the widget was pasted wrong or is out of date. On the site go to Settings → "Home screen widget" → "Copy my widget script", then replace the whole thing in Scriptable.
- **"Offline · updated HH:MM"**: your phone has no internet, or is on Wi-Fi that needs a login first. Once you're back online, wait for the next update.
- **Want it to update now**: touch and hold the widget → "Edit Widget" → tap an empty spot next to it.

## Copied a setting wrong
### They opened it and see my name
You sent "My link" by mistake (that's your own key). What you should send is the **invite link**: Settings → "Your partner" → "Share invite link". The two links only differ at the end: `me=0` vs `me=1`.
### Scriptable shows red text (SyntaxError, Unexpected…)
The script wasn't pasted completely, or something extra got pasted in. Open "Our Time" in Scriptable → select all, delete → on the site tap "Copy my widget script" again → paste the whole thing.
### Widget says "Select script in widget configurator"
The widget doesn't have a script chosen yet: touch and hold the widget → "Edit Widget" → for Script, choose "Our Time".
### Do Not Disturb is on, but they don't see it (or it stays after turning it off)
The "When Turning On" and "When Turning Off" URLs are swapped: turning on should use the one ending in `/focus/on`, turning off the one ending in `/focus/off`. See [Focus shortcut](guide:focus).
### "Contact" opens my own LINE profile
You pasted your own link into "Their LINE profile link". Go to Settings → "Contact" and clear it, or replace it with the link they sent you.

## Calendar isn't being shared
Settings → "Advanced" → "Calendar" → "Mine" keeps saying "On, waiting for the iPhone widget's first upload":
1. Open Scriptable and tap "Our Time" to run it once.
2. When asked, choose "Allow Full Access".
3. If you tapped "Don't Allow" before: iPhone "Settings" → (iOS 18: "Apps" →) "Scriptable" → "Calendars" → change to "Full Access".

## Notifications don't show up
1. iPhone "Settings" → "Notifications" → "Scriptable" → turn on "Allow Notifications". If Scriptable isn't in the list, first tap "Our Time" in Scriptable to run it once.
2. On the site, the switches in Settings → "Advanced" → "Notifications" need to be on.
3. ♥ notifications wait for the widget to update, so a delay of a few minutes to half an hour is normal. See [Notifications](guide:notify).

## Focus (Do Not Disturb) does nothing
- The URL is old (you changed your link or phone): go to Settings → "Advanced" → "Focus", copy it again and paste it back into the Shortcuts automation.
- In the automation, the "Method" of "Get Contents of URL" must be **POST**.
- See [Focus shortcut](guide:focus).

## Can't tap ♥
Your partner hasn't joined with the invite link yet. It appears once they join. See [Inviting your partner](guide:invite).

## The time is wrong
- First check that the time zone in Settings → "Me" is right; for trips, see [Travel & time zones](guide:travel).
- On the widget, the "now" line, ♥ and statuses update only when iOS redraws it; both clocks and the countdown tick every second, in sync with your phone.
