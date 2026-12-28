/* The 3D market island, shared by the website's opening screen and the app's Home.
 * It is an extra on top of the drawn scene in app/art.js: the drawing always shows first, and stays for a city with no island,
 * phones that can't do 3D, data saver, or a phone that turns out to be too slow.
 *
 * var isle = ISLAS_ISLAND(box, { stops, open, free, look, on });
 *   stops(city): up to six { title, when, where, href } for the stalls   free(): CSS px at the top of the box covered by words (0 = none)
 *   lang(): language code   on(showing): called when the island takes over from the drawing, or hands back
 * isle.set(city): show that city   isle.set(''): back to the drawing   isle.repaint(): after a language change */
window.ISLAS_ISLAND = (function(){
  /* cities with an island, and their night sky */
  var HAS = { toronto:'#17324A', newyork:'#14293F', paris:'#352A52', dubai:'#4A2440', london:'#1E3548', hongkong:'#481E2D', mumbai:'#481E28', moscow:'#1E3D48', manila:'#1E483D',
    taipei:'#2F1E48', singapore:'#481E2C', kualalumpur:'#1E4848', munich:'#1E3548', zurich:'#1E3848', barcelona:'#481E27', milan:'#481E27', tokyo:'#1E3748', seoul:'#1E4848',
    shanghai:'#371E48', vancouver:'#1E4548', montreal:'#1E2748', calgary:'#481E29', ottawa:'#1E4848', losangeles:'#481E2B', chicago:'#1E3548', sanfrancisco:'#1E4148', lasvegas:'#351E48',
    houston:'#1E3A48', orlando:'#481E27', abudhabi:'#1E4842', sharjah:'#481E29', cebu:'#1E3F48', davao:'#481E27', baguio:'#1E4848' };
  var TXT = { /* hint, see, night, day, previous, next, close */
    en:['Swipe to look around. Tap a stall.','See it','See it at night','Back to day','Previous stall','Next stall','Close'],
    ar:['اسحب لتتجوّل، واضغط على أي كشك.','شاهده','شاهده ليلًا','العودة إلى النهار','الكشك السابق','الكشك التالي','إغلاق'],
    tl:['Mag-swipe para umikot. Pindutin ang isang stall.','Tingnan','Tingnan sa gabi','Balik sa araw','Nakaraang stall','Susunod na stall','Isara'],
    hi:['घूमने के लिए स्वाइप करें। किसी स्टॉल पर टैप करें।','देखें','रात में देखें','दिन में लौटें','पिछला स्टॉल','अगला स्टॉल','बंद करें'],
    ru:['Проведите пальцем, чтобы осмотреться. Нажмите на прилавок.','Посмотреть','Показать ночью','Вернуть день','Предыдущий прилавок','Следующий прилавок','Закрыть'],
    fr:['Glissez pour regarder autour. Touchez un stand.','Voir','Voir de nuit','Revenir au jour','Stand précédent','Stand suivant','Fermer'],
    zh:['滑动看看四周，点一个摊位。','去看看','看夜景','回到白天','上一个摊位','下一个摊位','关闭'],
    es:['Desliza para mirar alrededor. Toca un puesto.','Ver','Ver de noche','Volver al día','Puesto anterior','Puesto siguiente','Cerrar'],
    de:['Wische, um dich umzusehen. Tippe auf einen Stand.','Ansehen','Bei Nacht ansehen','Zurück zum Tag','Vorheriger Stand','Nächster Stand','Schließen'],
    ja:['スワイプで見回し、屋台をタップ。','見る','夜を見る','昼に戻す','前の屋台','次の屋台','閉じる'],
    ko:['밀어서 둘러보고 가게를 눌러 보세요.','보기','밤 풍경 보기','낮으로 돌아가기','이전 가게','다음 가게','닫기'],
    it:['Scorri per guardarti intorno. Tocca una bancarella.','Vedi','Guarda di notte','Torna al giorno','Bancarella precedente','Bancarella successiva','Chiudi'] };
  var CSS = '.isle{position:absolute;inset:0;z-index:2;opacity:0;visibility:hidden;transition:opacity .6s,visibility .6s;overflow:hidden}.isle.on{opacity:1;visibility:visible}'
    + '.isle canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:pan-y;cursor:grab}.isle canvas:active{cursor:grabbing}.isle canvas:focus-visible{outline:3px solid #F2A31B;outline-offset:-5px}'
    + '.isle-bar{position:absolute;inset:auto 14px 14px;display:flex;align-items:center;gap:8px;pointer-events:none}.isle-bar p{flex:1;margin:0;font:600 .92rem/1.35 var(--body,inherit);color:#1F2A27;pointer-events:none}.isle-bar p span{display:inline-block;padding:6px 12px;border-radius:14px;background:rgba(255,255,255,.86)}'
    + '.isle button{flex:none;width:46px;height:46px;padding:0;border:0;border-radius:50%;background:#1F2A27;color:#FBF6EE;display:grid;place-items:center;cursor:pointer;pointer-events:auto}.isle button svg{width:21px;height:21px}[dir=rtl] .isle-turn svg{transform:scaleX(-1)}'
    + '.isle-card{position:absolute;left:50%;bottom:72px;width:min(400px,calc(100% - 28px));transform:translateX(-50%);box-sizing:border-box;padding:16px 18px 10px;border-radius:20px;background:#fff;color:#1F2A27;text-align:start;box-shadow:0 14px 40px rgba(10,40,38,.28)}'
    + '.isle-card h3{margin:0;padding-inline-end:40px;font:650 1.3rem/1.12 var(--display,serif);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.isle-card p{margin:5px 0 0;font-size:.92rem;line-height:1.4;color:#4A5753}.isle-card p b{color:#B8452B}.isle-card a{display:inline-flex;align-items:center;min-height:44px;font-weight:700;color:#0F6E6A}'
    + '.isle-card button{position:absolute;top:6px;inset-inline-end:6px;width:44px;height:44px;background:none;color:inherit}.isle [hidden]{display:none!important}'
    + '@media (prefers-reduced-motion:no-preference){.isle-card{animation:isleup .45s cubic-bezier(.16,1,.3,1)}}@keyframes isleup{from{opacity:0;transform:translate(-50%,24px)}}@media (prefers-reduced-motion:reduce){.isle{transition:none}}';
  var CALM = matchMedia('(prefers-reduced-motion: reduce)').matches, TAU = Math.PI * 2, code = null;
  function svg(d){ return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>'; }
  var MOON = svg('M20 14.500A8.500 8.500 0 1 1 9.500 4a7 7 0 0 0 10.500 10.500z'), SUN = svg('M12 7.500a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.400 1.400M17.600 17.600 19 19M19 5l-1.400 1.400M6.400 17.600 5 19');
  function script(src){ return new Promise(function(ok, no){ var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = function(){ s.remove(); no(new Error(src)); }; document.head.appendChild(s); }); }
  function load(){ return code || (code = script('/site/three-0.160.1.min.js').then(function(){ return Promise.all([script('/site/island-world.js?v=2'), script('/site/island/light.js')]); }).then(function(){ return script('/site/island-cities.js?v=2'); }).catch(function(e){ code = null; throw e; })); }
  function able(){ var n = navigator, c = n.connection || {}; if (c.saveData || /2g/.test(c.effectiveType || '') || (n.deviceMemory && n.deviceMemory < 3)) return false;
    try { var g = document.createElement('canvas').getContext('webgl2'); if (!g) return false; var x = g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); return true; } catch(e){ return false; } }

  return function(box, o){
    var ok = able(), city = '', want = '', night = false, near = -1, list = [], S = null, isOn = false, hinted = false;
    if (ok && !document.getElementById('isleCss')){ var st = document.createElement('style'); st.id = 'isleCss'; st.textContent = CSS; document.head.appendChild(st); }
    if (ok){ box.className = 'isle'; box.innerHTML = '<div class="isle-card" aria-live="polite" hidden><button type="button" data-k="6">' + svg('M5 5l14 14M19 5 5 19') + '</button><h3 dir="auto"></h3><p><b></b></p><p dir="auto"></p><a></a></div>'
      + '<div class="isle-bar"><button type="button" data-k="2">' + MOON + '</button><p><span></span></p><button type="button" class="isle-turn" data-k="4">' + svg('M15 5l-7 7 7 7') + '</button><button type="button" class="isle-turn" data-k="5">' + svg('M9 5l7 7-7 7') + '</button></div>'; }
    var card = box.querySelector('.isle-card'), hint = box.querySelector('.isle-bar span');
    function tx(k){ return (TXT[o.lang()] || TXT.en)[k]; }
    function words(){ if (!ok) return; [].forEach.call(box.querySelectorAll('button'), function(b){ var k = +b.dataset.k; if (k === 2 && night) k = 3; b.setAttribute('aria-label', tx(k)); b.title = tx(k); }); box.querySelector('[data-k="2"]').innerHTML = night ? SUN : MOON; hint.textContent = tx(0); hint.hidden = hinted;
      if (S) S.canvas.setAttribute('aria-label', tx(0)); }
    function show(v){ if (v === isOn) return; isOn = v; box.classList.toggle('on', v); if (!v) leave(); o.on(v); }
    function sky(){ box.parentNode.classList.toggle('night', isOn && night); box.parentNode.style.setProperty('--night', HAS[city] || ''); }
    function leave(){ if (near < 0) return; near = -1; card.hidden = true; box.parentNode.classList.remove('near'); if (S) S.wake(); }
    function fill(){ var e = list[near], p = card.querySelectorAll('p'), a = card.querySelector('a'); card.querySelector('h3').textContent = e.title; p[0].firstChild.textContent = e.when; p[1].textContent = e.where; a.textContent = tx(1); a.href = e.href; }
    function visit(i){ if (!list.length) return; near = (i + list.length) % list.length; hinted = true; hint.hidden = true; fill(); card.hidden = true; void card.offsetWidth; card.hidden = false; box.parentNode.classList.add('near'); S.face(near); S.wake(); }
    function off(){ ok = false; show(false); sky(); if (S) S.stop(); } /* too slow, or the graphics chip gave up: the drawing takes over for good */
    function set(id){ want = HAS[id] ? id : ''; if (!ok) return; if (!want){ city = ''; show(false); sky(); return; }
      load().then(function(){ if (!ok || !want) return; if (!S) S = stage(box); var was = city; return S.make(want).then(function(){ if (!ok || !want) return; leave(); city = want; list = o.stops(city).slice(0, 6); S.town(city, was && was !== city); words(); show(true); sky(); S.size(); }); }).catch(function(){ if (!isOn || !city) show(false); }); }
    if (ok) box.addEventListener('click', function(e){ var b = e.target.closest('button'); if (!b || !S) return; var k = +b.dataset.k;
      if (k === 2){ night = !night; words(); sky(); S.wake(); } else if (k === 6){ leave(); S.canvas.focus({ preventScroll:true }); } else visit(near < 0 ? S.facing() : near + (k === 5 ? 1 : -1)); });
    if (ok && o.open) card.querySelector('a').addEventListener('click', function(e){ e.preventDefault(); o.open(list[near]); });

    /* ---------- Scene, camera, touch ---------- */
    function stage(){
      var W3 = window.ISLAS_WORLD, T = W3.T, V = W3.V, R = new T.WebGLRenderer({ antialias:true, alpha:true, powerPreference:'high-performance' }), canvas = R.domElement, scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 1, 140);
      canvas.tabIndex = 0; canvas.setAttribute('role', 'img'); box.insertBefore(canvas, box.firstChild);
      var hemi = new T.HemisphereLight('#FFFFFF', '#E8B98A', 1.9), sun = new T.DirectionalLight('#FFF0D8', 2.7), lamp = new T.PointLight('#FFB454', 0, 16, 1.4);
      scene.add(hemi, sun, sun.target, lamp); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .04; sun.shadow.radius = 4;
      Object.assign(sun.shadow.camera, { left:-9, right:9, top:10, bottom:-8, near:1, far:50 }); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = .92;
      scene.environment = sunset(T, R);
      scene.add(W3.island());
      var walkers = []; for (var i = 0; i < 9; i++){ var k = new W3.Kit(); W3.person(k, i); var m = k.mesh(); scene.add(m); walkers.push({ m:m, a:i / 9 * TAU + (i % 3) * .2, r:[6.45, 6.8, 7][i % 3], v:(i % 2 ? 1 : -1) * (.045 + .012 * (i % 4)), i:i }); }
      var cache = {}, recent = [], town = null, pop = 1, yaw = .3, yawTo = 0, spin = 0, z = 0, dusk = 0, W = 1, H = 1, dpr = Math.min(window.devicePixelRatio || 1, 2), dirty = 4, glowing = 9, idle = 0, grab = null, seen = true, dead = false, last = 0, slow = 0, now = 0, ray = new T.Raycaster(), cA = new T.Color(), cB = new T.Color();
      /* the light of a real sunset sky, from a tiny panorama */
      function sunset(T, R){ var b = Uint8Array.from(atob(window.ISLAS_LIGHT), function(c){ return c.charCodeAt(0); }), h = new Uint16Array(b.length); for (var i = 0; i < b.length; i += 4){ var m = Math.pow(2, b[i + 3] - 136); for (var k = 0; k < 3; k++) h[i + k] = T.DataUtils.toHalfFloat(Math.min(b[i + k] * m, 16)); h[i + 3] = T.DataUtils.toHalfFloat(1); }
        var t = new T.DataTexture(h, 128, 64, T.RGBAFormat, T.HalfFloatType); t.mapping = T.EquirectangularReflectionMapping; t.magFilter = t.minFilter = T.LinearFilter; t.flipY = true; t.needsUpdate = true; return new T.PMREMGenerator(R).fromEquirectangular(t).texture; }
      function mix(a, b, t){ return a + (b - a) * t; }
      function spring(t){ t = Math.min(1, t) - 1; return 1 + 2.2 * t * t * t + 1.2 * t * t; }
      function draw(dt){
        var f = CALM ? 1 : 1 - Math.exp(-dt * 4.2); now += dt;
        if (!CALM && !grab && near < 0){ idle += dt; if (idle > 1.2) yawTo += dt * .1; }
        yaw += (yawTo - yaw) * f; z += ((near >= 0 ? 1 : 0) - z) * f; dusk += ((night ? 1 : 0) - dusk) * f; pop = Math.min(1, pop + dt / 1.1);
        /* the island sits in the part of the box that the words leave free; up close it uses the whole box */
        var a = W / H, wide = o.beside && a > 1.05, top = wide ? 0 : o.free ? Math.min(o.free(), H * .72) : 0, t = Math.tan(15 * Math.PI / 180), room = (H - top) / H;
        var far = wide ? Math.max(17 / (2 * t), 20 / (2 * t * a)) : Math.max(13 / (2 * t * a), 14.5 / (2 * t * room)), close = Math.max(wide ? 9 : 5.1 / (2 * t * a), 8.2 / (2 * t));
        var d = mix(far, close, z), el = mix(.33, .2, z), rr = mix(0, 4.75, z), ty = mix(wide ? 3.4 : 3.6, 1.9, z), c = V(Math.sin(yaw) * rr, ty, Math.cos(yaw) * rr);
        cam.position.set(c.x + Math.sin(yaw) * Math.cos(el) * d, c.y + Math.sin(el) * d, c.z + Math.cos(yaw) * Math.cos(el) * d); cam.aspect = a; cam.lookAt(c);
        cam.setViewOffset(W, H, wide ? -W * mix(.21, .06, z) : 0, wide ? -H * mix(.01, -.02, z) : -mix(top / 2 - (H - top) * .04, -H * .13, z), W, H); cam.updateProjectionMatrix();
        sun.position.set(Math.sin(yaw - .75) * 13, 15, Math.cos(yaw - .75) * 13); sun.intensity = mix(3.3, .8, dusk); sun.color.lerpColors(cA.set('#FFF0D8'), cB.set('#8FB4FF'), dusk); hemi.intensity = mix(.22, .5, dusk); W3.shared.now.value = now; if (Math.abs(glowing - dusk) > .004 || dirty){ glowing = dusk; scene.traverse(function(m){ if (m.material && m.material.isMeshStandardMaterial) m.material.envMapIntensity = mix(.4, .13, dusk); }); } hemi.color.lerpColors(cA.set('#fff'), cB.set('#8FA8E8'), dusk);
        lamp.position.set(Math.sin(yaw) * 7, 3.4, Math.cos(yaw) * 7); lamp.intensity = dusk * 42; W3.glow.color.setScalar(mix(1, 1.5, dusk));
        var s = Math.max(.001, spring(pop * 1.4)); town.children[0].scale.y = town.children[1].scale.y = s;
        town.stalls.forEach(function(q, i){ q.scale.setScalar(Math.max(.001, spring(Math.max(0, pop * 2 - .12 * i - .2)))); var g = q.userData.sign; g.rotation.y = CALM ? 0 : near === i ? Math.sin(now * 1.2) * .5 : now * .35 + i; if (g.rotation.x) g.rotation.y = CALM ? 0 : Math.sin(now * .8 + i) * .6; });
        walkers.forEach(function(w){ if (!CALM) w.a += w.v * dt; w.m.position.set(Math.sin(w.a) * w.r, CALM ? 0 : Math.abs(Math.sin(now * 5 + w.i)) * .07, Math.cos(w.a) * w.r); w.m.rotation.y = w.a + (w.v > 0 ? 1 : -1) * Math.PI / 2;
          w.m.visible = !(z > .5 && Math.abs(Math.atan2(Math.sin(w.a - yaw), Math.cos(w.a - yaw))) < .42); }); /* nobody stands in front of the stall you picked */
        R.render(scene, cam);
      }
      function size(){ var w = box.clientWidth, h = box.clientHeight; if (!w || !h || !town || dead) return; W = w; H = h; R.setPixelRatio(dpr); R.setSize(W, H, false); dirty = 4; draw(0); }
      function tick(ms){ if (dead) return; requestAnimationFrame(tick); if (!seen || !isOn || !town || document.hidden){ last = ms; return; } var gap = (ms - last) / 1000; last = ms; if (CALM && !dirty) return; if (dirty) dirty--; draw(Math.min(gap, .05));
        /* a slower phone first gets a softer picture; if that isn't enough, the drawing comes back */
        slow = gap > .034 && gap < .4 ? slow + 1 : Math.max(0, slow - 1); if (slow > 45){ slow = 0; if (dpr > 1){ dpr = Math.max(1, dpr - .4); size(); } else if (gap > .06) off(); } }
      canvas.addEventListener('pointerdown', function(e){ grab = { x:e.clientX, y:e.clientY, l:e.clientX, far:0 }; idle = 0; try { canvas.setPointerCapture(e.pointerId); } catch(x){} });
      canvas.addEventListener('pointermove', function(e){ if (!grab) return; var d = e.clientX - grab.l; grab.l = e.clientX; grab.far = Math.max(grab.far, Math.hypot(e.clientX - grab.x, e.clientY - grab.y)); if (grab.far > 6){ if (near >= 0) leave(); if (!hinted){ hinted = true; hint.hidden = true; } spin = -d * 3.4 / Math.min(W, 700); yawTo += spin; dirty = 4; } });
      canvas.addEventListener('pointercancel', function(){ grab = null; });
      canvas.addEventListener('pointerup', function(e){ if (!grab) return; var tap = grab.far <= 6; grab = null; if (!tap){ yawTo += spin * 7; spin = 0; return; }
        var r = canvas.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam); var h = ray.intersectObjects(town.stalls, true)[0], n = h ? h.object.userData.i : -1; if (n >= 0 && n !== near && n < list.length) visit(n); else leave(); });
      canvas.addEventListener('keydown', function(e){ if (e.key === 'ArrowRight') visit(near < 0 ? api.facing() : near + 1); else if (e.key === 'ArrowLeft') visit(near < 0 ? api.facing() : near - 1); else if (e.key === 'Escape') leave(); else return; e.preventDefault(); });
      canvas.addEventListener('webglcontextlost', function(e){ e.preventDefault(); off(); });
      if ('IntersectionObserver' in window) new IntersectionObserver(function(e){ seen = e[e.length - 1].isIntersecting; }).observe(box);
      if ('ResizeObserver' in window) new ResizeObserver(size).observe(box);
      requestAnimationFrame(tick);
      /* phones have little graphics memory: only the last three cities stay on the chip (anything shared is sent again when needed) */
      function keep(key){ recent = [key].concat(recent.filter(function(k){ return k !== key; })); recent.splice(3).forEach(function(k){ cache[k].traverse(function(m){ if (m.geometry) m.geometry.dispose(); if (m.material && m.material.map) m.material.map.dispose(); }); delete cache[k]; }); }
      var api = { canvas:canvas, size:size, wake:function(){ dirty = 4; }, stop:function(){ dead = true; R.dispose(); canvas.remove(); },
        facing:function(){ return Math.min(list.length - 1, ((Math.round(yaw / TAU * 6) % 6) + 6) % 6); },
        face:function(i){ var w = i / 6 * TAU; yawTo = w + Math.round((yaw - w) / TAU) * TAU; spin = 0; },
        make:function(id){ var look = window.ISLAS_ART.look(id), key = id + look; if (cache[key]) return Promise.resolve(); return W3.city(id, { snow:window.ISLAS_ART.snow(id) && (look === 'holiday' || look === 'winter'), fest:look === 'holiday', season:look }).then(function(g){ cache[key] = g; }); },
        town:function(id, move){ var look = window.ISLAS_ART.look(id); if (town) scene.remove(town); town = cache[id + look]; scene.add(town); keep(id + look); W3.shared.frost.value = window.ISLAS_ART.snow(id) && (look === 'holiday' || look === 'winter') ? 1 : 0; pop = CALM ? 1 : 0; if (move) yawTo += .5; dirty = 4; },
        test:function(n, dt){ seen = false; for (var i = 0; i < n; i++) draw(dt); return R.info.render; } };
      return api;
    }
    return { set:set, repaint:function(){ if (!ok) return; words(); if (city){ list = o.stops(city).slice(0, 6); if (near >= 0) fill(); } if (S) S.size(); }, get on(){ return isOn; }, get stage(){ return S; }, visit:visit };
  };
})();
