#!/usr/bin/env node
/* Checks app/events.js before it ships. Usage: node scripts/check-events.js
 * Fails (exit 1) on bad JSON, missing fields, unknown cities, bad dates, duplicate ids or past events. */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(root, 'app/events.js'), 'utf8');
const html = fs.readFileSync(path.join(root, 'app/index.html'), 'utf8');
const spots = {}; for (const m of html.matchAll(/\{ id:'([a-z]+)', lat:([-\d.]+), lon:([-\d.]+)/g)) spots[m[1]] = [+m[2], +m[3]];
const cities = [...html.matchAll(/\{ id:'([a-z]+)', lat:/g)].map(m => m[1]);
const errs = [];
/* The website and the app must know the same cities, and each needs a drawing */
const site = fs.readFileSync(path.join(root, 'site/fiesta.js'), 'utf8'), art = fs.readFileSync(path.join(root, 'app/art.js'), 'utf8');
cities.forEach(c => { if (!new RegExp('\\b' + c + ":\\['[^']*','[^']*','\\w*',-?\\d").test(site)) errs.push(c + ': missing in CITY in site/fiesta.js'); if (!art.includes(c + ':function(m,d,w)')) errs.push(c + ': no drawing in app/art.js'); });
if (!fs.readFileSync(path.join(root, 'index.html'), 'utf8').includes('in ' + cities.length + ' cities')) errs.push('index.html and site/lang.js (app.l1) must say ' + cities.length + ' cities');
const i = src.lastIndexOf('window.ISLAS_EVENTS = ');
let data;
try { data = JSON.parse(src.slice(i + 22).trim().replace(/;$/, '')); } catch (e) { console.error('events.js is not valid JSON: ' + e.message); process.exit(1); }
const iso = /^\d{4}-\d{2}-\d{2}$/;
const today = new Date().toISOString().slice(0, 10);
if (!iso.test(data.updated || '')) errs.push('updated must be YYYY-MM-DD');
const seen = new Set(), types = ['market', 'festival', 'trade'];
for (const e of data.events || []) {
  const n = e.id || JSON.stringify(e).slice(0, 60);
  if (!e.id || !/^[a-z0-9-]+$/.test(e.id)) errs.push(n + ': id must be lowercase letters, digits, dashes');
  if (seen.has(e.id)) errs.push(n + ': duplicate id'); seen.add(e.id);
  if (!cities.includes(e.city)) errs.push(n + ': unknown city ' + e.city);
  if (!types.includes(e.type)) errs.push(n + ': type must be ' + types.join('/'));
  for (const k of ['title', 'where', 'about', 'src']) if (!e[k] || typeof e[k] !== 'string') errs.push(n + ': missing ' + k);
  if (e.src && !/^https:\/\//.test(e.src)) errs.push(n + ': src must be an https URL');
  if (!e.weekly) {
    if (!iso.test(e.start || '') || !iso.test(e.end || '')) errs.push(n + ': start and end must be YYYY-MM-DD');
    else if (e.end < e.start) errs.push(n + ': end before start');
  } else if (!Array.isArray(e.weekly) || e.weekly.some(d => d < 0 || d > 6)) errs.push(n + ': weekly must be days 0-6');
  if (e.at) { /* the pin on the street map: [lat, lon], within about 60 km of its city */
    const c = spots[e.city], ok = Array.isArray(e.at) && e.at.length === 2 && e.at.every(Number.isFinite);
    if (!ok || (c && Math.hypot(e.at[0] - c[0], (e.at[1] - c[1]) * Math.cos(c[0] * Math.PI / 180)) > .55)) errs.push(n + ': at must be [lat, lon] near ' + e.city);
  }
  if (e.end && e.end < today) errs.push(n + ': ended ' + e.end + ', remove it');
}
const per = {}; for (const e of data.events || []) per[e.city] = (per[e.city] || 0) + 1;
if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
console.log('OK: ' + data.events.length + ' events, updated ' + data.updated);
console.log(data.events.filter(e => e.at).length + ' have a map pin');
console.log(cities.map(c => c + ' ' + (per[c] || 0)).join(', '));
