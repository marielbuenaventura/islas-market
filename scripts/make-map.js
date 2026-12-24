#!/usr/bin/env node
/* Builds site/world.json, the coastline behind the city map. Only needed to change its detail; new cities don't need it.
 * Usage: npm i --no-save world-atlas@2 topojson-client topojson-simplify && node scripts/make-map.js
 * Data: Natural Earth 1:50m land (public domain), through the world-atlas package. Coastlines only, no borders. */
const fs = require('fs'), path = require('path'), T = require('topojson-client'), S = require('topojson-simplify');
let w = JSON.parse(fs.readFileSync(require.resolve('world-atlas/land-50m.json')));
w = S.simplify(S.presimplify(w), 0.004);
const geo = T.feature(w, w.objects.land), polys = [];
(geo.features || [geo]).forEach(f => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates).forEach(p => polys.push(p)));
const out = polys.filter(p => p[0].some(q => q[1] > -60)).map(p => p.map(ring => {
  const r = []; let turn = 0, last = null; /* shapes that cross the date line keep going past 180 instead of jumping back across the map */
  ring.forEach(q => { if (last !== null && Math.abs(q[0] - last) > 180) turn += q[0] < last ? 360 : -360; last = q[0]; q = [q[0] + turn, q[1]]; const a = [+q[0].toFixed(2), +q[1].toFixed(2)], b = r[r.length - 1]; if (!b || a[0] !== b[0] || a[1] !== b[1]) r.push(a); });
  const mid = r.reduce((n, q) => n + q[0], 0) / r.length, back = mid > 180 ? -360 : mid < -180 ? 360 : 0;
  return back ? r.map(q => [+(q[0] + back).toFixed(2), q[1]]) : r;
}).filter(r => r.length > 3)).filter(p => p.length);
const file = path.join(__dirname, '..', 'site', 'world.json');
fs.writeFileSync(file, JSON.stringify({ type:'MultiPolygon', coordinates:out }));
console.log(out.length + ' shapes, ' + Math.round(fs.statSync(file).size / 1024) + ' KB');
