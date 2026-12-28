# Focus shortcut: tell your partner "Do Not Disturb" automatically with iPhone Focus

Turn on the "Do Not Disturb" or "Work" Focus during a meeting, class or drive, and your partner's screen **instantly** shows a purple "DND" next to your name; turn it off and it clears by itself.
It's built with the iPhone's built-in "Shortcuts" app. Set it up once, and it's automatic from then on.

> Why you need it: the widget only updates when iOS redraws it (a few minutes to half an hour), while the shortcut sends the change the moment you switch Focus. It's the fastest way.

## Get the two URLs first
Site → Settings → "Advanced" → "Focus" → tap "Copy “On” URL" and paste it in step 10 below; come back for the "Off" URL when you set up the second automation.

## Set up "When Turning On"
1. Open the "Shortcuts" app → "Automation" at the bottom.
2. First time: tap "New Automation" in the middle of the screen (or "Create Personal Automation"); if you've made one before: tap "+" at the top right.
3. Choose "Focus".
4. Choose the Focus you want (e.g. "Do Not Disturb" or "Work").
5. Check "When Turning On".
6. Choose "Run Immediately".
7. Turn off "Notify When Run" (otherwise you get a banner every time you switch) → "Next".
8. Choose "New Blank Automation".
9. Search for the action "Get Contents of URL" and tap it to add it.
10. Replace "URL" with the "On" URL you just copied.
11. Tap the arrow (>) on the right of the action to expand it → change "Method" to **POST**. Leave Headers and Request Body as they are.
12. Tap "Done" at the top right.

## Set up "When Turning Off"
Go back to the site, tap "Copy “Off” URL", then repeat the steps above: in step 5 check "When Turning Off" instead, and in step 10 paste the "Off" URL.

## Check that it works
Turn on Do Not Disturb for a moment and check that the "Status" cell under "Focus" in the site's settings changes to "DND on · just now"; on your partner's timeline, "DND" appears next to your name.

## Notes
- It only sends "on/off", never which Focus it is or where you are.
- Do Not Disturb counts for 12 hours at most, so it expires even if you forget to turn it off.
- Each Focus needs its own automations (if you want "Sleep" to count too, set up another pair).
- The URLs contain your room's key, so don't share them. If you change your link or phone, copy the URLs again and update the automations.
- Nothing happens? See [Troubleshooting](guide:trouble).

> Button names may differ slightly between iOS versions (e.g. "Run Immediately" only exists from iOS 17; on older versions, turn off "Ask Before Running" instead).
