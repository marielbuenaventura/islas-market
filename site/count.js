/* Counts visits with Vercel Web Analytics: no cookies, no names. Needs Analytics turned on in the Vercel project, then a new deploy.
   Only the page and where the visit came from (src, utm_*) are sent. Everything else in the address is dropped,
   because log-in links carry a private key there. */
(function(){
  window.va = window.va || function(){ (window.vaq = window.vaq || []).push(arguments); };
  window.va('beforeSend', function(e){
    var u = new URL(e.url), keep = new URLSearchParams();
    u.searchParams.forEach(function(v, k){ if (/^(src|utm_[a-z]+)$/.test(k)) keep.set(k, v.slice(0, 60)); });
    u.search = keep; u.hash = '';
    return Object.assign({}, e, { url:u.toString() });
  });
  /* A finished sign-up shows as the page "/joined". The free Vercel plan has no custom events, but it does show pages. */
  window.ISLAS_JOINED = function(){ window.va('pageview', { path:'/joined', route:'/joined' }); };
  var s = document.createElement('script');
  s.src = '/_vercel/insights/script.js'; s.defer = true;
  document.head.appendChild(s);
})();
