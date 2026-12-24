# Islas Market

Launch site for Islas Market, by Islas Tech: landing page, role-based waitlist and the event app. Live at https://islasmarket.com (hosted on Vercel, like the other Islas sites).

- Static files, no build step: `index.html`, plus `site/fiesta.js` (city scene, movement) and `site/lenis.min.js` (smooth scrolling, MIT). City and food drawings are in `app/art.js`; events come from `app/events.js`.
- To add a city: `app/art.js` (drawing), `CITIES` in `app/index.html`, and `CITY` in `site/fiesta.js`.
- In Vercel use the "Other" preset with no build command and the root as output.
- Waitlist posts to a Google Form. Set `FORM_ACTION` and the `ENTRY` ids in `index.html`.
- Languages: English live. Arabic (RTL), Tagalog, Hindi, Russian and French fall back to English until reviewed translations are added to `STRINGS`.
- Eat local: `/eat-local/` lists food businesses from Islas Tech through `api/eat-local.js` (a Vercel function, cached one hour). It shows samples until `SHOW_SAMPLES` is turned off there. Hidden for now: no menu link, not in the sitemap, `noindex`. See `scripts/EAT_LOCAL_FEED.md`.
