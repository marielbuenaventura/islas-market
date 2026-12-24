/* Holiday extras for the app home: a greeting and a gift that opens to a real event in the picked city.
   Shows December 1 to January 7 only (ISLAS_ART.fest). It is a surprise pick, not a prize. */
window.ISLAS_HOLIDAY = function(app){
  var WORDS = {
    en:{"hol_hi": "Happy holidays!", "hol_t": "Unwrap a market", "hol_s": "A surprise near you", "hol_go": "See it", "hol_more": "Another one", "hol_h": "Holiday hours can change. Check before you go."},
    ar:{"hol_hi": "أعياد سعيدة!", "hol_t": "افتح هدية السوق", "hol_s": "مفاجأة قريبة منك", "hol_go": "شاهدها", "hol_more": "واحدة أخرى", "hol_h": "قد تتغير المواعيد في الأعياد. تأكد قبل الذهاب."},
    tl:{"hol_hi": "Maligayang Pasko!", "hol_t": "Buksan ang regalo", "hol_s": "May sorpresang palengke", "hol_go": "Tingnan", "hol_more": "Isa pa", "hol_h": "Puwedeng magbago ang oras tuwing holiday. I-check muna bago pumunta."},
    hi:{"hol_hi": "छुट्टियाँ मुबारक!", "hol_t": "तोहफ़ा खोलें", "hol_s": "आपके पास एक सरप्राइज़ बाज़ार", "hol_go": "देखें", "hol_more": "एक और", "hol_h": "छुट्टियों में समय बदल सकता है। जाने से पहले देख लें।"},
    ru:{"hol_hi": "С праздниками!", "hol_t": "Открыть подарок", "hol_s": "Рынок-сюрприз рядом", "hol_go": "Посмотреть", "hol_more": "Ещё один", "hol_h": "В праздники часы могут меняться. Проверьте перед выходом."},
    fr:{"hol_hi": "Joyeuses fêtes !", "hol_t": "Déballez un marché", "hol_s": "Une surprise près de vous", "hol_go": "Voir", "hol_more": "Un autre", "hol_h": "Les horaires peuvent changer pendant les fêtes. Vérifiez avant d'y aller."},
    zh:{"hol_hi": "节日快乐！", "hol_t": "拆开一个市集", "hol_s": "附近的惊喜", "hol_go": "去看看", "hol_more": "再来一个", "hol_h": "节日期间时间可能有变，出发前请确认。"},
    es:{"hol_hi": "¡Felices fiestas!", "hol_t": "Abre tu regalo", "hol_s": "Un mercado sorpresa cerca", "hol_go": "Ver", "hol_more": "Otro más", "hol_h": "El horario puede cambiar en fiestas. Confírmalo antes de ir."},
    de:{"hol_hi": "Frohe Feiertage!", "hol_t": "Markt auspacken", "hol_s": "Eine Überraschung in der Nähe", "hol_go": "Ansehen", "hol_more": "Noch einer", "hol_h": "An Feiertagen können sich die Zeiten ändern. Bitte vorher prüfen."},
    it:{"hol_hi": "Buone feste!", "hol_t": "Scarta un mercato", "hol_s": "Una sorpresa vicino a te", "hol_go": "Guarda", "hol_more": "Un altro", "hol_h": "Durante le feste gli orari possono cambiare. Controlla prima di andare."},
    ja:{"hol_hi": "ハッピーホリデー！", "hol_t": "プレゼントを開ける", "hol_s": "近くの市場をサプライズで", "hol_go": "見てみる", "hol_more": "もう一つ", "hol_h": "年末年始は時間が変わることがあります。行く前に確認してね。"},
    ko:{"hol_hi": "즐거운 연말 보내세요!", "hol_t": "선물 열기", "hol_s": "가까운 깜짝 마켓", "hol_go": "보러 가기", "hol_more": "하나 더", "hol_h": "연휴에는 시간이 바뀔 수 있어요. 가기 전에 확인하세요."}
  };
  var NONE = function(){ return ''; };
  if (!app.art.fest) return { paint:NONE, open:NONE, note:NONE };
  Object.keys(WORDS).forEach(function(k){ Object.keys(WORDS[k]).forEach(function(x){ app.T[k][x] = WORDS[k][x]; }); });
  var t = app.t, esc = app.esc, $ = function(id){ return document.getElementById(id); }, got = null, last = '', where = '';
  var BOX = '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="7" y="20" width="34" height="24" rx="3" fill="#D9573B"/><path d="M20.500 20h7v24h-7z" fill="#F4C543"/><g class="lid"><rect x="4" y="13" width="40" height="9" rx="3" fill="#0E4F55"/><path d="M20.500 13h7v9h-7z" fill="#F4C543"/><path d="M24 13C12 13 11 3 17 3c5 0 7 6 7 10zm0 0c12 0 13-10 7-10-5 0-7 6-7 10z" fill="#F4C543"/></g></svg>';

  /* Open now or starting within two weeks. Something on its last day may already have closed, so it is left out. */
  function pool(){
    var far = new Date(+app.today); far.setDate(far.getDate() + 14);
    return app.events.filter(function(e){ return e.city === app.city() && !e.sample && e.type !== 'trade' && !(e.start && app.day(e.start) > far) && !(e.end && +app.day(e.end) < +app.today) && !(e.end && e.start !== e.end && +app.day(e.end) === +app.today); });
  }
  function paint(){
    if (where !== app.city()){ got = null; where = app.city(); }
    $('greet').hidden = false; $('greet').textContent = t('hol_hi');
    var n = pool().length; $('gift').hidden = !n; if (!n) return;
    $('gift').innerHTML = got
      ? '<div class="giftcard" role="status"><b dir="auto">'+esc(got.title)+'</b><span dir="auto">'+esc(got.where)+'</span><span>'+esc(app.when(got))+'</span><small>'+esc(t('hol_h'))+'</small><div class="fun"><button type="button" class="big teal" id="giftGo">'+esc(t('hol_go'))+'</button>'+(n > 1 ? '<button type="button" class="big" id="giftMore">'+esc(t('hol_more'))+'</button>' : '')+'</div></div>'
      : '<button type="button" class="funrow giftrow" id="giftOpen">'+BOX+'<span>'+esc(t('hol_t'))+'<small>'+esc(t('hol_s'))+'</small></span></button>';
    if (!got){ $('giftOpen').onclick = open; return; }
    $('giftGo').onclick = function(){ app.detail(got.id); };
    if (n > 1) $('giftMore').onclick = function(){ got = null; paint(); open(); };
  }
  function open(){
    var b = $('giftOpen'), p = pool(); if (!b || !p.length || b.disabled) return;
    if (p.length > 1) p = p.filter(function(e){ return e.id !== last; });
    var pick = p[Math.floor(Math.random() * p.length)], city = app.city(); last = pick.id;
    function reveal(){
      if (city !== app.city()) return; // they moved to another city meanwhile
      var r = $('gift').getBoundingClientRect(); got = pick; paint();
      if ($('v-home').hidden) return;
      app.confetti(r.left + r.width / 2, r.top + 20, 60); $('giftGo').focus({ preventScroll:true });
    }
    if (app.calm.matches){ reveal(); return; }
    b.disabled = true; b.classList.add('opening'); setTimeout(reveal, 850);
  }
  return { paint:paint, open:open, note:function(){ return '<p class="holnote">'+esc(t('hol_h'))+'</p>'; } };
};
