#!/usr/bin/env node
/* Finds the spot on the map for each event in app/events.js that has no `at` yet. Usage: node scripts/pin-events.js [--write]
 * Asks OpenStreetMap's address finder (Nominatim, one question a second, as its rules ask) for the street address and for the venue name.
 * Adds at: [lat, lon] only when an answer is exact and near the city. Everything else is listed so a person or the daily agent can check it.
 * An event held in many places gets no pin. */
const fs = require('fs'), path = require('path'), run = require('child_process').execFileSync;
const root = path.join(__dirname, '..'), file = path.join(root, 'app/events.js'), WRITE = process.argv.includes('--write');
const src = fs.readFileSync(file, 'utf8'), i = src.lastIndexOf('window.ISLAS_EVENTS = ') + 22, data = JSON.parse(src.slice(i).trim().replace(/;$/, ''));
const cities = {}; for (const m of fs.readFileSync(path.join(root, 'app/index.html'), 'utf8').matchAll(/\{ id:'([a-z]+)', lat:([-\d.]+), lon:([-\d.]+), name:'([^']*)'/g)) cities[m[1]] = { lat:+m[2], lon:+m[3], name:m[4] };
const km = (a, b) => { const x = (a[1] - b[1]) * Math.cos((a[0] + b[0]) * Math.PI / 360), y = a[0] - b[0]; return Math.hypot(x, y) * 111.2; };
const MANY = /\b(across|venues|sites|restaurants|various|citywide|city-wide)\b/i;
const VAGUE = /^(city|town|village|suburb|neighbourhood|quarter|administrative|postcode|county|state|region|district|borough|city_block|municipality|province|island|residential_area)$/;
/* The answer must really be the place we asked for: the same house number, or most of the venue's words */
const words = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().match(/[a-z0-9]{3,}/g) || [];
const sameStreet = (q, x) => new RegExp('(^|\\D)' + parseInt(q, 10) + '(\\D|$)').test(x.name) && words(q.replace(/^\S+/, '')).some(w => w.length > 3 && words(x.name).includes(w));
/* ...and the district we wrote must be in the answer too, so "The Courtyard, Al Quoz" is not a Courtyard elsewhere in town */
const sameArea = (rest, x) => { const a = words(rest); return !a.length || a.some(w => words(x.name).includes(w)); };
const sameVenue = (q, x) => { const a = words(q), b = words(x.name.split(',')[0]); return a.length > 0 && a.filter(w => b.includes(w)).length >= a.length * .66; };
let last = 0, failed = 0;
async function ask(q, c) {
  await new Promise(r => setTimeout(r, Math.max(0, last + 1100 - Date.now()))); last = Date.now();
  const u = 'https://nominatim.openstreetmap.org/search?' + new URLSearchParams({ q, format:'jsonv2', limit:'1', bounded:'1', 'accept-language':'en', viewbox:[c.lon - .45, c.lat + .35, c.lon + .45, c.lat - .35].join(',') });
  for (let t = 0; t < 2; t++) try { const a = JSON.parse(run('curl', ['-sfL', '-m', '15', '-A', 'event-map-builder/1.0', u], { encoding:'utf8' }))[0]; return a && { at:[+(+a.lat).toFixed(5), +(+a.lon).toFixed(5)], type:a.type, kind:a.category, name:a.display_name, vague:VAGUE.test(a.type) || VAGUE.test(a.addresstype) || a.category === 'highway' }; } catch (e) { if (t) { console.error('No answer for ' + q); failed++; } }
}
(async () => {
  let n = 0; const check = [];
  for (const e of data.events) {
    if (e.at || MANY.test(e.where)) continue;
    const c = cities[e.city], parts = e.where.replace(/\([^)]*\)/g, '').split(',').map(s => s.trim()).filter(Boolean), street = parts.find(s => /^\d+[\w-]*\s+\D/.test(s)), venue = parts.find(s => s !== street);
    const a = street && await ask(street + ', ' + c.name, c), b = venue && await ask(venue + ', ' + c.name, c);
    const good = [a && sameStreet(street, a) && a, b && sameVenue(venue, b) && sameArea(parts.filter(s => s !== venue && s !== street && s !== c.name).join(' '), b) && b].filter(x => x && !x.vague), pick = good.length === 2 && km(good[0].at, good[1].at) > .8 ? null : good[0];
    if (pick) { e.at = pick.at; n++; console.log('PIN   ' + e.id + ' | ' + e.city + ' | ' + e.where + ' => ' + pick.name.slice(0, 130)); }
    else check.push('CHECK ' + e.id + ' | ' + e.city + ' | ' + e.where + ' => ' + ([a, b].filter(Boolean).map(x => x.at + ' ' + x.type + ' ' + x.name.slice(0, 110)).join('  ||  ') || 'nothing found'));
  }
  if (WRITE) fs.writeFileSync(file, src.slice(0, i) + JSON.stringify(data, null, 1).replace(/\[\s+(-?[\d.]+),\s+(-?[\d.]+)\s+\]/g, (m, x, y) => /\./.test(x + y) ? '[' + x + ', ' + y + ']' : m) + ';\n');
  console.log(check.join('\n')); console.log(n + ' pinned, ' + check.length + ' to check' + (failed ? ', ' + failed + ' questions got no answer: run it again later' : '') + (WRITE ? '' : ' (nothing saved, add --write)'));
})();
