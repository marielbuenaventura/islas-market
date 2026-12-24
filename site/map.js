/* Islas Market city map, shared by the website and the app. A food pin for every city; close ones share a pin until you zoom in.
   The city map is all served from here (Leaflet, coastline, drawings), so no map company sees who is looking.
   The street map below it loads streets from OpenFreeMap, only when someone opens it.
   ISLAS_MAP(box, { cities:[{id,name,cc,lat,lon}], country(cc), count(id), button(c), pick(id) }) gives back { ready, focus(cc), repaint(), shown() }. */
(function(){
  var ready = null, ART = window.ISLAS_ART;
  function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function script(u){ return new Promise(function(ok, no){ var s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  function json(u){ return fetch(u).then(function(r){ if (!r.ok) throw 0; return r.json(); }); }
  function basics(){ return ready = ready || Promise.all([
    new Promise(function(ok, no){ var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = '/site/map.css?v=2'; l.onload = ok; l.onerror = no; document.head.appendChild(l); }),
    script('/site/leaflet.js?v=1')
  ]).catch(function(e){ ready = null; throw e; }); }
  function load(){ return Promise.all([basics(), json('/site/world.json?v=1')]).then(function(a){ return a[1]; }); }

  window.ISLAS_MAP = function(box, o){
    var map, pins, cc = '', calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    box.dir = 'ltr'; box.classList.add('imap');
    function bounds(list){ return window.L.latLngBounds(list.map(function(c){ return [c.lat, c.lon]; })); }
    function fit(list, still){ map.closePopup(); map.fitBounds(bounds(list), { paddingTopLeft:[48, 36], paddingBottomRight:[48, 66], maxZoom:9, animate:!still && !calm }); }
    function shown(){ return cc ? o.cities.filter(function(c){ return c.cc === cc; }) : o.cities; }
    function focus(k, still){ cc = k || ''; if (map){ fit(shown(), still); paint(); } }
    /* Cities whose pins would touch share one pin */
    function groups(){ var out = [], small = box.offsetWidth < 500, dx = small ? 62 : 88, dy = small ? 52 : 70;
      box.classList.toggle('small', small);
      shown().forEach(function(c){ var p = map.project([c.lat, c.lon]), g = out.filter(function(g){ return Math.abs(g.p.x - p.x) < dx && Math.abs(g.p.y - p.y) < dy; })[0]; if (g) g.list.push(c); else out.push({ p:p, list:[c] }); });
      return out; }
    function name(g){ var a = g.list[0]; if (g.list.length === 1) return a.name;
      return a.cc && !cc && g.list.every(function(c){ return c.cc === a.cc; }) && g.list.length === o.cities.filter(function(c){ return c.cc === a.cc; }).length ? o.country(a.cc) || a.name : a.name + ' +' + (g.list.length - 1); }
    function paint(){
      pins.clearLayers();
      groups().forEach(function(g){ var a = g.list[0], n = g.list.length, L = window.L;
        var m = L.marker([a.lat, a.lon], { title:name(g), alt:name(g), riseOnHover:true, icon:L.divIcon({ className:'ipin' + (n > 1 ? ' many' : ''), iconSize:[52, 52], iconAnchor:[26, 26], popupAnchor:[0, -20],
          html:'<span>'+ART.food(ART.foodOf(a.id))+'</span>'+(n > 1 ? '<i>'+n+'</i>' : '')+'<b dir="auto">'+esc(name(g))+'</b>' }) });
        if (n > 1) m.on('click', function(){ fit(g.list); });
        else m.bindPopup(function(){ var d = document.createElement('div'), k = o.count(a.id); d.className = 'icard';
          d.innerHTML = ART.card(a.id)+'<b dir="auto">'+esc(a.name)+'</b><small dir="auto">'+esc(k)+'</small><button type="button" dir="auto">'+esc(o.button(a))+'</button>';
          d.lastChild.onclick = function(){ o.pick(a.id); }; return d; }, { closeButton:false, minWidth:190, maxWidth:190 });
        pins.addLayer(m); }); }
    var up = load().then(function(world){ var L = window.L;
      map = L.map(box, { zoomSnap:.25, minZoom:.5, maxZoom:10, attributionControl:false, scrollWheelZoom:false, zoomControl:false, maxBounds:[[-65, -190], [84, 200]], maxBoundsViscosity:.8, zoomAnimation:!calm, fadeAnimation:!calm });
      L.control.zoom({ position:'bottomleft' }).addTo(map); /* down here it never covers a card */
      L.geoJSON(world, { interactive:false, style:{ fillColor:'#FBE6BF', fillOpacity:1, color:'#E2B872', weight:1.2 } }).addTo(map);
      pins = L.layerGroup().addTo(map);
      map.setView([25, 10], 1); focus(cc, true); map.on('zoomend', paint);
      if (window.ResizeObserver) new ResizeObserver(function(){ if (box.offsetWidth) map.invalidateSize(); }).observe(box);
    });
    return { ready:up, focus:focus, repaint:function(){ if (map){ map.closePopup(); paint(); } }, shown:function(){ if (map){ map.invalidateSize(); focus(cc, true); } } };
  };

  /* ---------- Street map of one city, with a pin for each market ----------
     ISLAS_STREETS(box, { at:[lat,lon], items:[{ id, at, title, when, where, food }], button:'See details', pick(id) }) gives back { ready, set(o) }. */
  var streets = null;
  function style(){ return streets = streets || Promise.all([basics().then(function(){ return script('/site/maplibre.js?v=1'); }), json('https://tiles.openfreemap.org/styles/bright')]).then(function(a){ var s = a[1];
    s.layers = s.layers.filter(function(l){ return !/poi|shaded|airport|aeroway|building-3d/.test(l.id); });
    s.layers.forEach(function(l){ var k = l.layout && l.layout['text-field'];
      if (l.type === 'background') l.paint = { 'background-color':'#FBF3E4' };
      if (l.type === 'fill' && l['source-layer'] === 'water') l.paint = { 'fill-color':'#8FD3D6' };
      if (k && /name/.test(JSON.stringify(k))) l.layout['text-field'] = ['coalesce', ['get', 'name:en'], ['get', 'name:latin']]; }); /* English names: the shared language, and Arabic needs an extra add-on to draw */
    return s; }).catch(function(e){ streets = null; throw e; }); }
  window.ISLAS_STREETS = function(box, o){
    var map, pins, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    box.dir = 'ltr'; box.classList.add('imap');
    function fit(list, still, max){ var L = window.L; map.closePopup(); if (!list.length){ map.setView(o.at, 11, { animate:false }); return; }
      map.fitBounds(L.latLngBounds(list.map(function(e){ return e.at; })), { paddingTopLeft:[40, 40], paddingBottomRight:[40, 60], maxZoom:max || 14, animate:!still && !calm }); }
    function groups(){ var out = [], small = box.offsetWidth < 500, dx = small ? 46 : 54, dy = small ? 44 : 50;
      box.classList.toggle('small', small);
      o.items.forEach(function(e){ var p = map.project(e.at), g = out.filter(function(g){ return Math.abs(g.p.x - p.x) < dx && Math.abs(g.p.y - p.y) < dy; })[0]; if (g) g.list.push(e); else out.push({ p:p, list:[e] }); });
      return out; }
    function together(list){ return map.getZoom() >= 16.5 || list.every(function(e){ return map.distance(e.at, list[0].at) < 60; }); }
    function card(list){ var d = document.createElement('div'); d.className = 'icard mk';
      d.innerHTML = list.map(function(e){ return '<div><b dir="auto">'+esc(e.title)+'</b><small dir="auto">'+esc(e.when)+'</small><small dir="auto">'+esc(e.where)+'</small><button type="button" dir="auto" data-id="'+esc(e.id)+'">'+esc(o.button)+'</button></div>'; }).join('');
      d.onclick = function(ev){ var b = ev.target.closest('button'); if (b) o.pick(b.dataset.id); }; return d; }
    function paint(){ var L = window.L; pins.clearLayers();
      groups().forEach(function(g){ var a = g.list[0], n = g.list.length, name = n > 1 ? a.title + ' +' + (n - 1) : a.title;
        var m = L.marker(a.at, { title:name, alt:name, riseOnHover:true, icon:L.divIcon({ className:'ipin nolabel' + (n > 1 ? ' many' : ''), iconSize:[52, 52], iconAnchor:[26, 26], popupAnchor:[0, -20], html:'<span>'+window.ISLAS_ART.food(a.food)+'</span>'+(n > 1 ? '<i>'+n+'</i>' : '') }) });
        if (n > 1 && !together(g.list)) m.on('click', function(){ fit(g.list, false, 17); });
        else m.bindPopup(card(g.list), { closeButton:false, minWidth:210, maxWidth:230, maxHeight:250 });
        pins.addLayer(m); }); }
    var up = style().then(function(s){ var L = window.L;
      map = L.map(box, { zoomSnap:.25, minZoom:8, maxZoom:18, scrollWheelZoom:false, zoomControl:false, zoomAnimation:!calm, fadeAnimation:!calm }); map.attributionControl.setPrefix(false);
      L.control.zoom({ position:'bottomleft' }).addTo(map);
      map.setView(o.at, 11);
      L.maplibreGL({ style:s, attributionControl:false }).addTo(map);
      map.attributionControl.addAttribution('<a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a> © <a href="https://www.openmaptiles.org/" target="_blank" rel="noopener">OpenMapTiles</a> <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>');
      pins = L.layerGroup().addTo(map); fit(o.items, true); paint(); map.on('zoomend', paint);
      if (window.ResizeObserver) new ResizeObserver(function(){ if (box.offsetWidth) map.invalidateSize(); }).observe(box);
    });
    return { ready:up, set:function(n){ o = n; if (map){ map.invalidateSize(); fit(o.items, true); paint(); } } };
  };
})();
