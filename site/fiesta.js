/* Islas Market website: the city fiesta. Drawings come from /app/art.js, events from /app/events.js (refreshed daily). */
(function(){
  var ART = window.ISLAS_ART, $ = function(id){ return document.getElementById(id); };
  if (!ART) return;
  var CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* id: [name, hello] */
  var CITY = {
    toronto:['Toronto','Hello, Toronto!'], newyork:['New York','Hello, New York!'], paris:['Paris','Bonjour, Paris!'], dubai:['Dubai','Marhaba, Dubai!'],
    tokyo:['Tokyo','Konnichiwa, Tokyo!'], singapore:['Singapore','Hello, Singapore!'], london:['London','Hello, London!'], hongkong:['Hong Kong','Nei hou, Hong Kong!'],
    mumbai:['Mumbai','Namaste, Mumbai!'], moscow:['Moscow','Privet, Moscow!'], manila:['Manila','Mabuhay, Manila!'], taipei:['Taipei','Ni hao, Taipei!'],
    kualalumpur:['Kuala Lumpur','Selamat datang, Kuala Lumpur!'], munich:['Munich','Servus, Munich!'], zurich:['Zurich','Grüezi, Zurich!'], barcelona:['Barcelona','Hola, Barcelona!'],
    milan:['Milan','Ciao, Milan!'], seoul:['Seoul','Annyeonghaseyo, Seoul!'], shanghai:['Shanghai','Ni hao, Shanghai!']
  };
  var IDS = Object.keys(CITY), city = 'toronto', OLD = { abudhabi:'dubai' };
  try { var last = localStorage.getItem('im_city'); if (CITY[last]) city = last; } catch(e){}
  var asked = new URLSearchParams(location.search).get('city'); asked = OLD[asked] || asked; if (CITY[asked]) city = asked;

  function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function day(iso){ var p = iso.split('-'); return new Date(+p[0], +p[1]-1, +p[2]); }
  var today = new Date(); today.setHours(0,0,0,0);
  var EVENTS = ((window.ISLAS_EVENTS || {}).events || []).filter(function(e){ return !(e.end && day(e.end) < today); });
  function inCity(id){ return EVENTS.filter(function(e){ return e.city === id; }); }

  /* ---------- What's on ---------- */
  var WD = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'], MO = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  function nextDate(e){ /* the next day this event is open, used to put the soonest first */
    var d = new Date(Math.max(today, e.start ? day(e.start) : today));
    if (e.weekly) for (var i = 0; i < 7 && e.weekly.indexOf(d.getDay()) < 0; i++) d.setDate(d.getDate() + 1);
    return d; }
  function cap(e){
    if (e.weekly) return e.weekly.length === 1 ? ['Every ' + WD[e.weekly[0]], ''] : ['Every week', e.weekly.map(function(d){ return WD[d].slice(0,3); }).join(', ')];
    var a = day(e.start), b = day(e.end || e.start);
    if (a <= today && b > today) return ['On now', 'until ' + b.getDate() + ' ' + MO[b.getMonth()]];
    if (+b === +today) return ['Today', a < b ? 'last day' : ''];
    return [a.getDate() + ' ' + MO[a.getMonth()], b > a ? 'to ' + b.getDate() + ' ' + MO[b.getMonth()] : '']; }
  function paintOn(){
    var list = inCity(city).filter(function(e){ return !e.sample; }).sort(function(a, b){ return nextDate(a) - nextDate(b) || (a.end || '9').localeCompare(b.end || '9'); }).slice(0, 4), name = CITY[city][0];
    $('onTitle').textContent = "What's on in " + name;
    $('onAll').textContent = 'See all ' + name + ' events'; $('onAll').href = '/app/?city=' + city;
    $('onGrid').innerHTML = list.map(function(e){ var c = cap(e);
      return '<a class="onc" data-type="'+esc(e.type)+'" href="/app/?city='+city+'&amp;e='+encodeURIComponent(e.id)+'"><span class="cap"><b>'+esc(c[0])+'</b><span>'+esc(c[1])+'</span></span><span class="bd"><h3>'+esc(e.title)+'</h3><p>'+esc(e.where)+'</p></span></a>'; }).join('') ||
      '<p>No listings in '+esc(name)+' right now. We check every day.</p>';
    if (!CALM) [].forEach.call($('onGrid').children, function(el, i){ el.animate && el.animate([{opacity:0, transform:'translateY(26px)'},{opacity:1, transform:'none'}], {duration:700, delay:i*70, easing:'cubic-bezier(.16,1,.3,1)', fill:'backwards'}); });
  }

  /* ---------- The scene ---------- */
  function toss(){ if (CALM) return;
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
  function setCity(id, first){
    if (!CITY[id] || (id === city && !first)) return;
    city = id; window.ISLAS_CITY = id;
    if (!first) try { localStorage.setItem('im_city', id); } catch(e){}
    document.documentElement.style.setProperty('--sky', ART.sky(id));
    $('hello').textContent = ART.fest ? 'Happy holidays, ' + CITY[id][0] + '!' : ART.look(id) === 'lunar' ? 'Happy Lunar New Year, ' + CITY[id][0] + '!' : CITY[id][1]; $('heroCity').textContent = CITY[id][0] + '.';
    $('heroGo').textContent = "See what's on in " + CITY[id][0]; $('heroGo').href = '/app/?city=' + id;
    $('heroGift').hidden = !ART.fest || !inCity(id).length; $('heroGift').href = '/app/?gift=1&city=' + id; /* December 1 to January 7 */
    var look = ART.look(id); $('lBunting').innerHTML = ART.bunting(id); $('lSun').innerHTML = ART.sun(id); flecks(look === 'holiday' && !ART.snow(id) ? 'lunar' : look);
    setLand(first); $('lStalls').innerHTML = ART.stalls(id);
    if (!first && !CALM && $('heroCity').animate) $('heroCity').animate([{opacity:0, transform:'translateY(.45em)', filter:'blur(6px)'},{opacity:1, transform:'none', filter:'none'}], {duration:800, easing:'cubic-bezier(.16,1,.3,1)'});
    toss(); paintOn();
    var row = $('pickrow'); [].forEach.call(row.children, function(b){ var on = b.dataset.c === id; b.setAttribute('aria-pressed', on); if (on) row.scrollLeft = b.offsetLeft - row.offsetLeft - (row.clientWidth - b.offsetWidth)/2; });
    var fr = $('appFrame'); if (fr) fr.src = '/app/?city=' + id;
  }
  $('pickrow').innerHTML = IDS.map(function(id){ return '<button type="button" class="pick" data-c="'+id+'">'+ART.food(ART.foodOf(id))+esc(CITY[id][0])+'</button>'; }).join('');
  $('pickrow').addEventListener('click', function(e){ var b = e.target.closest('[data-c]'); if (b) setCity(b.dataset.c); });
  function step(n){ setCity(IDS[(IDS.indexOf(city) + n + IDS.length) % IDS.length]); }
  $('cityPrev').onclick = function(){ step(-1); }; $('cityNext').onclick = function(){ step(1); };
  $('lFar').innerHTML = ART.far();
  document.querySelectorAll('[data-food]').forEach(function(el){ el.innerHTML = el.dataset.food.split(',').map(function(f){ return '<span>'+ART.food(f)+'</span>'; }).join(''); });

  /* ---------- Smooth scrolling ---------- */
  var lenis = null;
  if (!CALM && window.Lenis){ lenis = new window.Lenis({ autoRaf:true, lerp:.1, anchors:{ offset:-76 } }); }
  function go(y){ if (lenis) lenis.scrollTo(y, { duration:1.3 }); else window.scrollTo(0, y); }

  /* ---------- Travel: cities slide past while the page is held ---------- */
  $('track').innerHTML = IDS.map(function(id){ var n = inCity(id).length; return '<button type="button" class="tcard" data-c="'+id+'">'+ART.card(id)+'<b>'+esc(CITY[id][0])+'</b><small>'+(n === 1 ? '1 event' : n + ' events')+'</small></button>'; }).join('');
  $('track').addEventListener('click', function(e){ var b = e.target.closest('[data-c]'); if (!b) return; go(0); setTimeout(function(){ setCity(b.dataset.c); }, CALM ? 0 : 900); });
  $('stampPic').innerHTML = ['toronto','newyork','paris'].map(function(id){ return '<i>'+ART.card(id)+'</i>'; }).join('');
  /* Phones: a few cities first, the rest behind one button */
  var more = $('moreCities');
  function moreText(){ more.textContent = $('track').classList.contains('all') ? 'Show fewer cities' : 'See all ' + IDS.length + ' cities'; more.setAttribute('aria-expanded', $('track').classList.contains('all')); }
  more.onclick = function(){ var open = $('track').classList.toggle('all'); moreText(); if (lenis) lenis.resize(); if (!open) go($('travel').offsetTop); };
  moreText();
  var travel = $('travel'), track = $('track'), dist = 0;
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
})();
