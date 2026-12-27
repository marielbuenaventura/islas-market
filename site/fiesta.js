/* Islas Market website: the city fiesta. Drawings come from /app/art.js, events from /app/events.js (refreshed daily). */
(function(){
  var ART = window.ISLAS_ART, L = window.ISLAS_L10N, $ = function(id){ return document.getElementById(id); };
  if (!ART) return;
  var CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* id: [name, hello, country code, latitude, longitude, other words people type]. Keep in step with CITIES in app/index.html (scripts/check-events.js checks). */
  var CITY = {
    toronto:['Toronto','Hello, Toronto!','CA',43.65,-79.38],
    newyork:['New York','Hello, New York!','US',40.75,-73.99],
    paris:['Paris','Bonjour, Paris!','FR',48.86,2.35],
    dubai:['Dubai','Marhaba, Dubai!','AE',25.20,55.27],
    tokyo:['Tokyo','Konnichiwa, Tokyo!','JP',35.68,139.69],
    singapore:['Singapore','Hello, Singapore!','',1.29,103.85],
    london:['London','Hello, London!','GB',51.51,-0.13],
    hongkong:['Hong Kong','Nei hou, Hong Kong!','',22.32,114.17],
    mumbai:['Mumbai','Namaste, Mumbai!','IN',19.08,72.88],
    moscow:['Moscow','Privet, Moscow!','RU',55.76,37.62],
    manila:['Manila','Mabuhay, Manila!','PH',14.60,120.98],
    taipei:['Taipei','Ni hao, Taipei!','',25.03,121.56],
    kualalumpur:['Kuala Lumpur','Selamat datang, Kuala Lumpur!','MY',3.14,101.69],
    munich:['Munich','Servus, Munich!','DE',48.14,11.58],
    zurich:['Zurich','Grüezi, Zurich!','CH',47.37,8.54],
    barcelona:['Barcelona','Hola, Barcelona!','ES',41.39,2.17],
    milan:['Milan','Ciao, Milan!','IT',45.46,9.19],
    seoul:['Seoul','Annyeonghaseyo, Seoul!','KR',37.57,126.98],
    shanghai:['Shanghai','Ni hao, Shanghai!','CN',31.23,121.47],
    vancouver:['Vancouver','Hello, Vancouver!','CA',49.28,-123.12,'British Columbia'],
    montreal:['Montreal','Bonjour, Montreal!','CA',45.50,-73.57,'Quebec'],
    calgary:['Calgary','Howdy, Calgary!','CA',51.05,-114.07,'Alberta'],
    ottawa:['Ottawa','Hello, Ottawa!','CA',45.42,-75.70,'Ontario'],
    losangeles:['Los Angeles','Hello, Los Angeles!','US',34.05,-118.24,'LA California'],
    chicago:['Chicago','Hello, Chicago!','US',41.88,-87.63,'Illinois'],
    sanfrancisco:['San Francisco','Hello, San Francisco!','US',37.77,-122.42,'SF California'],
    lasvegas:['Las Vegas','Hello, Las Vegas!','US',36.17,-115.14,'Nevada'],
    houston:['Houston','Howdy, Houston!','US',29.76,-95.37,'Texas'],
    orlando:['Orlando','Hello, Orlando!','US',28.54,-81.38,'Florida'],
    abudhabi:['Abu Dhabi','Marhaba, Abu Dhabi!','AE',24.45,54.38],
    sharjah:['Sharjah','Marhaba, Sharjah!','AE',25.35,55.41],
    cebu:['Cebu','Maayong adlaw, Cebu!','PH',10.32,123.89],
    davao:['Davao','Madayaw, Davao!','PH',7.07,125.61],
    baguio:['Baguio','Naimbag nga aldaw, Baguio!','PH',16.41,120.59]
  };
  /* Cities with their own language: [code, its name, its name in English] */
  var NATIVE = { paris:['fr','Français','French'], dubai:['ar','العربية','Arabic'], tokyo:['ja','日本語','Japanese'], hongkong:['zh','中文','Chinese'], mumbai:['hi','हिन्दी','Hindi'], moscow:['ru','Русский','Russian'], manila:['tl','Tagalog','Tagalog'],
    taipei:['zh','中文','Chinese'], munich:['de','Deutsch','German'], zurich:['de','Deutsch','German'], barcelona:['es','Español','Spanish'], milan:['it','Italiano','Italian'], seoul:['ko','한국어','Korean'], shanghai:['zh','中文','Chinese'],
    montreal:['fr','Français','French'], abudhabi:['ar','العربية','Arabic'], sharjah:['ar','العربية','Arabic'], cebu:['tl','Tagalog','Tagalog'], davao:['tl','Tagalog','Tagalog'], baguio:['tl','Tagalog','Tagalog'] };
  var IDS = Object.keys(CITY), city = 'toronto';
  try { var last = localStorage.getItem('im_city'); if (CITY[last]) city = last; } catch(e){}
  var asked = new URLSearchParams(location.search).get('city'); if (CITY[asked]) city = asked;

  function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function day(iso){ var p = iso.split('-'); return new Date(+p[0], +p[1]-1, +p[2]); }
  var today = new Date(); today.setHours(0,0,0,0);
  var EVENTS = ((window.ISLAS_EVENTS || {}).events || []).filter(function(e){ return !(e.end && day(e.end) < today); });
  function inCity(id){ return EVENTS.filter(function(e){ return e.city === id; }); }

  /* ---------- What's on ---------- */
  function nextDate(e){ /* the next day this event is open, used to put the soonest first */
    var d = new Date(Math.max(today, e.start ? day(e.start) : today));
    if (e.weekly) for (var i = 0; i < 7 && e.weekly.indexOf(d.getDay()) < 0; i++) d.setDate(d.getDate() + 1);
    return d; }
  function wd(n, w){ return L.day(new Date(2026, 0, 4 + n), { weekday:w }); } /* January 4, 2026 is a Sunday */
  function dm(d){ return L.day(d, { day:'numeric', month:'short' }); }
  function cap(e){
    if (e.weekly) return e.weekly.length === 1 ? [L.t('x.every', { D:wd(e.weekly[0], 'long') }), ''] : [L.t('x.week'), e.weekly.map(function(d){ return wd(d, 'short'); }).join(', ')];
    var a = day(e.start), b = day(e.end || e.start);
    if (a <= today && b > today) return [L.t('x.now'), L.t('x.until', { D:dm(b) })];
    if (+b === +today) return [L.t('x.today'), a < b ? L.t('x.last') : ''];
    return [dm(a), b > a ? L.t('x.to', { D:dm(b) }) : '']; }
  function soonest(id){ return inCity(id).filter(function(e){ return !e.sample; }).sort(function(a, b){ return nextDate(a) - nextDate(b) || (a.end || '9').localeCompare(b.end || '9'); }); }
  function paintOn(){
    var list = soonest(city).slice(0, 4), name = CITY[city][0];
    $('onTitle').textContent = L.t('x.on', { C:name });
    $('onAll').textContent = L.t('x.all', { C:name }); $('onAll').href = '/app/?city=' + city; $('onMap').href = '/app/?view=map&city=' + city;
    $('onGrid').innerHTML = list.map(function(e){ var c = cap(e);
      return '<a class="onc" data-type="'+esc(e.type)+'" href="/app/?city='+city+'&amp;e='+encodeURIComponent(e.id)+'"><span class="cap"><b>'+esc(c[0])+'</b><span>'+esc(c[1])+'</span></span><span class="bd"><h3>'+esc(e.title)+'</h3><p>'+esc(e.where)+'</p></span></a>'; }).join('') ||
      '<p>'+esc(L.t('x.none', { C:name }))+'</p>';
    if (!CALM) [].forEach.call($('onGrid').children, function(el, i){ el.animate && el.animate([{opacity:0, transform:'translateY(26px)'},{opacity:1, transform:'none'}], {duration:700, delay:i*70, easing:'cubic-bezier(.16,1,.3,1)', fill:'backwards'}); });
  }

  /* ---------- The scene ---------- */
  /* The 3D island takes over from the drawing in the cities that have one (site/island.js) */
  var ISLE = window.ISLAS_ISLAND && window.ISLAS_ISLAND($('isle'), { beside:true, lang:function(){ return L.lang; },
    free:function(){ return document.querySelector('#hero .wrap').offsetHeight - 26; },
    stops:function(id){ return soonest(id).slice(0, 6).map(function(e){ return { title:e.title, when:cap(e).filter(Boolean).join(' · '), where:e.where, href:'/app/?city=' + id + '&e=' + encodeURIComponent(e.id) }; }); },
    on:function(v){ $('hero').classList.toggle('is3d', v); } });
  function toss(){ if (CALM || (ISLE && ISLE.on)) return;
    var box = $('lToss'), f = ART.food(ART.foodOf(city)), n = 7, w = innerWidth < 900 ? innerWidth * .4 : innerWidth * .2; box.innerHTML = '';
    for (var i = 0; i < n; i++){ var d = document.createElement('div'); d.className = 'toss'; d.innerHTML = f; box.appendChild(d);
      var x = (i - (n-1)/2) / ((n-1)/2) * w, up = -(innerWidth < 900 ? 110 + (i % 3) * 30 : 240 + (i % 3) * 80), spin = (i % 2 ? 1 : -1) * 200;
      d.animate([{opacity:1, transform:'translate(0,40px) scale(.5)', easing:'cubic-bezier(.2,.7,.4,1)'},{opacity:1, transform:'translate('+x*.6+'px,'+up+'px) rotate('+spin*.6+'deg)', offset:.46, easing:'cubic-bezier(.6,0,.8,.4)'},{opacity:1, transform:'translate('+x+'px,70px) rotate('+spin+'deg)'}], {duration:1500 + (i % 3)*140, delay:160 + i*45}); }
  }
  /* What drifts down the page: snow, petals, leaves, rain, or confetti on sunny days. [class, how many, slowest seconds, colours] */
  var FALL = { holiday:['snow',40,9,['#fff']], winter:['snow',40,9,['#fff']], spring:['petal',26,10,['#F28FAD','#fff','#F9C6D5']], fall:['leaf',24,9,['#C2542C','#8A4B22','#E9862E']], rainy:['rain',46,1,['#fff']], lunar:['',22,9,['#F4C543','#fff','#D9573B']] };
  function flecks(look){ if (CALM || $('lFleck').dataset.k === look) return;
    var F = FALL[look] || ['',22,9,['#D9573B','#0F6E6A','#F2A31B','#7A4E9E','#FBF6EE','#5F9145']], fl = '', rain = look === 'rainy';
    for (var i = 0; i < F[1]; i++) fl += '<i class="fleck '+F[0]+'" style="left:'+((i*37) % 100)+'%;background:'+F[3][i % F[3].length]+';--dx:'+(rain ? -30 : (i*53) % 90 - 45)+'px;--rot:'+(rain ? 5 : 360 + (i*71) % 500)+'deg;animation-duration:'+(F[2] + (rain ? (i % 5) * .15 : (i*13) % 8))+'s;animation-delay:-'+((i*29) % 17)+'s"></i>';
    $('lFleck').innerHTML = fl; $('lFleck').dataset.k = look;
  }
  function setLand(first){
    var box = $('lLand'), old = box.lastElementChild, el = document.createElement('div');
    while (box.children.length > 1) box.removeChild(box.firstElementChild); /* quick taps: only the newest city leaves */
    el.innerHTML = ART.landmark(city); box.appendChild(el);
    if (first || CALM || !el.animate){ if (old) old.remove(); return; }
    if (old) old.animate([{transform:'none'},{transform:'translateY(115%)'}], {duration:420, easing:'cubic-bezier(.6,0,.9,.4)', fill:'forwards'}).onfinish = function(){ old.remove(); };
    el.animate([{transform:'translateY(115%) scale(1,.9)'},{transform:'translateY(-3%) scale(1,1.03)', offset:.7},{transform:'none'}], {duration:1000, delay:280, easing:'cubic-bezier(.16,1,.3,1)', fill:'backwards'});
  }
  /* The words that change with the city, in the language that's on */
  function words(){
    var n = CITY[city][0], look = ART.look(city), h = L.t('x.taste').split('{C}'), end = h[1].length < 2 ? h[1] : '', own = NATIVE[city];
    $('hello').textContent = ART.fest ? L.t('x.hol', { C:n }) : look === 'lunar' ? L.t('x.lunar', { C:n }) : CITY[city][1];
    $('heroPre').textContent = h[0]; $('heroCity').textContent = n + end; $('heroPost').textContent = end ? '' : h[1];
    $('heroGo').textContent = L.t('x.go', { C:n });
    $('local').hidden = !own || own[0] === L.lang; if (own){ $('localBtn').textContent = own[1]; $('localBtn').lang = own[0]; $('localBtn').setAttribute('aria-label', own[1] + ' (' + own[2] + ')'); }
  }
  $('localBtn').onclick = function(){ if (NATIVE[city]) window.ISLAS_SETLANG(NATIVE[city][0]); };
  function frame(){ var fr = $('appFrame'), u = '/app/?city=' + city + '&lang=' + L.lang; if (fr && fr.getAttribute('src') !== u) fr.src = u; }
  function howMany(id){ var n = inCity(id).length; return n === 1 && L.lang === 'en' ? L.t('x.one') : L.t('x.n', { N:n }); }
  function counts(){ [].forEach.call($('track').children, function(b){ b.lastElementChild.textContent = howMany(b.dataset.c); }); }
  window.ISLAS_REPAINT = function(){ words(); paintOn(); counts(); moreText(); paintNations(); find(); if (MAP) MAP.repaint(); if (ISLE) ISLE.repaint(); frame(); size(); };
  function setCity(id, first){
    if (!CITY[id] || (id === city && !first)) return;
    city = id; window.ISLAS_CITY = id;
    if (!first) try { localStorage.setItem('im_city', id); } catch(e){}
    document.documentElement.style.setProperty('--sky', ART.sky(id));
    words(); $('heroGo').href = '/app/?city=' + id;
    $('heroGift').hidden = !ART.fest || !inCity(id).length; $('heroGift').href = '/app/?gift=1&city=' + id; /* December 1 to January 7 */
    var look = ART.look(id); $('lBunting').innerHTML = ART.bunting(id); $('lSun').innerHTML = ART.sun(id); flecks(look === 'holiday' && !ART.snow(id) ? 'lunar' : look);
    setLand(first); $('lStalls').innerHTML = ART.stalls(id);
    if (!first && !CALM && $('heroCity').animate) $('heroCity').animate([{opacity:0, transform:'translateY(.45em)', filter:'blur(6px)'},{opacity:1, transform:'none', filter:'none'}], {duration:800, easing:'cubic-bezier(.16,1,.3,1)'});
    toss(); paintOn();
    var row = $('pickrow'); [].forEach.call(row.children, function(b){ var on = b.dataset.c === id; b.setAttribute('aria-pressed', on); if (on) row.scrollLeft = b.offsetLeft - row.offsetLeft - (row.clientWidth - b.offsetWidth)/2; });
    frame(); if (ISLE && !first) ISLE.set(id);
  }
  $('pickrow').innerHTML = IDS.map(function(id){ return '<button type="button" class="pick" data-c="'+id+'">'+ART.food(ART.foodOf(id))+esc(CITY[id][0])+'</button>'; }).join('');
  $('pickrow').addEventListener('click', function(e){ var b = e.target.closest('[data-c]'); if (b) setCity(b.dataset.c); });
  function step(n){ setCity(IDS[(IDS.indexOf(city) + n + IDS.length) % IDS.length]); }
  $('cityPrev').onclick = function(){ step(-1); }; $('cityNext').onclick = function(){ step(1); };
  /* Type a city or country: the row shows only what fits, Enter opens the first */
  function norm(x){ return String(x || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9\u0080-\uffff]+/g, ''); }
  function country(k, l){ if (!k) return ''; try { return new Intl.DisplayNames([(l || L.lang) === 'tl' ? 'fil' : l || L.lang], { type:'region' }).of(k); } catch(e){ return ''; } }
  function fits(q){ var n = norm(q), a = [], b = []; if (!n) return IDS;
    IDS.forEach(function(id){ var c = CITY[id], keys = [c[0], country(c[2]), country(c[2], 'en'), { US:'USA America', GB:'UK', AE:'UAE Emirates' }[c[2]] || '', c[5] || ''], w = keys.concat(keys.join(' ').split(' ')).map(norm);
      if (w.some(function(k){ return k.indexOf(n) === 0; })) a.push(id); else if (w.some(function(k){ return k.indexOf(n) > 0; })) b.push(id); });
    return a.concat(b); }
  function find(){ var q = $('findIn').value.trim(), hit = fits(q); [].forEach.call($('pickrow').children, function(b){ b.hidden = hit.indexOf(b.dataset.c) < 0; }); if (q) $('pickrow').scrollLeft = 0;
    $('findNo').textContent = hit.length ? '' : L.t('x.nocity', { X:q }); return hit; }
  $('findIn').addEventListener('input', find);
  $('find').addEventListener('submit', function(e){ e.preventDefault(); if (!$('findIn').value.trim()) return; var hit = find(); if (hit.length){ $('findIn').value = ''; find(); $('findIn').blur(); setCity(hit[0]); } });
  $('lFar').innerHTML = ART.far();
  document.querySelectorAll('[data-food]').forEach(function(el){ el.innerHTML = el.dataset.food.split(',').map(function(f){ return '<span>'+ART.food(f)+'</span>'; }).join(''); });

  /* ---------- Smooth scrolling ---------- */
  var lenis = null;
  if (!CALM && window.Lenis){ lenis = new window.Lenis({ autoRaf:true, lerp:.1, anchors:{ offset:-76 } }); }
  function go(y){ if (lenis) lenis.scrollTo(y, { duration:1.3 }); else window.scrollTo(0, y); }

  /* ---------- Travel: cities slide past while the page is held ---------- */
  $('track').innerHTML = IDS.map(function(id){ return '<button type="button" class="tcard" data-c="'+id+'">'+ART.card(id)+'<b>'+esc(CITY[id][0])+'</b><small></small></button>'; }).join('');
  $('track').addEventListener('click', function(e){ var b = e.target.closest('[data-c]'); if (!b) return; go(0); setTimeout(function(){ setCity(b.dataset.c); }, CALM ? 0 : 900); });
  $('stampPic').innerHTML = ['toronto','newyork','paris'].map(function(id){ return '<i>'+ART.card(id)+'</i>'; }).join('');
  /* Phones: a few cities first, the rest behind one button */
  var more = $('moreCities');
  function moreText(){ more.textContent = $('track').classList.contains('all') ? L.t('x.few') : L.t('x.cities', { N:IDS.length }); more.setAttribute('aria-expanded', $('track').classList.contains('all')); }
  more.onclick = function(){ var open = $('track').classList.toggle('all'); moreText(); if (lenis) lenis.resize(); if (!open) go($('travel').offsetTop); };
  moreText(); counts();
  var travel = $('travel'), track = $('track'), dist = 0;
  /* Country buttons filter the pictures and zoom the map. "Top cities" slides past one city per country, plus the rest behind the button on phones. */
  var CCS = IDS.map(function(id){ return CITY[id][2]; }), NATIONS = CCS.filter(function(k, i){ return k && CCS.indexOf(k) === i && CCS.lastIndexOf(k) !== i; }), nation = '', MAP = null, mapOn = false;
  function first(k){ return IDS[CCS.indexOf(k)]; }
  function paintNations(){ $('findIn').placeholder = L.t('x.find'); $('findIn').setAttribute('aria-label', L.t('x.find'));
    $('nations').innerHTML = '<button type="button" class="pick" data-n="" style="padding-inline:18px" aria-pressed="'+!nation+'">'+esc(L.t('x.top'))+'</button>'+NATIONS.map(function(k){ return '<button type="button" class="pick" data-n="'+k+'" aria-pressed="'+(nation === k)+'">'+ART.food(ART.foodOf(first(k)))+esc(country(k))+'</button>'; }).join(''); }
  function filter(){ track.classList.toggle('one', !!nation); more.hidden = !!nation;
    [].forEach.call(track.children, function(b){ var c = CITY[b.dataset.c]; b.hidden = !!nation && c[2] !== nation; b.classList.toggle('extra', !nation && !!c[2] && first(c[2]) !== b.dataset.c); }); }
  $('nations').addEventListener('click', function(e){ var b = e.target.closest('button'), x = this.scrollLeft; if (!b) return; nation = b.dataset.n; paintNations(); this.scrollLeft = x; this.querySelector('[data-n="'+nation+'"]').focus({ preventScroll:true }); filter(); if (MAP) MAP.focus(nation); size(); if (lenis) lenis.resize(); if (!mapOn && travel.getBoundingClientRect().top < -80) go(top()); });
  function top(){ return travel.offsetTop - (mapOn || innerWidth <= 760 ? 34 : 0); }
  function setMap(on){ mapOn = on; $('asMap').setAttribute('aria-pressed', on); $('asPics').setAttribute('aria-pressed', !on); travel.classList.toggle('onmap', on); $('mapWrap').hidden = !on; size(); if (lenis) lenis.resize();
    if (travel.getBoundingClientRect().top < -80) go(top());
    if (!on) return; if (MAP){ MAP.focus(nation, true); MAP.shown(); return; }
    MAP = window.ISLAS_MAP($('cityMap'), { cities:IDS.map(function(id){ var c = CITY[id]; return { id:id, name:c[0], cc:c[2], lat:c[3], lon:c[4] }; }), country:country, count:howMany, button:function(c){ return L.t('x.go', { C:c.name }); }, pick:function(id){ go(0); setTimeout(function(){ setCity(id); }, CALM ? 0 : 900); } });
    MAP.focus(nation, true); MAP.ready.catch(function(){ MAP = null; setMap(false); $('mapNo').textContent = L.t('x.maperr'); }); }
  $('asMap').onclick = function(){ $('mapNo').textContent = ''; setMap(true); }; $('asPics').onclick = function(){ setMap(false); };
  paintNations(); filter();
  function size(){ if (CALM){ travel.classList.add('flat'); return; } dist = Math.max(0, track.scrollWidth - innerWidth); travel.style.height = 'calc(100vh + ' + Math.round(dist * .8) + 'px)'; paint(); }
  $('track').addEventListener('focusin', function(e){ /* keyboard: bring the focused city into view */
    var b = e.target.closest('.tcard'); if (!b || CALM || !b.matches(':focus-visible')) return; track.parentNode.scrollLeft = 0; travel.firstElementChild.scrollLeft = 0;
    var k = Math.min(1, Math.max(0, (b.offsetLeft - innerWidth/2 + b.offsetWidth/2) / dist)); go(travel.offsetTop + k * (travel.offsetHeight - innerHeight)); });

  /* ---------- Depth in the hero ---------- */
  var layers = [].slice.call(document.querySelectorAll('[data-depth]')), hero = $('hero');
  function paint(){
    if (CALM) return; var y = window.scrollY;
    if (y < hero.offsetHeight + 80) layers.forEach(function(el){ el.style.transform = 'translate3d(0,' + (y * el.dataset.depth).toFixed(1) + 'px,0)'; });
    var t = travel.getBoundingClientRect(), run = t.height - innerHeight;
    if (t.top < innerHeight && t.bottom > 0) track.style.transform = 'translate3d(' + (-dist * Math.min(1, Math.max(0, -t.top / run))).toFixed(1) + 'px,0,0)';
  }
  addEventListener('scroll', paint, { passive:true }); addEventListener('resize', size); addEventListener('load', size);

  /* ---------- Sections rise as they arrive ---------- */
  var rise = document.querySelectorAll('[data-rise]');
  if ('IntersectionObserver' in window){ var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin:'0px 0px -12% 0px' }); rise.forEach(function(el){ io.observe(el); }); }
  else rise.forEach(function(el){ el.classList.add('in'); });

  /* "Join as ..." picks that role in the form */
  document.querySelectorAll('[data-role]').forEach(function(a){ a.addEventListener('click', function(){ var r = $('role-' + a.dataset.role); if (r){ r.checked = true; r.dispatchEvent(new Event('change')); } }); });

  setCity(city, true); size();
  /* The page first, the island after: it waits until everything else has loaded */
  function isle(){ if (ISLE) (window.requestIdleCallback || setTimeout)(function(){ ISLE.set(city); }, { timeout:1500 }); }
  if (document.readyState === 'complete') isle(); else addEventListener('load', isle);
})();
