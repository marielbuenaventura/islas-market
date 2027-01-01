/* Event plan for organizers (Market desk, test version): a dated checklist, vendors, artists, suppliers, guests and press.
   Messages open in the organizer's own email or text app. Nothing is sent from here.
   City rules are for Toronto, read on toronto.ca on December 31, 2026. Recheck them each season. */
window.ISLAS_PLAN = function(h){
  var esc = h.esc, F = window.ISLAS_FLOOR, $ = function(id){ return document.getElementById(id); }, f = null, chain = Promise.resolve();
  var TOPICS = 'https://www.toronto.ca/business-economy/industry-sector-support/events/topic-areas/', FOOD = 'https://www.toronto.ca/community-people/health-wellness-care/health-programs-advice/food-safety/food-safety-at-special-events/', ROAD = 'https://www.toronto.ca/services-payments/streets-parking-transportation/street-events/temporary-street-closure-permit', PARK = 'https://www.toronto.ca/services-payments/venues-facilities-bookings/booking-park-recreation-facilities/special-events-permit-booking/';
  var TABS = { next:'Next', press:'Marketing', site:'Permits', vendors:'Vendors', artists:'Artists', suppliers:'Suppliers', guests:'Guests' };
  var ASK = { park:'In a city park', sound:'Amplified sound or music', tents:'Tents over 60 m² in total', power:'Temporary power', alcohol:'Alcohol', flame:'Fireworks or open fire' };
  var ROADS = [['0','No road closure'],['56','Local road'],['84','Collector road'],['112','Arterial road']];
  /* [key, tab, what to do, days before, Toronto page (insurance and police dates are ours), shown only when this is ticked] */
  var TASKS = [
    ['site','site','Secure the site, in writing',120], ['road','site','Apply for the street closure',0,ROAD,'road'], ['park','site','Apply for the park permit',56,PARK,'park'],
    ['insurance','site','Get event insurance (the City asks for at least $2 million)',70,TOPICS], ['sound','site','Ask for the noise exemption',60,TOPICS,'sound'],
    ['emergency','site','Send the emergency action plan, if your permit asks for one',56,TOPICS], ['power','site','Book the electrical inspection',56,TOPICS,'power'],
    ['tents','site','Apply for the tent building permit',42,TOPICS,'tents'], ['health','site','Tell Toronto Public Health about your event',42,FOOD],
    ['firstaid','site','Ask Toronto Paramedic Services about first aid',30,TOPICS], ['fire','site','Ask Toronto Fire Services what they need from you',45],
    ['flame','site','Apply for the fire permit',30,TOPICS,'flame'], ['alcohol','site','Apply for the alcohol permit and the City\'s sign-off',60,TOPICS,'alcohol'], ['police','site','Talk to Toronto Police about security',28,TOPICS],
    ['v_pack','vendors','Send vendors their health form and insurance request',45], ['v_due','vendors','Collect every form, insurance paper and payment',14], ['v_how','vendors','Send booth numbers and setup instructions',7],
    ['a_ask','artists','Invite artists',60], ['a_yes','artists','Get every artist to confirm',28], ['a_line','artists','Publish the final line-up',14],
    ['s_ask','suppliers','Ask suppliers for quotes',45], ['s_yes','suppliers','Confirm every supplier',21], ['s_how','suppliers','Send setup and teardown instructions',7], ['s_last','suppliers','Check every supplier once more',1],
    ['g_open','guests','Open RSVP or tickets',42], ['g_push','guests','Check the numbers and push again',10], ['g_tell','guests','Tell vendors and suppliers how many to expect',3],
    ['p_list','press','List news, journalists, bloggers and creators',56], ['p_pitch','press','Send your pitch',42], ['p_follow','press','Follow up with anyone quiet',28], ['p_invite','press','Invite them to come on the day',10], ['p_thanks','press','Thank them and share photos',-2]
  ];
  var PEOPLE = {
    artists:{ one:'artist', ph:'e.g. Kulintang Trio', extra:'Set time or need', exph:'e.g. 7 PM, two mics', states:['To invite','Invited','Confirmed','In the line-up','Said no'], good:[2,3] },
    suppliers:{ one:'supplier', ph:'e.g. Green Tent Co.', extra:'What they bring', exph:'e.g. 20 tents, 40 tables', states:['To ask','Asked','Confirmed','Has instructions','Said no'], good:[2,3] },
    press:{ one:'contact', ph:'e.g. Alex, food writer', extra:'Where they publish', exph:'e.g. City food blog', states:['To pitch','Pitched','Followed up','Covering it','Said no'], good:[3] }
  };
  var PAPERS = { health:'Health form', insurance:'Insurance', paid:'Payment' };
  var SETUP = 'Arrive between 8 and 10 AM at the main gate.\nFind your booth number and check in with us first.\nWeigh down every leg of your tent.\nMove your car out before 10:30 AM.', DOWN = 'Please stay open until closing time.\nPack up your stall before you bring your car in.\nTake all your garbage, oil and grey water with you.\nCheck out with us before you leave.';

  function date(s){ var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function nice(d){ return new Intl.DateTimeFormat('en-CA', { weekday:'short', month:'short', day:'numeric', year: d.getFullYear() === h.today().getFullYear() ? undefined : 'numeric' }).format(d); }
  function tasks(){
    var t0 = h.today(), TO = f.city === 'toronto';
    return TASKS.filter(function(t){ return !t[5] || (t[5] === 'road' ? +f.data.road : f.data.has[t[5]]); }).map(function(t){
      var n = t[0] === 'road' ? +f.data.road : t[3], d = date(f.starts); d.setDate(d.getDate() - n);
      var name = TO ? t[2] : t[2].replace(' (the City asks for at least $2 million)', '').replace('Toronto Public Health', 'the health department').replace('Toronto Paramedic Services', 'the ambulance service').replace('Toronto Fire Services', 'the fire department').replace('Toronto Police', 'the police');
      return { k:t[0], tab:t[1], name:name, due:d, done:!!f.data.done[t[0]], left:Math.round((d - t0) / 864e5), url:TO ? t[4] : '', city:TO && !!t[4] && t[0] !== 'insurance' && t[0] !== 'police' };
    }).sort(function(a, b){ return a.due - b.due; });
  }
  function row(t){
    var when = t.done ? 'Done' : t.left < 0 ? 'Was due ' + nice(t.due) + '. Do it now' : t.left === 0 ? 'Today' : 'By ' + nice(t.due);
    return '<label class="tk' + (t.done ? ' ok' : t.left < 0 ? ' late' : '') + '"><input type="checkbox" data-task="' + t.k + '"' + (t.done ? ' checked' : '') + '><span><b>' + esc(t.name) + '</b><small>' + esc(when) + (t.city ? ' · City timing' : '') + '</small></span></label>' +
      (t.url && !t.done ? '<a class="tkgo" href="' + t.url + '" target="_blank" rel="noopener">Open the City page<span class="vh"> for ' + esc(t.name) + '</span></a>' : '');
  }
  function list(tab){ var a = tasks().filter(function(t){ return t.tab === tab; }); return '<div class="card tks">' + a.filter(function(t){ return !t.done; }).concat(a.filter(function(t){ return t.done; })).map(row).join('') + '</div>'; }
  function missing(a){ var m = Object.keys(PAPERS).filter(function(k){ return !a.ready[k]; }).map(function(k){ return PAPERS[k].toLowerCase(); }); if (!a.booth) m.push('booth'); return m; }
  function isMail(c){ return /^[^\s@,;?&]+@[^\s@,;?&]+\.[^\s@,;?&]+$/.test(c); }
  function link(c, subject, body){
    var tel = c.replace(/[^\d+]/g, '');
    return isMail(c) ? 'mailto:' + encodeURIComponent(c).replace('%40', '@') + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body) : tel.replace('+', '').length >= 7 && !/[a-z]{3}/i.test(c) ? 'sms:' + tel + '?&body=' + encodeURIComponent(body) : '';
  }
  function writeBtn(c, subject, body, label){ var u = link(c, subject, body); return u ? '<a class="cta line" href="' + esc(u) + '">' + label + '</a>' : '<button type="button" class="cta line" data-copy="' + esc(body) + '">Copy the message</button>'; }
  function when(){ return nice(date(f.starts)) + ' at ' + f.place; }
  function rsvp(){ return f.data.rsvp ? '\n\nRSVP or tickets: ' + f.data.rsvp : ''; }

  function toVendor(a){
    var m = missing(a), need = [];
    if (!a.ready.health) need.push('- Your health form, if you serve food' + (f.city === 'toronto' ? ' (guide: ' + FOOD + ')' : ''));
    if (!a.ready.insurance) need.push('- Your proof of insurance');
    if (!a.ready.paid) need.push('- Your stall payment' + (a.booth ? ' of ' + F.money(a.booth_price, a.booth_currency) : ''));
    if (!a.booth) need.push('- Your booth. Pick it in the Islas Market app');
    return 'Hi ' + a.name + ',\n\n' + (m.length ? 'We\'re getting ready for ' + f.title + ', ' + when() + '. We still need from you:\n' + need.join('\n') : 'You\'re all set for ' + f.title + ', ' + when() + '.') +
      (a.booth ? '\n\nYour booth: ' + F.label(a.booth) : '') + (m.length ? '' : (f.notes.setup ? '\n\nSetup:\n' + f.notes.setup : '') + (f.notes.teardown ? '\n\nTeardown:\n' + f.notes.teardown : '')) + '\n\nThank you!\n' + f.org;
  }
  function toPerson(tab, p){
    var hi = 'Hi ' + p.name + ',\n\n', bye = '\n\nThank you!\n' + f.org, where = f.title + ', ' + when();
    if (tab === 'artists') return hi + (p.s >= 2 ? 'You\'re confirmed for ' + where + '.' + (p.x ? '\nYour slot and needs: ' + p.x : '') + '\n\nPlease reply to say this is right.' : p.s === 1 ? 'Just checking in about ' + where + '. Can you confirm you\'re joining us?' : 'We\'d love to have you perform at ' + where + '.' + (p.x ? '\nWhat we have in mind: ' + p.x : '') + '\n\nAre you free, and what would you need from us?') + bye;
    if (tab === 'suppliers') return hi + (p.s >= 2 ? 'Here is the plan for ' + where + '.' + (p.x ? '\nYou\'re bringing: ' + p.x : '') + (f.notes.setup ? '\n\nSetup:\n' + f.notes.setup : '') + (f.notes.teardown ? '\n\nTeardown:\n' + f.notes.teardown : '') + (f.notes.guests ? '\n\nGuests expected: ' + f.notes.guests : '') + '\n\nPlease reply to confirm.' : 'Could you send us a quote for ' + where + '?' + (p.x ? '\nWe need: ' + p.x : '') + '\n\nPlease include setup and teardown.') + bye;
    var hook = f.data.hook ? '\n\n' + f.data.hook : '', joined = f.apps.slice(0, 4).map(function(a){ return a.name; });
    var body = p.s === 0 ? f.title + ' is coming to ' + f.place + ' on ' + nice(date(f.starts)) + '.' + hook + (joined.length ? '\n\nSome of who you\'ll find there: ' + joined.join(', ') + '.' : '') + '\n\nWould you like to cover it? I can set up interviews with the makers, send photos, or save you a spot on the day.'
      : p.s === 3 ? 'Thank you for covering ' + f.title + '. You\'re welcome to come on ' + nice(date(f.starts)) + ' at ' + f.place + '. Tell me when you\'ll arrive and I\'ll meet you at the entrance.'
      : 'A quick follow-up on ' + f.title + ', ' + when() + '.' + hook + '\n\nCan I send you photos or set up an interview?';
    return hi + body + rsvp() + bye + (p.s < 3 ? '\n\nNot for you? Just say so and I won\'t write again.' : '');
  }

  function people(tab){
    var P = PEOPLE[tab], a = f.data[tab], good = a.filter(function(p){ return P.good.indexOf(p.s) >= 0; }).length;
    return (a.length ? '<p><b>' + good + ' of ' + a.length + '</b> ' + (tab === 'press' ? 'covering it' : 'confirmed') + '</p>' : '') +
      a.map(function(p, i){ return '<div class="card"><b class="big1">' + esc(p.name) + '</b>' + (p.x ? '<span>' + esc(p.x) + '</span>' : '') + '<span class="mail">' + esc(p.c) + '</span>' +
        '<label class="st">Where are we?<select data-state="' + i + '">' + P.states.map(function(s, n){ return '<option value="' + n + '"' + (n === p.s ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></label>' +
        (p.s === 4 ? '' : writeBtn(p.c, f.title, toPerson(tab, p), tab === 'press' ? ['Write the pitch','Write a follow-up','Write a follow-up','Invite them'][p.s] : ['Write the invitation','Write a reminder','Write the details','Write the details'][p.s].replace('the invitation', tab === 'suppliers' ? 'the quote request' : 'the invitation'))) +
        '<button type="button" class="ghost" data-gone="' + i + '">Remove</button></div>'; }).join('') +
      '<form class="card form" id="plF" novalidate><h3>Add ' + (/^a/.test(P.one) ? 'an ' : 'a ') + P.one + '</h3><label>Name<input type="text" name="name" maxlength="80" placeholder="' + P.ph + '" required></label><label>Email or phone<input type="text" name="c" maxlength="120" required></label><label>' + P.extra + '<input type="text" name="x" maxlength="200" placeholder="' + P.exph + '"></label><p class="err" role="alert"></p><button class="big" type="submit">Add</button></form>';
  }

  var DRAW = {
    next:function(){
      var T = tasks(), open = T.filter(function(t){ return !t.done; }), late = open.filter(function(t){ return t.left < 0; }).length, ready = f.apps.filter(function(a){ return !missing(a).length; }).length;
      return '<p>' + (late ? '<b>' + late + (late === 1 ? ' thing is' : ' things are') + ' late.</b> ' : open.length ? 'You\'re on time. ' : 'Everything is done! ') + (T.length - open.length) + ' of ' + T.length + ' done.</p>' +
        (open.length ? '<div class="card tks"><h3>Do these next</h3>' + open.slice(0, 3).map(row).join('') + '</div>' : '') +
        '<div class="card"><h3>At a glance</h3><span>' + [[ready, f.apps.length, 'vendors ready'], [count('artists'), f.data.artists.length, 'artists confirmed'], [count('suppliers'), f.data.suppliers.length, 'suppliers confirmed'], [count('press'), f.data.press.length, 'press covering it']].map(function(x){ return '<b>' + x[0] + ' of ' + x[1] + '</b> ' + x[2]; }).join('<br>') + '<br><b>' + (f.notes.guests || 0) + '</b> guests signed up' + (f.data.goal ? ', goal ' + f.data.goal : '') + '</span></div>' +
        '<div class="card form"><h3>About your event</h3><small>We only show the permits that fit.</small><label>Closing a road?<select id="plRoad">' + ROADS.map(function(r){ return '<option value="' + r[0] + '"' + (String(f.data.road) === r[0] ? ' selected' : '') + '>' + r[1] + '</option>'; }).join('') + '</select></label>' +
          Object.keys(ASK).map(function(k){ return '<label class="flopen"><input type="checkbox" data-has="' + k + '"' + (f.data.has[k] ? ' checked' : '') + '> ' + ASK[k] + '</label>'; }).join('') + '</div>';
    },
    site:function(){ return list('site') + '<p class="fine" style="margin:0">' + (f.city === 'toronto' ? '"City timing" comes from toronto.ca, read December 31, 2026. Other dates are our suggestion. Always confirm with the City.' : 'These dates are our suggestion. Your city sets its own, so call them early.') + '</p>'; },
    vendors:function(){
      return list('vendors') + (f.apps.length ? f.apps.map(function(a, i){ var m = missing(a); return '<div class="card">' + (m.length ? '<span class="tag sample">Needs ' + m.length + '</span>' : '<span class="tag pub">Ready</span>') + '<b class="big1">' + esc(a.name) + '</b><span>' + (a.booth ? 'Booth ' + F.label(a.booth) + ' · ' + F.money(a.booth_price, a.booth_currency) : 'No booth picked yet') + '</span><div class="fltools" role="group" aria-label="Received from ' + esc(a.name) + '">' +
          Object.keys(PAPERS).map(function(k){ return '<button type="button" class="chip" data-paper="' + k + '" data-i="' + i + '" aria-pressed="' + !!a.ready[k] + '">' + (a.ready[k] ? '✓ ' : '') + PAPERS[k] + '</button>'; }).join('') + '</div>' + writeBtn(a.contact, f.title, toVendor(a), m.length ? 'Write a reminder' : 'Send booth and instructions') + '</div>'; }).join('') + '<small>Tap when you have it. No food, no health form: tap it too.</small>' : '<div class="none"><p>No vendors yet.</p><span>They show here once you say yes to them.</span></div>') + notes(true);
    },
    artists:function(){ return list('artists') + people('artists'); },
    suppliers:function(){ return list('suppliers') + people('suppliers') + notes(false); },
    guests:function(){
      var n = f.notes.guests || 0, g = f.data.goal;
      return list('guests') + '<form class="card form" id="plG" novalidate><h3>How many are coming?</h3>' + (g ? '<div class="bar" role="img" aria-label="' + n + ' of ' + g + '"><i style="width:' + Math.min(100, n / g * 100) + '%"></i></div><b>' + n + ' of ' + g + '</b>' : '') +
        '<label>RSVP or ticket page<input type="url" name="rsvp" maxlength="300" placeholder="https://" value="' + esc(f.data.rsvp || '') + '"></label><label>Signed up so far<input type="number" name="guests" min="0" max="1000000" inputmode="numeric" value="' + (f.notes.guests === null ? '' : f.notes.guests) + '"></label><label>Your goal<input type="number" name="goal" min="1" max="1000000" inputmode="numeric" value="' + (g || '') + '"></label><small>Vendors who are joining see the number signed up, so they know how much to make.</small><p class="err" role="alert"></p><button class="big" type="submit">Save</button></form>';
    },
    press:function(){ return '<form class="card form" id="plH" novalidate><h3>Your story</h3><label>Why should people care?<textarea name="hook" rows="3" maxlength="500" placeholder="e.g. 24 home cooks, one night, and the biggest halo-halo in the city">' + esc(f.data.hook || '') + '</textarea></label><small>It goes into every pitch below.</small><button class="big" type="submit">Save my story</button></form>' + list('press') + people('press'); }
  };
  function count(tab){ return f.data[tab].filter(function(p){ return PEOPLE[tab].good.indexOf(p.s) >= 0; }).length; }
  function notes(v){ var d = f.notes.setup === null && f.notes.teardown === null; return '<form class="card form" id="plN" novalidate><h3>Setup and teardown</h3>' + (d ? '<small>Here is a start. Change it to fit your site, then save.</small>' : '') + '<label>Setup<textarea name="setup" rows="5" maxlength="1000">' + esc(d ? SETUP : f.notes.setup || '') + '</textarea></label><label>Teardown<textarea name="teardown" rows="5" maxlength="1000">' + esc(d ? DOWN : f.notes.teardown || '') + '</textarea></label><small>' + (v ? 'Joining vendors see this in their app.' : 'The same instructions go to vendors and suppliers.') + '</small><button class="big" type="submit">Save instructions</button></form>'; }

  /* Saves go one after another, so a slow one can't undo a newer one */
  function send(job, done){ chain = chain.then(job).then(h.check).then(function(){ if (done) h.toast(done); return true; }, function(){ h.toast('That didn\'t save. Check your connection and try again.'); return false; }); return chain; }
  function save(done){ var id = f.id, d = JSON.parse(JSON.stringify(f.data)); return send(function(){ return h.sb().from('event_plans').upsert({ call_id:id, data:d }); }, done); }
  function saveNotes(done){ var n = Object.assign({ call_id:f.id }, f.notes); return send(function(){ return h.sb().from('event_notes').upsert(n); }, done); }

  function paint(put, focus){
    var bar = $('v-desk').querySelector('.pltabs'), sx = bar ? bar.scrollLeft : 0;
    if (!put('<p><b>' + esc(f.title) + '</b><br>' + esc(when()) + '</p><div class="chips pltabs" role="group" aria-label="Parts of your plan">' + Object.keys(TABS).map(function(k){ return '<button type="button" class="chip" data-tab2="' + k + '" aria-pressed="' + (k === f.tab) + '">' + TABS[k] + '</button>'; }).join('') + '</div>' + DRAW[f.tab]() + '<button type="button" class="ghost" id="plBack">Back to my calls</button>')) return;
    bar = $('v-desk').querySelector('.pltabs'); bar.scrollLeft = sx;
    function again(sel){ paint(put, sel); }
    if (focus){ var x = $('v-desk').querySelector(focus); if (x) x.focus({ preventScroll:true }); }
    $('plBack').onclick = function(){ f = null; h.back(); };
    h.each('[data-tab2]', function(b){ f.tab = b.dataset.tab2; f.again = null; again('[data-tab2="' + f.tab + '"]'); $('v-desk').querySelector('[data-tab2="' + f.tab + '"]').scrollIntoView({ block:'nearest', inline:'center' }); });
    h.each('[data-task]', function(b){ var k = b.dataset.task; if (b.checked) f.data.done[k] = 1; else delete f.data.done[k]; save(); again('[data-task="' + k + '"]'); });
    h.each('[data-has]', function(b){ var k = b.dataset.has; if (b.checked) f.data.has[k] = 1; else delete f.data.has[k]; save(); again('[data-has="' + k + '"]'); });
    if ($('plRoad')) $('plRoad').onchange = function(){ f.data.road = +this.value; save(); again('#plRoad'); };
    h.each('[data-copy]', function(b){ navigator.clipboard.writeText(b.dataset.copy).then(function(){ h.toast('Copied'); }, function(){ h.toast('Copying is blocked on this phone.'); }); });
    h.each('[data-paper]', function(b){ var a = f.apps[+b.dataset.i], k = b.dataset.paper, was = a.ready, r = Object.assign({}, was), mine = f; if (r[k]) delete r[k]; else r[k] = true;
      a.ready = r; send(function(){ return h.sb().from('applications').update({ ready:r }).eq('id', a.id); }).then(function(ok){ if (!ok){ a.ready = was; if (f === mine && f.tab === 'vendors') again(); } }); again('[data-paper="' + k + '"][data-i="' + b.dataset.i + '"]'); });
    $('v-desk').querySelectorAll('[data-state]').forEach(function(s){ s.onchange = function(){ f.data[f.tab][+s.dataset.state].s = +s.value; save(); again('[data-state="' + s.dataset.state + '"]'); }; });
    h.each('[data-gone]', function(b){ if (!b.dataset.sure){ b.dataset.sure = 1; b.textContent = 'Remove for good? Tap again.'; return; } f.data[f.tab].splice(+b.dataset.gone, 1); save('Removed'); again(); });
    on('plF', function(e, err){ var n = e.name.value.trim(), c = e.c.value.trim(); if (!n || !c){ err.textContent = 'Add a name and how to reach them.'; (n ? e.c : e.name).focus(); return; }
      if (f.data[f.tab].length >= 200){ err.textContent = 'That\'s the most one list can hold.'; return; }
      f.data[f.tab].push({ name:n, c:c, x:e.x.value.trim(), s:0 }); save('Added'); again('#plF [name=name]'); });
    on('plN', function(e){ f.notes.setup = e.setup.value.trim(); f.notes.teardown = e.teardown.value.trim(); saveNotes('Saved'); again(); });
    on('plH', function(e){ f.data.hook = e.hook.value.trim(); save('Saved'); again(); });
    on('plG', function(e, err){ var u = e.rsvp.value.trim(); if ((u && !/^https?:\/\/\S+\.\S+$/.test(u)) || !e.guests.checkValidity() || !e.goal.checkValidity()){ err.textContent = 'Use a full link (https://) and whole numbers.'; return; }
      f.data.rsvp = u; f.data.goal = e.goal.value ? +e.goal.value : null; f.notes.guests = e.guests.value === '' ? null : +e.guests.value; save(); saveNotes('Saved'); again(); });
  }
  function on(id, fn){ var x = $(id); if (x) x.onsubmit = function(ev){ ev.preventDefault(); fn(x.elements, x.querySelector('.err')); }; }

  return {
    open:function(call, org){ f = { id:call.id, title:call.title, place:call.place, city:call.city, starts:call.starts, org:org, tab:'next' }; },
    /* Drawn from memory once loaded, so typing and ticks are never lost to a screen refresh */
    draw:function(put){
      var me = f; if (!me){ h.back(); return; }
      if (me.data){ var a = document.activeElement; if (!(a && a.closest && a.closest('#v-desk form'))) paint(put); return; }
      var sb = h.sb();
      return Promise.all([sb.from('event_plans').select('data').eq('call_id', me.id).maybeSingle().then(h.check), sb.from('event_notes').select('setup,teardown,guests').eq('call_id', me.id).maybeSingle().then(h.check),
        sb.from('applications').select('id,name,contact,ready,booth,booth_price,booth_currency').eq('call_id', me.id).eq('answer', 'yes').order('name').then(h.check)]).then(function(r){
        if (f !== me) return;
        me.data = Object.assign({ done:{}, has:{ sound:1 }, road:0, artists:[], suppliers:[], press:[] }, r[0] ? r[0].data : {});
        me.notes = r[1] || { setup:null, teardown:null, guests:null }; me.apps = r[2]; paint(put);
      });
    },
    /* What a joining vendor sees on their application */
    vendorList:function(a){
      var n = a.calls && a.calls.event_notes, item = function(ok, t){ return '<span>' + (ok ? '✓ ' : '○ ') + t + (ok ? '' : ' <b>to do</b>') + '</span>'; };
      return '<div class="appl"><b>Before market day</b>' + Object.keys(PAPERS).map(function(k){ return item(a.ready[k], PAPERS[k] + (k === 'health' && !a.ready[k] ? ', if you serve food' : '')); }).join('') + (a.calls && a.calls.floor_plans ? item(a.booth, 'Booth') : '') + '<small>Send papers and payment to the organizer. They tick them off here.</small></div>' +
        (n ? (n.guests ? '<span><b>' + n.guests + '</b> guests signed up so far</span>' : '') + ['setup','teardown'].map(function(k){ return n[k] ? '<details class="appl"><summary>' + (k === 'setup' ? 'Setup' : 'Teardown') + '</summary><span style="white-space:pre-line">' + esc(n[k]) + '</span></details>' : ''; }).join('') : '');
    }
  };
};
