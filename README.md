# Islas Market

Launch site for Islas Market, by Islas Tech: landing page, role-based waitlist and the event app. Live at https://islasmarket.com (hosted on Vercel, like the other Islas sites).

- Static files, no build step: `index.html`, plus `site/fiesta.js` (city scene, movement) and `site/lenis.min.js` (smooth scrolling, MIT). City and food drawings are in `app/art.js`; events come from `app/events.js`.
- To add a city: `app/art.js` (drawing), `CITIES` in `app/index.html`, and `CITY` in `site/fiesta.js`.
- 3D island: `site/island.js` (camera, touch, stall cards) and `site/island-world.js` (shapes and surfaces) and `site/island-cities.js` (landmarks) show a 3D market on the website's opening screen and the app's Home for every city. `site/three-0.160.1.min.js` (MIT) loads after the page. Data saver and slow or older phones keep the drawing. Stalls are the next six real events. The food is scanned from real food: `site/island/*.json` + `.webp`, about 60 KB each, loaded per city. Its artists must stay credited in `credits/index.html` (CC BY 4.0). To add a city: `HAS` in `site/island.js`, `CITY` and `LAND` in `site/island-cities.js`.
- In Vercel use the "Other" preset with no build command and the root as output.
- Waitlist posts to a Google Form. Set `FORM_ACTION` and the `ENTRY` ids in `index.html`.
- Languages: English live. Arabic (RTL), Tagalog, Hindi, Russian and French fall back to English until reviewed translations are added to `STRINGS`.
- Eat local: `/eat-local/` lists food businesses from Islas Tech through `api/eat-local.js` (a Vercel function, cached one hour). It shows samples until `SHOW_SAMPLES` is turned off there. Hidden for now: no menu link, not in the sitemap, `noindex`. See `scripts/EAT_LOCAL_FEED.md`.
- Accounts: `app/account.js`. islasmarket.com uses the `LIVE` database and an emailed code; previews use `TEST` and an emailed link. While `LIVE` is empty, log-ins are off on the live site. The database rules are in `supabase/migrations/`, applied in order to both. The log-in email is `supabase/emails/login-code.html`.
