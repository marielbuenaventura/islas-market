/*
 * GET /api/eat-local?area=scarborough
 * Reads the public Islas Tech list and serves the fields the "Eat local" page needs.
 * Vercel keeps each answer for one hour, so Islas Tech is asked about once an hour.
 *
 * To go from sample businesses to the real list, set SHOW_SAMPLES to false. Do that only when
 * Mariel says the first real business is on the list. After that, samples are never shown.
 * The list format is in scripts/EAT_LOCAL_FEED.md.
 */
const FEED_URL = 'https://www.islastech.tech/market.json';
const SHOW_SAMPLES = true;

const SAMPLE = require('../eat-local/sample-list.json');
const AREAS = { scarborough: 'Scarborough' };
const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

function text(v, max) {
  return typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '';
}
function link(v, protocols) {
  try {
    const u = new URL(v);
    return protocols.includes(u.protocol) ? u.href : '';
  } catch (e) { return ''; }
}
/* A day is a list of [open, close] pairs. [] means closed. Anything else means we don't know. */
function day(v) {
  if (!Array.isArray(v)) return null;
  return v.every(p => Array.isArray(p) && p.length === 2 && p.every(t => TIME.test(t))) ? v : null;
}
function hoursOf(v) {
  const out = {};
  DAYS.forEach(d => { const h = day(v && v[d]); if (h) out[d] = h; });
  return Object.keys(out).length ? out : null;
}
function specialOf(v) {
  const out = {};
  Object.keys(v && typeof v === 'object' ? v : {}).forEach(date => {
    /* An unreadable special day stays as null, so the page doesn't fall back to the normal hours. */
    if (/^\d{4}-\d{2}-\d{2}$/.test(date)) out[date] = day(v[date]);
  });
  return out;
}
function timezoneOf(v) {
  try { new Intl.DateTimeFormat('en-CA', { timeZone: v }); return v || 'America/Toronto'; }
  catch (e) { return 'America/Toronto'; }
}

/* Only the fields the cards use leave here. The street address is left out on purpose. */
function normalize(feed, areaName, sample) {
  const list = Array.isArray(feed) ? feed : feed && feed.businesses;
  if (!Array.isArray(list)) throw new Error('The list has no "businesses" array');
  return list.filter(b => b && typeof b === 'object').map(b => ({
    name: text(b.name, 80),
    type: text(b.type, 60),
    area: text(b.area, 60).toLowerCase().includes(areaName.toLowerCase()) ? areaName : '',
    neighbourhood: text(b.neighbourhood, 60),
    photo: sample ? text(b.photo, 200) : link(b.photo, ['https:']),
    website: link(b.website, ['https:', 'http:']),
    timezone: timezoneOf(b.timezone),
    hours: hoursOf(b.hours),
    special_hours: specialOf(b.special_hours),
    sample: sample
  })).filter(b => b.name && b.website && b.area)
    .sort((a, b) => a.name.localeCompare(b.name));
}

async function load(url) {
  const res = await fetch(url, { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error('The list answered ' + res.status);
  return res.json();
}

async function handler(req, res) {
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
  const areaName = Object.hasOwn(AREAS, req.query.area) ? AREAS[req.query.area] : null;
  if (!areaName) return res.status(404).json({ error: 'unknown_area' });
  try {
    const feed = SHOW_SAMPLES ? SAMPLE : await load(FEED_URL);
    const businesses = normalize(feed, areaName, SHOW_SAMPLES);
    res.setHeader('Vercel-CDN-Cache-Control', 'max-age=3600');
    return res.status(200).json({ area: areaName, sample: SHOW_SAMPLES, businesses });
  } catch (e) {
    console.error('eat-local:', e.message);
    res.setHeader('Vercel-CDN-Cache-Control', 'no-store');
    return res.status(502).json({ error: 'list_unavailable' });
  }
}

module.exports = handler;
module.exports.normalize = normalize;
