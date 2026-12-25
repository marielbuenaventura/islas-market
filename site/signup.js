/* Sends a sign-up from the website or the app to /api/join, which emails the person and the Islas team.
   If that doesn't work (mail not set up yet, or down), oldForm() saves it in the Google Form, so no sign-up is lost. */
window.ISLAS_SIGNUP = function(v, oldForm){
  return fetch('/api/join', { method:'POST', headers:{ 'Content-Type':'application/json' }, body:JSON.stringify(v), keepalive:true })
    .then(function(r){ if (!r.ok) throw new Error('join ' + r.status); })
    .catch(oldForm)
    .then(function(r){ if (window.ISLAS_JOINED) window.ISLAS_JOINED(); return r; });
};
