# Eat local: the list we need from Islas Tech

The Eat local page reads one public JSON list from Islas Tech about once an hour. Nothing is copied in by hand. A business that leaves the list leaves the page at the next refresh.

## The format

```json
{
  "updated_at": "2026-12-23T09:00:00Z",
  "businesses": [
    {
      "id": "biz_123",
      "name": "Ube & Butter Bakeshop",
      "type": "Filipino bakery",
      "area": "Scarborough",
      "neighbourhood": "Agincourt",
      "address": "123 Sample Street, Scarborough, ON",
      "timezone": "America/Toronto",
      "hours": {
        "mon": [],
        "tue": [["08:00", "18:00"]],
        "wed": [["08:00", "12:00"], ["13:00", "18:00"]]
      },
      "special_hours": { "2026-12-25": [] },
      "photo": "https://.../photo.jpg",
      "website": "https://..."
    }
  ]
}
```

A full example with six businesses is in `eat-local/sample-list.json`.

## Must have

| Field | Rule |
| --- | --- |
| `name` | Business name, up to 80 characters. |
| `website` | Full web address. "See menu" opens it. |
| `area` | Must include the word "Scarborough" for this page, in any case. A neighbourhood alone, such as "Agincourt", won't be found. |

A business missing any of these is left off the page.

## Good to have

| Field | Rule |
| --- | --- |
| `type` | Short type of food, such as "Filipino bakery". |
| `neighbourhood` | Shown before the area, such as "Agincourt, Scarborough". |
| `hours` | One entry per day, `mon` to `sun`. Each is a list of open and close times on a 24-hour clock. `[]` means closed. Leave a day out if you don't know. |
| `special_hours` | Holidays and one-off changes, by date. They replace the normal hours that day. |
| `timezone` | Defaults to `America/Toronto`. |
| `photo` | `https` link that other websites can show. Landscape, about 1200 × 900, under 300 KB. |

If the photo or hours are missing, the card still looks complete.

## Two rules for Islas Tech

- List only owners who ticked "Also list me on Islas Market" and whose website is live. The page trusts the list.
- The list is public. If an owner works from home, leave `address` out. Our cards show the area, never the address.

## Switching from samples to the real list

The list is at https://www.islastech.tech/market.json (`FEED_URL` in `api/eat-local.js`). Until Mariel says the first real business is on it, `SHOW_SAMPLES` stays `true` and the page shows samples. Then set it to `false`. The samples stop showing. If the list can't be read, the page says so and never falls back to samples.

What Islas Tech sends today (Dec 23, 2026):

- `area` is the city the owner typed. An owner who types "Toronto" won't show on the Scarborough page.
- `special_hours` only has full-day closures, not shorter hours.
- Businesses marked "No storefront" come without an address or hours.
