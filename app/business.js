/* Market desk: stall applications, calls for vendors and quote requests.
   Needs an account, so it only shows where accounts are on. English only, like the profile forms.
   The database rules decide who sees what. Pages and calls stay hidden until Islas Market approves them. */
window.ISLAS_BUSINESS = function(app, account){
  var esc = app.esc, $ = function(id){ return document.getElementById(id); }, F = window.ISLAS_FLOOR, floor = null, screen = 'stalls', sb = null, me = null, run = 0, reviewer = false;
  if (!account.on) return { card:function(){ return ''; }, wire:function(){}, render:function(){}, shortcut:function(){ return { html:'', wire:function(){} }; } };

  var SCREENS = { stalls:['Find a stall','See who is looking for vendors. Apply in a few taps.','croissant'], organizer:['Call for vendors','Post your market, then pick who joins.','noodles'], quotes:['Get a quote','Ask suppliers, or answer requests.','boba'], review:['Review','Approve new pages and calls.','coffee'], floor:['Floor plan','Draw it, price it, pick a booth.','noodles'], plan:['Event plan','Dates, people and press in one place.','noodles'] };
  var MONEY = { CA:'CAD', US:'USD', AE:'AED', PH:'PHP' };
  var PLAN = window.ISLAS_PLAN({ esc:esc, each:each, check:check, toast:app.toast, today:function(){ var d = app.today; return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }, sb:function(){ return sb; }, back:function(){ screen = 'organizer'; app.show('desk'); } });
  var STATUS = { pending:['In review','sample'], live:['Live','pub'], declined:['Not approved','ws'], waiting:['Waiting','sample'], yes:['You\'re in!','pub'], no:['Not this time','ws'] };

  function card(){ return '<div class="month" dir="ltr">Market desk'+(account.test ? ' · Test version' : '')+'</div><div class="desk" dir="ltr">'+Object.keys(SCREENS).filter(function(k){ return k !== 'floor' && k !== 'plan' && (k !== 'review' || reviewer); }).map(function(k){ var S = SCREENS[k];
    return '<button type="button" class="funrow" data-desk="'+k+'">'+app.art.food(S[2])+'<span>'+S[0]+'<small>'+S[1]+'</small></span></button>'; }).join('')+'</div>'; }
  function wire(v){ v.querySelectorAll('[data-desk]').forEach(function(b){ b.onclick = function(){ screen = b.dataset.desk; app.show('desk'); }; }); }

  /* A button from the poster maker straight to the right desk screen */
  function shortcut(kind){ var k = { vendor:'stalls', organizer:'organizer', supplier:'quotes' }[kind]; return { html:'<button type="button" class="cta line" data-desk="'+k+'">'+(kind === 'supplier' ? 'See quote requests' : SCREENS[k][0])+(account.test ? ' (test version)' : '')+'</button>', wire:wire }; }

  function check(r){ if (r.error) throw r.error; return r.data; }
  function tag(s){ var x = STATUS[s]; return '<span class="tag '+x[1]+'">'+x[0]+'</span>'; }
  function day(s){ var p = s.split('-'); return new Intl.DateTimeFormat('en-CA', { day:'numeric', month:'short', year:'numeric' }).format(new Date(+p[0], +p[1] - 1, +p[2])); }
  function cityName(id){ var c = app.cities.filter(function(x){ return x.id === id; })[0]; return c ? c.name : id; }
  function cityPick(){ return '<label>City<select name="city">'+app.cities.map(function(c){ return '<option value="'+c.id+'"'+(c.id === app.city() ? ' selected' : '')+'>'+esc(c.name)+'</option>'; }).join('')+'</select></label>'; }
  function field(name, label, max, ph, more){ return '<label>'+label+'<input type="text" name="'+name+'" maxlength="'+max+'" placeholder="'+(ph || '')+'" '+(more || 'required')+'></label>'; }
  function area(name, label, max, ph){ return '<label>'+label+'<textarea name="'+name+'" rows="3" maxlength="'+max+'" placeholder="'+(ph || '')+'" required></textarea></label>'; }
  function form(id, inner, go){ return '<form class="card form" id="'+id+'" novalidate>'+inner+'<p class="err" role="alert"></p><button class="big" type="submit">'+go+'</button></form>'; }
  function callInfo(c){ return '<b class="big1">'+esc(c.title)+'</b><span>'+esc(c.place)+', '+esc(cityName(c.city))+'</span><span>'+day(c.starts)+(c.stalls ? ' · '+c.stalls+' stalls' : '')+' · Fee: '+esc(c.fee)+'</span><span>Looking for: '+esc(c.wants)+'</span><small>Apply by '+day(c.apply_by)+'</small>'; }

  /* Send a form once, show what went wrong in plain words, then draw the screen again */
  function onSend(id, work, done){
    var f = $(id); if (!f) return;
    f.onsubmit = function(ev){
      ev.preventDefault();
      var err = f.querySelector('.err'), b = f.querySelector('.big'), bad = [].filter.call(f.elements, function(x){ if (x.type === 'text' || x.tagName === 'TEXTAREA') x.value = x.value.trim(); return x.willValidate && !x.checkValidity(); })[0];
      err.textContent = '';
      if (bad){ err.textContent = bad.value ? 'Please check this one.' : 'Please fill this in.'; bad.focus(); return; }
      b.disabled = true;
      var o = {}; [].forEach.call(f.elements, function(x){ if (x.name) o[x.name] = x.value; });
      act(work(o), done, function(m){ b.disabled = false; err.textContent = m; });
    };
  }
  function oops(e){ return e.code === '23505' ? 'You already sent this one.' : e.hint === 'taken' ? 'A vendor just took a booth you changed. Open the floor plan again to see it.' : e.hint === 'price' ? 'The price just changed. Take another look.' : e.code === 'date' ? 'The apply-by day must be before the market day.' : e.code === '42501' ? 'This one is closed now.' : 'That didn\'t work. Check your connection and try again.'; }
  function act(p, done, fail){
    return Promise.resolve(p).then(check).then(function(){ if (done) app.toast(done); return render(); }).catch(function(e){
      (fail || app.toast)(oops(e)); });
  }
  function each(sel, fn){ $('v-desk').querySelectorAll(sel).forEach(function(b){ b.onclick = function(){ fn(b); }; }); }

  function render(){
    var v = $('v-desk'), S = SCREENS[screen], my = ++run, top = '<h2 class="title">'+S[0]+'</h2>';
    function put(html){ if (my !== run) return false; v.innerHTML = '<div class="deskin" dir="ltr">'+top+html+'</div>'; return true; }
    if (!v.innerHTML || v.dataset.s !== screen) put('<p role="status">One moment…</p>');
    v.dataset.s = screen;
    return account.db().then(function(x){
      sb = x.sb; me = x.user;
      if (!me){ put('<p>'+S[1]+'</p>' + account.card()); return; }
      return DRAW[screen](put);
    }).catch(function(){ if (put('<p role="alert">We couldn\'t load this. Check your connection.</p><button type="button" class="cta" id="deskAgain">Try again</button>')) $('deskAgain').onclick = render; });
  }

  var DRAW = {
    /* Makers */
    stalls:function(put){
      return Promise.all([
        sb.from('calls').select('*,pages(name),floor_plans(open)').eq('status', 'live').eq('closed', false).gte('apply_by', iso()).order('starts').limit(100),
        sb.from('applications').select('id,call_id,answer,booth,booth_price,booth_currency,ready,calls(title,place,city,starts,floor_plans(open),event_notes(setup,teardown,guests))').eq('applicant', me.id).order('created_at', { ascending:false })
      ]).then(function(rs){
        var calls = check(rs[0]), mine = check(rs[1]), sent = mine.map(function(a){ return a.call_id; });
        calls = calls.filter(function(c){ return sent.indexOf(c.id) < 0; }).sort(function(a, b){ return (b.city === app.city()) - (a.city === app.city()); });
        if (!put((mine.length ? '<div class="month">My applications</div>'+mine.map(function(a){ return '<div class="card">'+tag(a.answer)+'<b class="big1">'+esc(a.calls ? a.calls.title : 'This call was removed')+'</b>'+(a.calls ? '<span>'+esc(a.calls.place)+' · '+day(a.calls.starts)+'</span>' : '')+(a.answer === 'yes' ? '<small>The organizer has your contact.</small>' : '')+(a.answer === 'yes' && a.booth ? '<div class="appl"><b>Your booth: '+F.label(a.booth)+'</b><span>'+F.money(a.booth_price, a.booth_currency)+'</span></div>' : '')+(a.answer === 'yes' ? PLAN.vendorList(a) : '')+(a.calls && a.calls.floor_plans ? '<button type="button" class="cta'+(a.answer === 'yes' && !a.booth ? '' : ' line')+'" data-floor="'+a.call_id+'">'+(a.answer !== 'yes' ? 'See the floor plan' : a.booth ? 'See or change my booth' : 'Pick my booth')+'</button>' : '')+(a.answer === 'waiting' ? '<button type="button" class="ghost" data-back="'+a.id+'">Take it back</button>' : '')+'</div>'; }).join('') : '')+
          '<div class="month">Looking for vendors</div>'+
          (calls.length ? calls.map(function(c){ return '<div class="card">'+callInfo(c)+(c.pages ? '<small>By '+esc(c.pages.name)+'</small>' : '')+(c.floor_plans ? '<button type="button" class="cta line" data-floor="'+c.id+'">See the floor plan</button>' : '')+'<button type="button" class="cta" data-apply="'+c.id+'">Apply</button></div>'; }).join('') : '<div class="none">'+app.art.food('croissant')+'<p>No calls for vendors right now.</p><span>New ones show here as soon as organizers post them.</span></div>'))) return;
        each('[data-floor]', function(b){ var a = mine.filter(function(x){ return x.call_id === b.dataset.floor; })[0], c = a ? a.calls : calls.filter(function(x){ return x.id === b.dataset.floor; })[0]; openFloor({ id:b.dataset.floor, title:c.title, can:!!a && a.answer === 'yes', from:'stalls' }); });
        each('[data-back]', function(b){ b.disabled = true; act(sb.from('applications').delete().eq('id', b.dataset.back), 'Taken back'); });
        each('[data-apply]', function(b){
          var old = $('apF'); if (old) old.remove();
          var c = calls.filter(function(x){ return x.id === b.dataset.apply; })[0];
          b.closest('.card').insertAdjacentHTML('afterend', form('apF', '<h3>Apply to '+esc(c.title)+'</h3>'+field('name', 'Your stall\'s name', 60, 'e.g. Sunny Side Buns', 'required minlength="2"')+area('sells', 'What do you sell?', 300, 'e.g. Cinnamon buns and coffee')+field('contact', 'How can they reach you?', 120, 'Email or phone', 'required minlength="5"')+'<small>Only this organizer sees your application.</small>', 'Send my application'));
          onSend('apF', function(o){ return sb.from('applications').insert({ call_id:c.id, name:o.name, sells:o.sells, contact:o.contact }); }, 'Sent! Good luck.');
          $('apF').elements.name.focus();
        });
      });
    },

    /* Organizers */
    organizer:function(put){
      return myPage('organizer').then(function(p){
        if (!p) return pageForm(put, 'organizer', 'First, tell us about your market.', 'e.g. Lakeside Night Market');
        return sb.from('calls').select('*,floor_plans(open),applications(id,name,sells,contact,answer,booth,booth_price,booth_currency,created_at)').eq('page_id', p.id).order('created_at', { ascending:false }).then(check).then(function(calls){
          if (!put(pageCard(p)+calls.map(function(c){
            var A = c.applications || [], yes = A.filter(function(a){ return a.answer === 'yes'; }).length;
            return '<div class="card">'+(c.closed ? '<span class="tag ws">Closed</span>' : tag(c.status))+callInfo(c)+'<b>'+A.length+(A.length === 1 ? ' application' : ' applications')+(yes ? ' · '+yes+' joining' : '')+'</b>'+
              A.map(function(a){ return '<div class="appl"><b>'+esc(a.name)+'</b><span>'+esc(a.sells)+'</span><span class="mail">'+esc(a.contact)+'</span>'+(a.booth ? '<span><b>Booth '+F.label(a.booth)+'</b> · '+F.money(a.booth_price, a.booth_currency)+'</span>' : '')+'<div class="fun">'+[['yes','Yes, join us'],['no','Not this time']].map(function(x){ return '<button type="button" class="chip" data-ans="'+x[0]+'" data-app="'+a.id+'" aria-pressed="'+(a.answer === x[0])+'">'+x[1]+'</button>'; }).join('')+'</div></div>'; }).join('')+
              '<button type="button" class="cta" data-plan="'+c.id+'">Event plan</button><button type="button" class="cta line" data-floor="'+c.id+'">'+(!c.floor_plans ? 'Make a floor plan' : c.floor_plans.open ? 'Floor plan · open for picking' : 'Floor plan · draft')+'</button>'+
              (c.closed ? '' : '<button type="button" class="ghost" data-close="'+c.id+'">Close this call</button>')+'</div>'; }).join('')+
            form('caF', '<h3>New call for vendors</h3>'+field('title', 'Name', 80, 'e.g. Spring Night Market', 'required minlength="2"')+field('place', 'Where?', 120, 'e.g. City Park, main gate', 'required minlength="2"')+cityPick()+
              '<label>Market day<input type="date" name="starts" min="'+iso()+'" required></label><label>Apply by<input type="date" name="apply_by" min="'+iso()+'" required></label>'+
              '<label>How many stalls? (if you know)<input type="number" name="stalls" min="1" max="2000" inputmode="numeric"></label>'+field('fee', 'Stall fee', 80, 'e.g. CA$80 a day, or Free')+area('wants', 'Who are you looking for?', 300, 'e.g. Bakers, hot food, crafts')+'<small>We check each call before it shows.</small>', 'Send for review'))) return;
          onSend('caF', function(o){
            if (o.apply_by > o.starts) return { error:{ code:'date' } };
            return sb.from('calls').insert({ page_id:p.id, title:o.title, place:o.place, city:o.city, starts:o.starts, apply_by:o.apply_by, stalls:o.stalls ? +o.stalls : null, fee:o.fee, wants:o.wants }); }, 'Sent for review');
          $('caF').elements.starts.onchange = function(){ $('caF').elements.apply_by.max = this.value; };
          each('[data-floor]', function(b){ var c = calls.filter(function(x){ return x.id === b.dataset.floor; })[0]; openFloor({ id:c.id, title:c.title, fee:c.fee, stalls:c.stalls, city:c.city, edit:true, from:'organizer' }); });
          each('[data-plan]', function(b){ PLAN.open(calls.filter(function(x){ return x.id === b.dataset.plan; })[0], p.name); screen = 'plan'; app.show('desk'); });
          each('[data-ans]', function(b){ b.disabled = true; act(sb.from('applications').update({ answer:b.dataset.ans }).eq('id', b.dataset.app), b.dataset.ans === 'yes' ? 'They\'re in!' : 'Saved'); });
          each('[data-close]', function(b){ if (!b.dataset.sure){ b.dataset.sure = 1; b.textContent = 'Close it for good? Tap again.'; return; } b.disabled = true; act(sb.from('calls').update({ closed:true }).eq('id', b.dataset.close), 'Closed'); });
        });
      });
    },

    /* Suppliers, and anyone who needs one */
    quotes:function(put){
      return Promise.all([myPage('supplier'), sb.from('pages').select('id,name,about,city').eq('kind', 'supplier').eq('status', 'live').neq('owner', me.id).order('name').limit(100).then(check), sb.from('quotes').select('id,page_id,need,reply,pages(name)').eq('asker', me.id).order('created_at', { ascending:false }).then(check)]).then(function(r){
        var p = r[0], sup = r[1], asked = r[2];
        return (p ? sb.from('quotes').select('id,need,contact,reply').eq('page_id', p.id).order('created_at', { ascending:false }).then(check) : Promise.resolve([])).then(function(inbox){
          if (!put((asked.length ? '<div class="month">My requests</div>'+asked.map(function(q){ return '<div class="card"><b class="big1">'+esc(q.pages ? q.pages.name : 'Supplier')+'</b><span>'+esc(q.need)+'</span>'+(q.reply ? '<div class="appl"><b>Their answer</b><span>'+esc(q.reply)+'</span></div>' : tag('waiting'))+'</div>'; }).join('') : '')+
            '<div class="month">Suppliers</div>'+(sup.length ? sup.map(function(s){ return '<div class="card"><b class="big1">'+esc(s.name)+'</b><span>'+esc(s.about)+'</span><small>'+esc(cityName(s.city))+'</small><button type="button" class="cta" data-ask="'+s.id+'">Ask for a quote</button></div>'; }).join('') : '<div class="none">'+app.art.food('boba')+'<p>No suppliers here yet.</p></div>')+
            '<div class="month">For suppliers</div>'+(p ? pageCard(p)+(inbox.length ? inbox.map(function(q){ return '<div class="card"><b>'+esc(q.need)+'</b><span class="mail">'+esc(q.contact)+'</span>'+(q.reply ? '<div class="appl"><b>You answered</b><span>'+esc(q.reply)+'</span></div>' : '<button type="button" class="cta" data-reply="'+q.id+'">Answer</button>')+'</div>'; }).join('') : '<p class="fine" style="margin:0">No requests yet. They show here.</p>')
              : '<button type="button" class="cta line" id="supNew">I\'m a supplier</button>'))) return;
          if ($('supNew')) $('supNew').onclick = function(){ this.insertAdjacentHTML('afterend', pageFields('supplier', 'Tell us what you supply.', 'e.g. Green Box Co.')); wirePage('supplier'); this.remove(); $('pgF').elements.name.focus(); };
          each('[data-ask]', function(b){ var old = $('quF'); if (old) old.remove(); var s = sup.filter(function(x){ return x.id === b.dataset.ask; })[0];
            b.closest('.card').insertAdjacentHTML('afterend', form('quF', '<h3>Ask '+esc(s.name)+'</h3>'+area('need', 'What do you need?', 500, 'e.g. 200 small boxes by June 5').replace('required', 'required minlength="5"')+field('contact', 'How can they reach you?', 120, 'Email or phone', 'required minlength="5"')+'<small>Only this supplier sees your request.</small>', 'Send my request'));
            onSend('quF', function(o){ return sb.from('quotes').insert({ page_id:s.id, need:o.need, contact:o.contact }); }, 'Request sent'); $('quF').elements.need.focus(); });
          each('[data-reply]', function(b){ var old = $('reF'); if (old) old.remove();
            b.closest('.card').insertAdjacentHTML('afterend', form('reF', area('reply', 'Your answer', 500, 'e.g. CA$48 for 200, ready June 2'), 'Send my answer'));
            onSend('reF', function(o){ return sb.from('quotes').update({ reply:o.reply }).eq('id', b.dataset.reply); }, 'Answer sent'); $('reF').elements.reply.focus(); });
        });
      });
    },

    plan:function(put){ return PLAN.draw(put); },

    /* Floor plan: organizers draw and price it, vendors pick a booth */
    floor:function(put){
      var f = floor;
      if (!f){ screen = 'stalls'; return render(); }
      /* An organizer's unsaved drawing stays put if the screen is drawn again */
      if (f.edit && f.dirty){ editFloor(put); return; }
      return sb.from('floor_plans').select('cols,rows,currency,prices,cells,open').eq('call_id', f.id).maybeSingle().then(check).then(function(plan){
        return (plan ? sb.rpc('booths_taken', { c:f.id }).then(check) : Promise.resolve([])).then(function(taken){
          if (f !== floor) return;
          f.taken = {}; taken.forEach(function(x){ f.taken[x.booth] = x; });
          f.plan = plan; f.saved = !!plan;
          if (!f.edit){ pickFloor(put); return; }
          if (!f.plan){
            var n = f.stalls || 20, city = app.cities.filter(function(c){ return c.id === f.city; })[0];
            f.plan = F.layout(n); f.plan.currency = (city && MONEY[city.cc]) || 'USD'; f.plan.prices = F.prices(f.fee); f.plan.open = false;
            f.plan.cells = F.byPlace(f.plan, {}); f.dirty = true;
          }
          editFloor(put);
        });
      });
    },

    /* Islas Market only */
    review:function(put){
      return Promise.all([sb.from('pages').select('*').eq('status', 'pending').order('created_at').then(check), sb.from('calls').select('*,pages(name)').eq('status', 'pending').order('created_at').then(check)]).then(function(r){
        function row(what, x, body){ return '<div class="card">'+body+'<div class="fun"><button type="button" class="big teal" data-ok="1" data-what="'+what+'" data-id="'+x.id+'">Approve</button><button type="button" class="big" data-ok="" data-what="'+what+'" data-id="'+x.id+'">Decline</button></div></div>'; }
        if (!put(r[0].map(function(p){ return row('page', p, '<span class="tag sample">'+(p.kind === 'supplier' ? 'Supplier' : 'Organizer')+' page</span><b class="big1">'+esc(p.name)+'</b><span>'+esc(p.about)+'</span><small>'+esc(cityName(p.city))+'</small>'); }).join('')+
          r[1].map(function(c){ return row('call', c, '<span class="tag sample">Call for vendors</span>'+callInfo(c)+'<small>By '+esc(c.pages ? c.pages.name : '')+'</small>'); }).join('') || '<div class="none">'+app.art.food('coffee')+'<p>All done. Nothing to review.</p></div>')) return;
        each('[data-what]', function(b){ b.disabled = true; act(sb.rpc('review', { what:b.dataset.what, item:b.dataset.id, ok:!!b.dataset.ok }), b.dataset.ok ? 'Approved' : 'Declined'); });
      });
    }
  };

  /* ---- Floor plan screens ---- */
  function openFloor(f){ floor = f; screen = 'floor'; app.show('desk'); }
  function leaveFloor(){ screen = floor.from; floor = null; app.show('desk'); }
  function wireLeave(){ $('flBack').onclick = function(){ if (floor.dirty && floor.touched && !this.dataset.sure){ this.dataset.sure = 1; this.textContent = 'Leave without saving? Tap again.'; return; } leaveFloor(); }; }

  function editFloor(put){
    var f = floor, p = f.plan, tool = f.tool === undefined ? 2 : f.tool, held = Object.keys(f.taken).length, booths = F.count(p);
    var total = Object.keys(p.cells).reduce(function(s, k){ var v = p.cells[k]; return F.isBooth(v) && !f.taken[k] ? s + p.prices[v] : s; }, 0);
    var box = $('v-desk').querySelector('.floorbox'), sx = box ? box.scrollLeft : 0, sy = box ? box.scrollTop : 0;
    function chip(v, name, cls){ return '<button type="button" class="chip" data-tool="'+v+'" aria-pressed="'+(String(tool) === String(v))+'">'+(cls ? '<i class="sq '+cls+'"></i>' : '')+name+'</button>'; }
    if (!put('<p><b>'+esc(f.title)+'</b></p>'+(f.saved ? '' : '<p>We made a first layout for you'+(f.stalls > 240 ? ', with the 240 stalls that fit one plan' : '')+'. Change anything.</p>')+
      '<div class="card"><b>1. Tap a tool, then tap squares</b><small>One square is one stall, about 3 × 3 m. Empty squares are walkways.</small>'+
        '<div class="fltools" role="group" aria-label="Booths">'+F.KINDS.map(function(n, i){ return chip(i, n, 'k' + i); }).join('')+'</div>'+
        '<div class="fltools" role="group" aria-label="Other things">'+Object.keys(F.MARKS).map(function(m){ return chip(m, F.MARKS[m][0]); }).join('')+chip('clear', 'Erase')+'</div></div>'+
      F.grid({ plan:p, taken:f.taken, edit:true })+
      '<div class="fltools size">'+[['cols',1,'Wider'],['cols',-1,'Narrower'],['rows',1,'Longer'],['rows',-1,'Shorter']].map(function(x){ return '<button type="button" class="chip" data-size="'+x[0]+'" data-by="'+x[1]+'">'+x[2]+'</button>'; }).join('')+'</div>'+
      (held ? '<small>'+held+(held === 1 ? ' booth is' : ' booths are')+' taken. Those stay where they are.</small>' : '')+
      '<div class="card form" id="flPrices"><b>2. Price each kind of spot</b>'+F.KINDS.map(function(n, i){ return '<label>'+n+' <small>'+F.WHY[i]+'</small><input type="number" inputmode="numeric" min="0" max="1000000" step="1" data-price="'+i+'" value="'+p.prices[i]+'"></label>'; }).join('')+
        '<label>Currency<select id="flCur"'+(held ? ' disabled' : '')+'>'+['CAD','USD','AED','PHP','EUR','GBP','SGD','JPY'].map(function(c){ return '<option'+(c === p.currency ? ' selected' : '')+'>'+c+'</option>'; }).join('')+'</select></label>'+
        '<button type="button" class="cta line" id="flPlace">Sort booths by location for me</button></div>'+
      '<div class="card form"><b>3. Open it to vendors</b><span>'+booths+(booths === 1 ? ' booth' : ' booths')+(held ? ' · '+held+' taken' : '')+' · '+F.money(total, p.currency)+' if the '+(held ? 'rest' : 'whole plan')+' fills up</span>'+
        '<label class="flopen"><input type="checkbox" id="flOpen"'+(p.open ? ' checked' : '')+'> Vendors I said yes to can pick a booth</label>'+
        '<small>Everyone who can see your call sees the plan and prices. Only you see who took which booth. Check exits and fire lanes with your site and city.</small>'+
        '<p class="err" role="alert"></p><button type="button" class="big" id="flSave">Save floor plan</button></div>'+
      '<button type="button" class="ghost" id="flBack">Back to my calls</button>')) return;
    box = $('v-desk').querySelector('.floorbox'); box.scrollLeft = sx; box.scrollTop = sy;
    function again(){ f.dirty = f.touched = true; editFloor(put); }
    function keep(sel){ again(); var x = $('v-desk').querySelector(sel); if (x) x.focus({ preventScroll:true }); }
    each('[data-tool]', function(b){ var v = b.dataset.tool; f.tool = /^\d$/.test(v) ? +v : v; f.dirty = true; editFloor(put); $('v-desk').querySelector('[data-tool="'+v+'"]').focus({ preventScroll:true }); });
    each('[data-sq]', function(b){ var k = b.dataset.sq;
      if (f.taken[k]){ app.toast((f.taken[k].who || 'A vendor') + ' has booth ' + F.label(k)); return; }
      if (tool === 'clear') delete p.cells[k]; else p.cells[k] = tool;
      keep('[data-sq="'+k+'"]'); });
    each('[data-size]', function(b){ var d = b.dataset.size, n = p[d] + +b.dataset.by, i = d === 'cols' ? 0 : 1;
      if (n < 3 || n > (i ? F.MAXR : F.MAXC)){ app.toast('That\'s as far as it goes.'); return; }
      var cut = Object.keys(p.cells).filter(function(k){ return +k.split(',')[i] >= n; });
      if (cut.length){ app.toast(cut.some(function(k){ return f.taken[k]; }) ? 'A taken booth is on that edge.' : 'Clear that edge first.'); return; }
      p[d] = n; keep('[data-size="'+d+'"][data-by="'+b.dataset.by+'"]'); });
    $('v-desk').querySelectorAll('[data-price]').forEach(function(x){ x.onchange = function(){ var n = Math.round(+x.value); if (x.value === '' || !(n >= 0 && n <= 1000000)){ x.value = p.prices[+x.dataset.price]; app.toast('Prices are whole numbers. Use 0 for free.'); return; }
      p.prices[+x.dataset.price] = n;
      /* Wait a moment so a tap on the next box or button still lands */
      setTimeout(function(){ if (floor !== f || !$('flPrices')) return; var on = document.activeElement, id = on && on.dataset && on.dataset.price; again(); if (id !== undefined){ var y = $('v-desk').querySelector('[data-price="'+id+'"]'); y.focus({ preventScroll:true }); y.select(); } }, 250); }; });
    $('flCur').onchange = function(){ p.currency = this.value; keep('#flCur'); };
    $('flPlace').onclick = function(){ p.cells = F.byPlace(p, f.taken); keep('#flPlace'); app.toast('Sorted by location'); };
    $('flOpen').onchange = function(){ p.open = this.checked; f.dirty = f.touched = true; };
    $('flSave').onclick = function(){ var b = this, err = b.parentNode.querySelector('.err');
      if (!F.count(p)){ err.textContent = 'Add at least one booth first.'; return; }
      b.disabled = true; err.textContent = '';
      sb.rpc('save_floor_plan', { c:f.id, plan:{ cols:p.cols, rows:p.rows, currency:p.currency, prices:p.prices, cells:p.cells, open:p.open } }).then(check).then(function(){
        f.dirty = f.touched = false; app.toast(p.open ? 'Saved. Vendors can pick now.' : 'Saved as a draft'); return render();
      }).catch(function(e){ b.disabled = false; err.textContent = oops(e); }); };
    wireLeave();
  }

  function pickFloor(put){
    var f = floor, p = f.plan, mine = Object.keys(f.taken).filter(function(k){ return f.taken[k].mine; })[0], k = f.pick;
    if (!p){ if (put('<p>This floor plan isn\'t open right now.</p><button type="button" class="ghost" id="flBack">Back to stalls</button>')) wireLeave(); return; }
    if (k && (!F.isBooth(p.cells[k]) || f.taken[k])) k = f.pick = null;
    var free = Object.keys(p.cells).filter(function(x){ return F.isBooth(p.cells[x]) && !f.taken[x]; }).length;
    var box = $('v-desk').querySelector('.floorbox'), sx = box ? box.scrollLeft : 0;
    if (!put('<p><b>'+esc(f.title)+'</b></p><p>'+(f.can ? mine ? 'You have booth <b>'+F.label(mine)+'</b>. Tap another to swap.' : 'Tap a booth to pick it.' : 'You can pick a booth once the organizer says yes to you.')+' '+free+' free.</p>'+
      F.legend(p)+F.grid({ plan:p, taken:f.taken, pick:k })+
      '<div class="card" role="status">'+(k ? '<b class="big1">Booth '+F.label(k)+'</b><span>'+F.KINDS[p.cells[k]]+' · '+F.money(p.prices[p.cells[k]], p.currency)+'</span>'+(f.can ? '<button type="button" class="big" id="flTake">'+(mine ? 'Swap to this booth' : 'Take this booth')+'</button><small>You pay the organizer directly. Nothing is charged here.</small>' : '')
        : mine ? '<b class="big1">Your booth: '+F.label(mine)+'</b><button type="button" class="ghost" id="flDrop">Give it back</button>' : '<span>No booth picked yet.</span>')+'</div>'+
      '<button type="button" class="ghost" id="flBack">Back to stalls</button>')) return;
    $('v-desk').querySelector('.floorbox').scrollLeft = sx;
    each('[data-sq]', function(b){ f.pick = b.dataset.sq; pickFloor(put); $('v-desk').querySelector('[data-sq="'+f.pick+'"]').focus({ preventScroll:true }); });
    if ($('flTake')) $('flTake').onclick = function(){ this.disabled = true; f.pick = null;
      sb.rpc('pick_booth', { c:f.id, spot:k, price:p.prices[p.cells[k]], money:p.currency }).then(check).then(function(){ app.toast('Booth ' + F.label(k) + ' is yours!'); }, function(e){ app.toast(e.code === '23505' ? 'Someone just took that one. Pick another.' : oops(e)); }).then(render); };
    if ($('flDrop')) $('flDrop').onclick = function(){ this.disabled = true; act(sb.rpc('leave_booth', { c:f.id }), 'Your booth is free again'); };
    wireLeave();
  }

  function iso(){ var d = app.today; return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function myPage(kind){ return sb.from('pages').select('id,kind,name,about,city,status').eq('owner', me.id).eq('kind', kind).maybeSingle().then(check); }
  function pageCard(p){ return '<div class="card">'+tag(p.status)+'<b class="big1">'+esc(p.name)+'</b><span>'+esc(p.about)+'</span><small>'+esc(cityName(p.city))+(p.status === 'pending' ? ' · We check each page before it shows.' : '')+'</small></div>'; }
  function pageFields(kind, head, ph){ return form('pgF', '<h3>'+head+'</h3>'+field('name', 'Name', 60, ph, 'required minlength="2"')+area('about', 'What should people know?', 300)+cityPick()+'<small>Your page is public once we approve it.</small>', 'Send for review'); }
  function wirePage(kind){ onSend('pgF', function(o){ return sb.from('pages').insert({ kind:kind, name:o.name, about:o.about, city:o.city }); }, 'Sent for review'); }
  function pageForm(put, kind, head, ph){ if (put(pageFields(kind, head, ph))) wirePage(kind); }

  /* Called when someone logs in or out */
  account.watch(function(sb2, user){
    reviewer = false;
    if (user) sb2.rpc('am_i_reviewer').then(function(r){ if (r.data){ reviewer = true; app.refresh(); } });
  });
  return { card:card, wire:wire, render:render, shortcut:shortcut };
};
