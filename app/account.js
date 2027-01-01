/* Food-lover accounts (test version). Log in with an emailed link, then saved events and follows go wherever you log in.
   Only preview addresses use this. The live app stays on-device until accounts have their own live project. */
window.ISLAS_ACCOUNT = function(app){
  var ON = location.hostname === 'localhost' || /-projects\.vercel\.app$/.test(location.hostname);
  if (!ON) return { on:false, change:function(){}, city:function(){}, render:function(){}, card:function(){ return ''; } };

  /* The publishable key is meant to be public. The database rules decide who can see what. */
  var URL_ = 'https://scseyzecqczgzzrolekn.supabase.co', KEY = 'sb_publishable_XQdnefSL_oeEKhvZAlrbHw_a40uVgZ1';
  var LOCAL = { event:'im_saved', follow:'im_follow' };
  var t = app.t, esc = app.esc, $ = function(id){ return document.getElementById(id); };
  var watcher = null, sb = null, loading = null, user = null, view = 'form', sentTo = '', busy = false, again = false;
  var hash = new URLSearchParams(location.hash.slice(1));
  var fromLink = hash.has('access_token'), badLink = hash.has('error');

  function load(){
    return loading || (loading = new Promise(function(ok, no){
      var s = document.createElement('script'); s.src = '/app/supabase-2.121.0.js'; s.onload = ok; s.onerror = function(){ loading = null; s.remove(); no(new Error('offline')); };
      document.head.appendChild(s);
    }).then(function(){
      sb = window.supabase.createClient(URL_, KEY, { auth:{ storageKey:'im_auth', flowType:'implicit' } });
      sb.auth.onAuthStateChange(function(ev, session){ setTimeout(function(){ changed(session); }, 0); });
    }));
  }

  function changed(session){
    var was = user && user.id;
    user = session ? session.user : null;
    if (user && user.id !== was){
      var last = app.get('im_uid', '');
      if (last !== user.id){
        /* First log-in on this phone: bring its hearts along. Someone else's phone: start clean. */
        if (last) wipe();
        var p = app.get('im_sync', {});
        Object.keys(LOCAL).forEach(function(k){ app.get(LOCAL[k], []).forEach(function(id){ p[k + ':' + id] = true; }); });
        app.set('im_sync', p); app.set('im_uid', user.id);
      }
      view = 'form';
      if (fromLink){ fromLink = false; app.show('saved'); app.toast(t('ac_on')); }
      sync();
    }
    if ((user && user.id) !== was){ if (watcher) watcher(sb, user); app.refresh(); }
  }
  function wipe(){ [LOCAL.event, LOCAL.follow, 'im_sync', 'im_uid'].forEach(function(k){ try { localStorage.removeItem(k); } catch(e){} }); }

  /* Changes wait in im_sync until the account has them, so hearts tapped offline are never lost. */
  function sync(){
    if (!user) return Promise.resolve(false);
    if (busy){ again = true; return busy; }
    var uid = user.id;
    busy = push().then(pull).then(function(){ return true; }, function(){ return false; }).then(function(ok){
      busy = false;
      if (again){ again = false; if (ok) return sync(); }
      return ok;
    });
    return busy;

    function push(){
      var p = app.get('im_sync', {}), keys = Object.keys(p), jobs = [];
      var add = keys.filter(function(k){ return p[k]; }).map(split);
      if (add.length) jobs.push(sb.from('saves').upsert(add, { onConflict:'user_id,kind,item_id', ignoreDuplicates:true }));
      Object.keys(LOCAL).forEach(function(kind){
        var gone = keys.filter(function(k){ return !p[k]; }).map(split).filter(function(x){ return x.kind === kind; }).map(function(x){ return x.item_id; });
        if (gone.length) jobs.push(sb.from('saves').delete().eq('kind', kind).in('item_id', gone));
      });
      return Promise.all(jobs).then(function(rs){
        rs.forEach(check);
        var now = app.get('im_sync', {});
        keys.forEach(function(k){ if (now[k] === p[k]) delete now[k]; });
        app.set('im_sync', now);
      });
    }
    function pull(){
      return Promise.all([sb.from('saves').select('kind,item_id').order('created_at').limit(1000), sb.from('profiles').select('home_city').single()]).then(function(rs){
        rs.forEach(check);
        if (!user || user.id !== uid) return;
        if (Object.keys(app.get('im_sync', {})).length) again = true; // a heart was tapped meanwhile
        else {
          Object.keys(LOCAL).forEach(function(kind){ app.set(LOCAL[kind], rs[0].data.filter(function(x){ return x.kind === kind; }).map(function(x){ return x.item_id; })); });
          app.refresh();
        }
        var here = app.city(), home = rs[1].data.home_city;
        if (!here && home) app.setCity(home);
        else if (here && here !== home) return sb.from('profiles').update({ home_city:here }).eq('id', uid).then(check);
      });
    }
  }
  function split(k){ var i = k.indexOf(':'); return { kind:k.slice(0, i), item_id:k.slice(i + 1) }; }
  function check(r){ if (r.error) throw r.error; return r; }

  /* ---- Screens ---- */
  function card(){
    return user
      ? '<button type="button" class="acct on" data-acct><span>'+esc(t('ac_sync'))+' ✓</span><b>'+esc(t('ac_t'))+'</b></button>'
      : '<button type="button" class="acct" data-acct><span>'+esc(t('ac_pitch'))+'</span><b>'+esc(t('ac_in'))+'</b></button>';
  }
  function render(){
    var v = $('v-account'), h = '<h2 class="title">'+esc(t('ac_t'))+'</h2><div><span class="tag sample" dir="ltr">Test version</span></div>';
    if (user) h += '<div class="card"><h3>'+esc(t('ac_on'))+'</h3><p dir="ltr" class="mail">'+esc(user.email)+'</p></div>'+
      (view === 'sure'
        ? '<div class="card" role="alert"><p>'+esc(t('ac_sure'))+'</p><button type="button" class="cta danger" id="acYes">'+esc(t('ac_yes'))+'</button><button type="button" class="cta line" id="acNo">'+esc(t('ac_no'))+'</button></div>'
        : '<div class="btns"><button type="button" class="cta" id="acOut">'+esc(t('ac_out'))+'</button><button type="button" class="cta line" id="acGet">'+esc(t('ac_get'))+'</button><button type="button" class="ghost" id="acDel">'+esc(t('ac_del'))+'</button></div>');
    else if (view === 'sent') h += '<div class="none">'+app.art+'<p role="status">'+esc(t('ac_sent'))+'</p><span dir="auto">'+esc(t('ac_sent2').replace('{E}', sentTo))+'</span><button type="button" class="ghost" id="acAgain">'+esc(t('ac_again'))+'</button></div>';
    else h += '<form class="card form" id="acForm" novalidate><h3>'+esc(t('ac_pitch'))+'</h3><label>'+esc(t('f_email'))+'<input type="email" name="email" autocomplete="email" inputmode="email" dir="ltr" required></label>'+
      '<p class="err" role="alert">'+(badLink ? esc(t('ac_old')) : '')+'</p><button class="cta" type="submit">'+esc(t('ac_send'))+'</button></form>';
    v.innerHTML = h + '<p class="fine">'+esc(t('ac_keep'))+'</p>';
    if ($('acForm')) $('acForm').onsubmit = send;
    if ($('acAgain')) $('acAgain').onclick = function(){ view = 'form'; render(); };
    if ($('acOut')) $('acOut').onclick = logOut;
    if ($('acGet')) $('acGet').onclick = download;
    if ($('acDel')) $('acDel').onclick = function(){ view = 'sure'; render(); $('acNo').focus(); };
    if ($('acNo')) $('acNo').onclick = function(){ view = 'form'; render(); };
    if ($('acYes')) $('acYes').onclick = remove;
  }
  function send(ev){
    ev.preventDefault();
    var f = this, err = f.querySelector('.err'), b = f.querySelector('.cta'), email = f.email.value.trim();
    err.textContent = '';
    if (!email || !f.email.checkValidity()){ err.textContent = t('ac_mail'); f.email.focus(); return; }
    b.disabled = true;
    load().then(function(){ return sb.auth.signInWithOtp({ email:email, options:{ emailRedirectTo:location.origin + '/app/' } }); }).then(check).then(function(){
      badLink = false; sentTo = email; view = 'sent'; render();
    }).catch(function(e){
      b.disabled = false;
      err.textContent = e.code === 'email_address_not_authorized' ? 'This test version can only email the Islas Tech team for now.' : e.status === 429 ? t('ac_wait') : t('ac_err');
    });
  }
  function logOut(){
    var b = this; b.disabled = true;
    /* Send waiting hearts first, because logging out clears them from this phone. */
    sync().then(function(ok){
      if (!ok) throw new Error('offline');
      return sb.auth.signOut({ scope:'local' }).then(check);
    }).then(function(){ leave(t('ac_off')); }).catch(function(){ b.disabled = false; app.toast(t('ac_err')); });
  }
  function remove(){
    var b = this; b.disabled = true;
    sb.rpc('delete_my_account').then(check).then(function(){ return sb.auth.signOut({ scope:'local' }); })
      .then(function(){ leave(t('ac_gone')); }).catch(function(){ b.disabled = false; app.toast(t('ac_err')); });
  }
  function leave(msg){ user = null; if (watcher) watcher(sb, null); view = 'form'; wipe(); app.refresh(); app.show('home'); app.toast(msg); }
  function download(){
    Promise.all([sb.from('profiles').select('*').single(), sb.from('saves').select('kind,item_id,created_at').order('created_at'),
      sb.from('pages').select('*').eq('owner', user.id), sb.from('applications').select('*').eq('applicant', user.id), sb.from('quotes').select('*').eq('asker', user.id), sb.from('calls').select('*,floor_plans(*),event_plans(*),event_notes(*),pages!inner(owner)').eq('pages.owner', user.id)]).then(function(rs){
      rs.forEach(check);
      var out = { email:user.email, account:rs[0].data, saved:rs[1].data.map(function(x){ return { type:x.kind, name:app.name(x.kind, x.item_id), id:x.item_id, saved_at:x.created_at }; }), pages:rs[2].data, stall_applications:rs[3].data, quote_requests:rs[4].data, calls_for_vendors:rs[5].data.map(function(c){ delete c.pages; return c; }) };
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(out, null, 2)], { type:'application/json' })); a.download = 'islas-market-my-information.json';
      document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    }).catch(function(){ app.toast(t('ac_err')); });
  }

  /* ---- Start ---- */
  $('dAccount').hidden = false;
  document.addEventListener('click', function(e){ if (e.target.closest('[data-acct]')) app.show('account'); });
  window.addEventListener('online', sync);
  document.addEventListener('visibilitychange', function(){ if (!document.hidden) sync(); });
  var known = null; try { known = localStorage.getItem('im_auth'); } catch(e){}
  if (badLink) history.replaceState(null, '', location.pathname + location.search);
  if (known || fromLink) load().catch(function(){});

  return {
    on:true, watch:function(fn){ watcher = fn; if (user) fn(sb, user); },
    /* For the market desk: the database connection and who is logged in, once both are known */
    db:function(){ return load().then(function(){ return sb.auth.getSession(); }).then(function(r){ return { sb:sb, user:r.data.session ? r.data.session.user : null }; }); },
    change:function(kind, id, on){ if (!app.get('im_uid', '')) return; var p = app.get('im_sync', {}); p[kind + ':' + id] = on; app.set('im_sync', p); sync(); },
    city:sync, render:render, card:card, badLink:badLink
  };
};
