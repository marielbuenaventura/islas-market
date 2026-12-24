/* Islas Market city map, shared by the website and the app. A food pin for every city; close ones share a pin until you zoom in.
   Everything is served from here (Leaflet, coastline, drawings), so no map company sees who is looking.
   ISLAS_MAP(box, { cities:[{id,name,cc,lat,lon}], country(cc), count(id), button(c), pick(id) }) gives back { ready, focus(cc), repaint(), shown() }. */
window.ISLAS_MAP = (function(){
  var ready = null, ART = window.ISLAS_ART;
  function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function load(){ return ready = ready || Promise.all([
    new Promise(function(ok, no){ var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = '/site/map.css?v=1'; l.onload = ok; l.onerror = no; document.head.appendChild(l); }),
    new Promise(function(ok, no){ var s = document.createElement('script'); s.src = '/site/leaflet.js?v=1'; s.onload = ok; s.onerror = no; document.head.appendChild(s); }),
    fetch('/site/world.json?v=1').then(function(r){ if (!r.ok) throw 0; return r.json(); })
  ]).then(function(a){ return a[2]; }).catch(function(e){ ready = null; throw e; }); }

  return function(box, o){
    var map, pins, cc = '', calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    box.dir = 'ltr'; box.classList.add('imap');
    function bounds(list){ return window.L.latLngBounds(list.map(function(c){ return [c.lat, c.lon]; })); }
    function fit(list, still){ map.closePopup(); map.fitBounds(bounds(list), { paddingTopLeft:[54, 40], paddingBottomRight:[54, 66], maxZoom:9, animate:!still && !calm }); }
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
      map = L.map(box, { zoomSnap:.25, minZoom:.5, maxZoom:10, attributionControl:false, scrollWheelZoom:false, maxBounds:[[-65, -190], [84, 200]], maxBoundsViscosity:.8, zoomAnimation:!calm, fadeAnimation:!calm });
      L.geoJSON(world, { interactive:false, style:{ fillColor:'#FBE6BF', fillOpacity:1, color:'#E2B872', weight:1.2 } }).addTo(map);
      pins = L.layerGroup().addTo(map);
      map.setView([25, 10], 1); focus(cc, true); map.on('zoomend', paint);
      if (window.ResizeObserver) new ResizeObserver(function(){ if (box.offsetWidth) map.invalidateSize(); }).observe(box);
    });
    return { ready:up, focus:focus, repaint:function(){ if (map){ map.closePopup(); paint(); } }, shown:function(){ if (map){ map.invalidateSize(); focus(cc, true); } } };
  };
})();
