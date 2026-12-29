# Lost link: changing phones or losing your link

This site has no account or password: **your link is your key**. So always keep a copy of it.

## Back it up first (do it now)
1. Settings → "More" → "My link".
2. Tap "Copy my link".
3. Paste it into Notes (or send it to yourself).

## Getting a new phone
1. On the new phone, open the link you backed up in Safari.
2. The new phone isn't linked yet, so the home screen shows "This phone isn't linked". Ask your partner to tap "Allow partner's new phone" in Settings → "My link". They'll see a 6-digit code (it works for 10 minutes). Enter it in "My link" on the new phone and tap "Link this phone". Your old phone can no longer manage the link.
3. If you both changed phones and can't approve each other, enter your **recovery code** in "My link" (the 16 characters you got when you first linked). It changes after each use, so save the new one.
4. Add it to the Home Screen again, following "Add the site to your Home Screen first" in [Widget setup](guide:widget).
5. Home screen widget: install Scriptable again on the new phone, go back to "Home screen widget" on the site, copy the script again and paste it.
6. If you use the [Focus shortcut](guide:focus), set up the automations again on the new phone (you can copy the URLs from Settings again).

## Lost your link
- Ask your partner: in their Settings → "Your partner" → "Share invite link again". That's your link.
- If you've both lost your links, the only option is to create a new space.

> Don't post your link anywhere public. Anyone who has it can see and change your data.

## Recovery code
When you first link a phone, Settings → "My link" shows a recovery code (for example 8MPB-BJJE-7U2K-P6H6). Tap "Copy recovery code", save it in Notes, then tap "I've saved it" and this phone won't show it again. If you lose it, tap "New recovery code" and the old one stops working.

## Replacing a link
If your link may have leaked (say you pasted it into a group chat), switch to a new one:
- One of you taps "Change link" in Settings → "My link". Once your partner confirms, the old link stops working. Your schedules and settings come with you.
- **If your partner doesn't confirm within 24 hours**, whoever started can tap "Change link now". Next time your partner opens the old link, they're moved to the new one automatically, so they aren't locked out.
- **If your partner hasn't joined yet**, the button says "Make a new invite link". The old invite link stops working right away; send your partner the new one.
- Afterwards, open it once on your original phone within 30 days, then save the new link. Update your Focus shortcuts to the new URLs.

## Is anyone else using it?
"My link" lists recent devices that opened it without being linked (time and kind of device). If it wasn't you (an old widget you haven't re-pasted, or a new phone you haven't linked), change the link.

## The widget script
The widget script you copy does **not** contain your management credential, only a one-time pairing code that works for 24 hours. The first time the widget runs, it swaps that for a widget-only key stored in the iPhone Keychain. That key only lets the widget follow you to a new link; it can't change the link or delete data. Tap "Revoke widget keys" to take it back. Older scripts copied from v1.2.0-dev.24 or 25 switch to a widget-only key on their next update.
