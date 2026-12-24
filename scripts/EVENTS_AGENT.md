# Daily events agent

Runs once a day. Keeps the app's city event list (`app/events.js`) fresh, real and useful for food and artisan creators.

## What to do each run

1. Start from the latest `main`.
2. Remove every event whose `end` date is before today (Dubai time). Weekly markets stay while their season runs.
3. Research upcoming events per city, in this order of effort:
   - **Dubai first and deepest** (launch city). Aim for 12–20 live listings.
   - **Toronto** next (second city). Aim for 5–10.
   - Then every other city in `CITIES` in `app/index.html`. Aim for 2–6 each. Fill empty cities first.
   - Canada, the US, the UAE and the Philippines show several major cities (Mariel, Dec 24, 2026). Every city needs at least one live listing at all times. If a city would have fewer than 2, search it first. If nothing real turns up, leave it as it is and say so in the commit message.
   - Only list cities in `CITIES`. Never add or remove a city yourself.
4. Look for: food markets, night markets, farmers' and makers' markets, pop-ups, food festivals, festive/Christmas/Ramadan/Lunar New Year markets, artisan fairs, food trade shows. Skip brunches, restaurant set menus, concerts and theatre unless food stalls are the main draw.
5. Check each existing listing still matches its source (dates, venue, hours). Fix anything that changed.
6. Run `node scripts/pin-events.js --write`. It finds the map spot (`at`) for new events. For each line marked CHECK, add `at` by hand only if a trustworthy source (the venue, OpenStreetMap) gives the exact spot. If you are not sure, leave `at` out: the event still shows in the list. A wrong pin sends people to the wrong place. If an event's `where` changes, delete its `at` first. If the address finder can't be reached, publish without pins.
7. Run `node scripts/check-events.js`. Fix every error before you publish.
8. Set `updated` to today's date.

## Rules for a listing

- Real, public, and published. Every event needs an `src` URL (https) that names the event and its dates. Prefer the organizer, the venue, the city tourism board, or a city guide (What's On, Time Out, Visit Dubai, Destination Toronto).
- Never invent dates, hours or prices. If a page says "TBC", leave the field out or say so in `about`. If two sources disagree, use the organizer's, or leave it out.
- Islas Market is not a partner of these events. Do not write anything that suggests it is.
- Never remove or change these by hand: `ens` (our Expand North Star stand, `meet:true`), `gulfood`, and any event with `sample:true`, except to drop it after it ends.
- Keep ids stable. New ids are short, lowercase, with dashes (e.g. `dxbwinter`).
- Voice: warm, practical, short sentences. `about` is one line, under 110 characters.

## Fields

```
{ id, city, type: 'market'|'festival'|'trade', title, where, about, src,
  start: 'YYYY-MM-DD', end: 'YYYY-MM-DD',          // one-off or date range
  weekly: [0..6],                                  // optional, 0 = Sunday, for recurring markets
  at: [lat, lon],                                  // optional, the exact spot for the street map
  when, hours, entry,                              // optional, English text
  meet, sample, extra }                            // only for our own listings
```

## Publishing

Commit only `app/events.js` (and `scripts/` if you fix the checker) with a message like
`Events: daily refresh 2026-12-03 (+4 Dubai, -3 ended)`. Pushes to `main` deploy live on Vercel.
