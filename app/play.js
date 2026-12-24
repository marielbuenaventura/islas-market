/* The fun parts: city stamps and market bingo for visitors, and a poster maker for food makers, organizers and suppliers.
   Stamps and bingo stay on this phone. Posters are drawn on this phone and never uploaded. */
window.ISLAS_PLAY = function(app){
  var WORDS = {
    en:{"fun_t": "Stamps & bingo", "my_st": "My stamps", "went": "I went!", "st_got": "New stamp: {C}!", "st_h": "Been to a market? Open it here and tap “I went!”", "bg_t": "Market bingo", "bg_h": "Spot it, tap it. Three in a row wins!", "bg_new": "New card", "bg_win": "Bingo!", "b0": "A dog", "b1": "Live music", "b2": "Something purple", "b3": "A funny hat", "b4": "Food on a stick", "b5": "A fruit you don't know", "b6": "Someone dancing", "b7": "Something spicy", "b8": "A handmade gift", "b9": "A long line", "b10": "Flowers", "b11": "Ice cream"},
    ar:{"fun_t": "أختام وبنغو", "my_st": "أختامي", "went": "ذهبتُ!", "st_got": "ختم جديد: {C}!", "st_h": "زرتَ سوقًا؟ افتحه هنا واضغط «ذهبتُ!»", "bg_t": "بنغو السوق", "bg_h": "اعثر عليه واضغط. ثلاثة في صف تفوز!", "bg_new": "بطاقة جديدة", "bg_win": "بنغو!", "b0": "كلب", "b1": "موسيقى حية", "b2": "شيء بنفسجي", "b3": "قبعة مضحكة", "b4": "طعام على عود", "b5": "فاكهة لا تعرفها", "b6": "شخص يرقص", "b7": "شيء حار", "b8": "هدية يدوية", "b9": "طابور طويل", "b10": "زهور", "b11": "آيس كريم"},
    tl:{"fun_t": "Stamps at bingo", "my_st": "Mga stamp ko", "went": "Pumunta ako!", "st_got": "Bagong stamp: {C}!", "st_h": "Nakapunta ka na sa palengke? Buksan ito rito at i-tap ang “Pumunta ako!”", "bg_t": "Bingo sa palengke", "bg_h": "Hanapin, i-tap. Tatlong magkahilera, panalo!", "bg_new": "Bagong card", "bg_win": "Bingo!", "b0": "Isang aso", "b1": "Live na musika", "b2": "Kulay-ube", "b3": "Nakakatawang sombrero", "b4": "Pagkaing nakatuhog", "b5": "Prutas na di mo kilala", "b6": "May sumasayaw", "b7": "Maanghang", "b8": "Regalong gawang-kamay", "b9": "Mahabang pila", "b10": "Mga bulaklak", "b11": "Ice cream"},
    hi:{"fun_t": "मुहर और बिंगो", "my_st": "मेरी मुहरें", "went": "मैं गया/गई!", "st_got": "नई मुहर: {C}!", "st_h": "किसी बाज़ार गए? उसे यहाँ खोलें और “मैं गया/गई!” दबाएँ", "bg_t": "बाज़ार बिंगो", "bg_h": "देखो, दबाओ। एक लाइन में तीन और जीत!", "bg_new": "नया कार्ड", "bg_win": "बिंगो!", "b0": "एक कुत्ता", "b1": "लाइव संगीत", "b2": "कुछ बैंगनी", "b3": "मज़ेदार टोपी", "b4": "सींक पर खाना", "b5": "अनजान फल", "b6": "कोई नाचता हुआ", "b7": "कुछ तीखा", "b8": "हाथ से बना तोहफ़ा", "b9": "लंबी लाइन", "b10": "फूल", "b11": "आइसक्रीम"},
    ru:{"fun_t": "Штампы и бинго", "my_st": "Мои штампы", "went": "Я там был(а)!", "st_got": "Новый штамп: {C}!", "st_h": "Были на рынке? Откройте его здесь и нажмите «Я там был(а)!»", "bg_t": "Рыночное бинго", "bg_h": "Заметил — нажми. Три в ряд — победа!", "bg_new": "Новая карточка", "bg_win": "Бинго!", "b0": "Собака", "b1": "Живая музыка", "b2": "Что-то фиолетовое", "b3": "Смешная шляпа", "b4": "Еда на палочке", "b5": "Незнакомый фрукт", "b6": "Кто-то танцует", "b7": "Что-то острое", "b8": "Подарок ручной работы", "b9": "Длинная очередь", "b10": "Цветы", "b11": "Мороженое"},
    fr:{"fun_t": "Tampons et bingo", "my_st": "Mes tampons", "went": "J'y suis allé(e) !", "st_got": "Nouveau tampon : {C} !", "st_h": "Déjà allé au marché ? Ouvrez-le ici et touchez « J'y suis allé(e) ! »", "bg_t": "Bingo du marché", "bg_h": "Repérez, touchez. Trois à la suite et c'est gagné !", "bg_new": "Nouvelle carte", "bg_win": "Bingo !", "b0": "Un chien", "b1": "Musique live", "b2": "Du violet", "b3": "Un drôle de chapeau", "b4": "À manger sur un bâton", "b5": "Un fruit inconnu", "b6": "Quelqu'un danse", "b7": "Un truc épicé", "b8": "Un cadeau fait main", "b9": "Une longue file", "b10": "Des fleurs", "b11": "Une glace"},
    zh:{"fun_t": "印章和宾果", "my_st": "我的印章", "went": "我去过！", "st_got": "新印章：{C}！", "st_h": "去过市集？在这里打开它，点“我去过！”", "bg_t": "市集宾果", "bg_h": "看到就点。三个连成一线就赢！", "bg_new": "换一张", "bg_win": "宾果！", "b0": "一只狗", "b1": "现场音乐", "b2": "紫色的东西", "b3": "好笑的帽子", "b4": "串着吃的美食", "b5": "没见过的水果", "b6": "有人跳舞", "b7": "辣的东西", "b8": "手工礼物", "b9": "长长的队伍", "b10": "鲜花", "b11": "冰淇淋"},
    es:{"fun_t": "Sellos y bingo", "my_st": "Mis sellos", "went": "¡Yo fui!", "st_got": "Nuevo sello: ¡{C}!", "st_h": "¿Fuiste a un mercado? Ábrelo aquí y toca «¡Yo fui!»", "bg_t": "Bingo del mercado", "bg_h": "Míralo, tócalo. ¡Tres en línea ganan!", "bg_new": "Otra tarjeta", "bg_win": "¡Bingo!", "b0": "Un perro", "b1": "Música en vivo", "b2": "Algo morado", "b3": "Un sombrero gracioso", "b4": "Comida en palito", "b5": "Una fruta desconocida", "b6": "Alguien bailando", "b7": "Algo picante", "b8": "Un regalo hecho a mano", "b9": "Una fila larga", "b10": "Flores", "b11": "Helado"},
    de:{"fun_t": "Stempel & Bingo", "my_st": "Meine Stempel", "went": "Ich war da!", "st_got": "Neuer Stempel: {C}!", "st_h": "Warst du auf einem Markt? Öffne ihn hier und tippe auf „Ich war da!“", "bg_t": "Markt-Bingo", "bg_h": "Sehen, tippen. Drei in einer Reihe gewinnen!", "bg_new": "Neue Karte", "bg_win": "Bingo!", "b0": "Ein Hund", "b1": "Live-Musik", "b2": "Etwas Lila", "b3": "Ein lustiger Hut", "b4": "Essen am Spieß", "b5": "Unbekanntes Obst", "b6": "Jemand tanzt", "b7": "Etwas Scharfes", "b8": "Ein Geschenk, handgemacht", "b9": "Lange Schlange", "b10": "Blumen", "b11": "Eis"},
    it:{"fun_t": "Timbri e bingo", "my_st": "I miei timbri", "went": "Ci sono stato/a!", "st_got": "Nuovo timbro: {C}!", "st_h": "Sei stato a un mercato? Aprilo qui e tocca «Ci sono stato/a!»", "bg_t": "Bingo del mercato", "bg_h": "Trovalo, toccalo. Tre in fila e vinci!", "bg_new": "Nuova scheda", "bg_win": "Bingo!", "b0": "Un cane", "b1": "Musica dal vivo", "b2": "Qualcosa di viola", "b3": "Un cappello buffo", "b4": "Cibo sullo stecco", "b5": "Un frutto mai visto", "b6": "Qualcuno che balla", "b7": "Qualcosa di piccante", "b8": "Un regalo fatto a mano", "b9": "Una lunga fila", "b10": "Fiori", "b11": "Gelato"},
    ja:{"fun_t": "スタンプとビンゴ", "my_st": "マイスタンプ", "went": "行ったよ！", "st_got": "新しいスタンプ：{C}！", "st_h": "市場に行った？ここで開いて「行ったよ！」をタップ", "bg_t": "市場ビンゴ", "bg_h": "見つけたらタップ。3つ並んだら勝ち！", "bg_new": "新しいカード", "bg_win": "ビンゴ！", "b0": "犬", "b1": "生演奏", "b2": "紫色のもの", "b3": "おもしろい帽子", "b4": "串にささった食べ物", "b5": "知らない果物", "b6": "踊っている人", "b7": "辛いもの", "b8": "手作りの贈り物", "b9": "長い行列", "b10": "お花", "b11": "アイスクリーム"},
    ko:{"fun_t": "스탬프와 빙고", "my_st": "내 스탬프", "went": "다녀왔어요!", "st_got": "새 스탬프: {C}!", "st_h": "마켓에 다녀왔나요? 여기서 열고 “다녀왔어요!”를 누르세요", "bg_t": "마켓 빙고", "bg_h": "찾으면 누르세요. 세 칸이 이어지면 승리!", "bg_new": "새 카드", "bg_win": "빙고!", "b0": "강아지", "b1": "라이브 음악", "b2": "보라색 물건", "b3": "재미있는 모자", "b4": "꼬치 음식", "b5": "처음 보는 과일", "b6": "춤추는 사람", "b7": "매운 음식", "b8": "손으로 만든 선물", "b9": "긴 줄", "b10": "꽃", "b11": "아이스크림"}
  };
  Object.keys(WORDS).forEach(function(k){ Object.keys(WORDS[k]).forEach(function(x){ app.T[k][x] = WORDS[k][x]; }); });
  var t = app.t, esc = app.esc, ART = app.art, $ = function(id){ return document.getElementById(id); };
  function pressed(b, on){ b.setAttribute('aria-pressed', on ? 'true' : 'false'); }

  /* ---- City stamps: [{ id, city }] ---- */
  var fresh = '';
  function went(){ return app.get('im_went', []); }
  function has(id){ return went().some(function(x){ return x.id === id; }); }
  function cityDone(c){ return went().some(function(x){ return x.city === c; }); }
  function count(){ return app.cities.filter(function(c){ return cityDone(c.id); }).length; }
  function stamp(cls, c, i){ return '<div class="stamp2'+cls+'" style="--r:'+((i * 7) % 25 - 12)+'deg"><i>'+ART.card(c.id)+'</i>'+esc(c.name)+'</div>'; }
  /* You can only have been to something that has already started */
  function wentBtn(e){ return e.start && app.day(e.start) > app.today ? '' : '<button type="button" class="big went" id="wentBtn" aria-pressed="'+has(e.id)+'">'+esc(t('went'))+(has(e.id) ? ' ✓' : '')+'</button>'; }
  function wireWent(e){
    var b = $('wentBtn'); if (!b) return;
    b.onclick = function(){
      var on = !has(e.id), first = on && !cityDone(e.city), c = app.cities.filter(function(x){ return x.id === e.city; })[0];
      app.set('im_went', on ? went().concat({ id:e.id, city:e.city }) : went().filter(function(x){ return x.id !== e.id; }));
      if (first){ fresh = e.city; app.show('play'); app.toast(t('st_got').replace('{C}', c.name)); app.confetti(innerWidth / 2, innerHeight / 3, 60); return; }
      pressed(b, on); b.textContent = t('went') + (on ? ' ✓' : '');
    };
  }
  function paintHome(){
    $('playGo').innerHTML = '<svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15" fill="#fff" stroke="#7A4E9E" stroke-width="3" stroke-dasharray="4 3"/><path d="m18 9 2.700 5.600 6.200.800-4.500 4.300 1.100 6.100-5.500-3-5.500 3 1.100-6.100-4.500-4.300 6.200-.800z" fill="#F2A31B"/></svg><span>'+esc(t('fun_t'))+'</span><em dir="ltr">'+count()+' / '+app.cities.length+'</em>';
  }
  $('playGo').onclick = function(){ app.show('play'); };

  /* ---- Bingo: nine of twelve things to spot, no prizes ---- */
  var PIC = ['🐶','🎵','🍇','🎩','🍡','🥭','💃','🌶️','🎁','🚶','💐','🍦'];
  var LINES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  function newCard(){
    var a = PIC.map(function(x, i){ return i; });
    for (var i = a.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; }
    var c = { items:a.slice(0, 9), hit:[] }; app.set('im_bingo', c); return c;
  }
  function wins(c){ return LINES.filter(function(l){ return l.every(function(i){ return c.hit.indexOf(i) >= 0; }); }); }
  function paintBingo(){
    var c = app.get('im_bingo', null) || newCard(), w = wins(c);
    $('bingo').innerHTML = c.items.map(function(n, i){
      var line = w.some(function(l){ return l.indexOf(i) >= 0; });
      return '<button type="button" data-i="'+i+'" class="'+(line ? 'line' : '')+'" aria-pressed="'+(c.hit.indexOf(i) >= 0)+'"><b aria-hidden="true">'+PIC[n]+'</b>'+esc(t('b' + n))+'</button>'; }).join('');
    $('bingoWin').textContent = w.length ? t('bg_win') : '';
  }
  var tab = 'stamps';
  function render(){
    if (fresh) tab = 'stamps';
    $('v-play').innerHTML = '<div class="chips" role="group">'+[['stamps','my_st'],['bingo','bg_t']].map(function(x){ return '<button type="button" class="chip" data-tab2="'+x[0]+'" aria-pressed="'+(tab === x[0])+'">'+esc(t(x[1]))+'</button>'; }).join('')+'</div>'+(tab === 'stamps' ? '<h2 class="title">'+esc(t('my_st'))+' <span dir="ltr">'+count()+' / '+app.cities.length+'</span></h2><p style="margin:0">'+esc(t('st_h'))+'</p>'+
      '<div class="stamps2">'+app.cities.map(function(c, i){ return stamp((cityDone(c.id) ? ' got' : '') + (fresh === c.id ? ' new' : ''), c, i); }).join('')+'</div>'
      : '<h2 class="title" id="bingoT">'+esc(t('bg_t'))+'</h2><p style="margin:0">'+esc(t('bg_h'))+'</p><div class="bingo" id="bingo" role="group" aria-labelledby="bingoT"></div>'+
      '<p class="title" id="bingoWin" role="status" style="text-align:center"></p><button type="button" class="cta line" id="bingoNew">'+esc(t('bg_new'))+'</button>');
    fresh = '';
    $('v-play').querySelectorAll('[data-tab2]').forEach(function(b){ b.onclick = function(){ tab = b.dataset.tab2; render(); $('v-play').querySelector('[data-tab2="'+tab+'"]').focus({ preventScroll:true }); }; });
    if (tab !== 'bingo') return;
    paintBingo();
    $('bingo').onclick = function(ev){
      var b = ev.target.closest('button'); if (!b) return;
      var c = app.get('im_bingo', null) || newCard(), i = +b.dataset.i, k = c.hit.indexOf(i), before = wins(c).length;
      if (k >= 0) c.hit.splice(k, 1); else c.hit.push(i);
      app.set('im_bingo', c); paintBingo();
      $('bingo').querySelector('[data-i="'+i+'"]').focus({ preventScroll:true });
      if (wins(c).length > before) app.confetti(innerWidth / 2, innerHeight / 2, 60);
    };
    $('bingoNew').onclick = function(){ newCard(); paintBingo(); };
  }

  /* ---- Sell: three doors and a poster maker (English only, like the profile forms) ---- */
  var APP_LINK = '<a href="https://www.islastech.tech/app/?src=islasmarket-app" target="_blank" rel="noopener">the Islas Tech app (free)</a>';
  var ROLE = {
    vendor:{ door:'I make things', sub:'Food, treats or crafts', bg:'#FBE3DB', head:'Make your stall poster', name:'What\'s your stall called?', ph:'e.g. Sunny Side Buns', line:'When?', lph:'e.g. Saturdays, 9 to 2', place:'e.g. City Park, 100 Main Street',
      go:'Get my free profile', perks:[[1,'Find markets and festivals in '+app.cities.length+' cities.'],[1,'Make a poster to share before market day.'],[1,'Cost your menu free in '+APP_LINK+'.'],[1,'Ask for a free profile, so people can follow you.'],[0,'Apply for a stall right here.']] },
    organizer:{ door:'I run a market', sub:'Markets, fairs and festivals', bg:'#CDE8E3', head:'Make your market poster', name:'What\'s your market called?', ph:'e.g. Lakeside Night Market', line:'When?', lph:'e.g. June 5, 11 to 8', place:'e.g. City Park, 100 Main Street',
      go:'Get my free page', perks:[[1,'Make a poster to share with visitors and sellers.'],[1,'Ask for a free page with your events and socials.'],[0,'Send in your own events.'],[0,'Call for vendors and pick who joins.']] },
    supplier:{ door:'I supply markets', sub:'Boxes, tents, ingredients, printing', bg:'#EDE4F5', head:'Make your van poster', name:'What\'s your business called?', ph:'e.g. Green Box Co.', line:'What do you bring?', lph:'e.g. Boxes, cups and bags',
      go:'Get my free profile', perks:[[1,'Make a poster to share with market sellers.'],[1,'Ask for a free profile that shows what you offer.'],[0,'Get quote requests in the app.']] }
  };
  var COLS = [['Red','#D9573B'],['Teal','#0F6E6A'],['Gold','#D88A0E'],['Purple','#7A4E9E'],['Green','#5F9145'],['Pink','#C23A5B']];
  var PICS = [['BBQ','satay'],['Noodles','noodles'],['Pastry','croissant'],['Pizza','pizza'],['Tart','tart'],['Dumplings','dimsum'],['Ice cream','gelato'],['Coffee','coffee'],['Cheese','cheese'],['Crafts','candle']];
  function doors(){
    return '<h2 class="title">What do you do?</h2><div class="doors" dir="ltr">'+Object.keys(ROLE).map(function(k, i){
      var R = ROLE[k], art = ART.poster(k, 'none', ['#D9573B','#0F6E6A','#7A4E9E'][i], 'noodles', ART.fest).replace(/width="1080" height="1350" viewBox="[^"]+"/, 'viewBox="'+['138 150 190 163','92 186 190 130','60 184 256 134'][i]+'" aria-hidden="true"');
      return '<button type="button" class="door" data-maker="'+k+'" style="background:'+R.bg+'">'+art+'<span><b>'+R.door+'</b><small>'+R.sub+'</small></span><i aria-hidden="true">›</i></button>'; }).join('')+'</div>';
  }
  function maker(kind){
    var R = ROLE[kind], v = $('v-maker'), st = { name:'', line:'', place:'', col:COLS[kind === 'organizer' ? 1 : kind === 'supplier' ? 3 : 0][1], pic:'noodles', fest:ART.fest }, run = 0, tapped = false;
    v.innerHTML = '<div class="maker" dir="ltr" style="display:grid;gap:14px"><h2 class="title">'+R.head+'</h2><canvas id="mkC" width="1080" height="1350" role="img" aria-label="Your poster"></canvas>'+
      '<form class="form" id="mkF" novalidate><label>'+R.name+'<input type="text" name="name" maxlength="40" placeholder="'+R.ph+'"></label><label>'+R.line+'<input type="text" name="line" maxlength="60" placeholder="'+R.lph+'"></label>'+(R.place ? '<label>Where?<input type="text" name="place" maxlength="60" placeholder="'+R.place+'"></label>' : '')+
      '<div role="group" aria-label="Colour" class="opts" id="mkCol">'+COLS.map(function(c){ return '<button type="button" data-v="'+c[1]+'" aria-label="'+c[0]+'" aria-pressed="'+(c[1] === st.col)+'" style="background:'+c[1]+'"></button>'; }).join('')+'</div>'+
      (kind === 'supplier' ? '' : '<div role="group" aria-label="Picture" class="opts" id="mkPic">'+PICS.map(function(c){ return '<button type="button" data-v="'+c[1]+'" aria-label="'+c[0]+'" aria-pressed="'+(c[1] === st.pic)+'">'+ART.food(c[1])+'</button>'; }).join('')+'</div>')+
      '<button type="button" class="chip" id="mkFest" aria-pressed="'+st.fest+'" style="justify-self:start">'+(ART.fest ? 'Holiday' : 'Season')+' look</button>'+
      '<p class="err" role="alert"></p><button class="big" type="submit">Get my poster</button></form><p class="fine" style="margin:0">Your poster is made on your phone. We don\'t keep a copy, and it doesn\'t show in the app. Share it on your socials, or print it.</p>'+
      '<div class="card"><h3>What you can do here</h3><ul class="perks">'+R.perks.map(function(p){ return '<li><em class="'+(p[0] ? '' : 'soon')+'">'+(p[0] ? 'Now' : 'Soon')+'</em><span>'+p[1]+'</span></li>'; }).join('')+'</ul><button type="button" class="cta" id="mkGo">'+R.go+'</button>'+app.desk(kind).html+'</div></div>';
    app.show('maker');
    var f = $('mkF'), cv = $('mkC');
    f.name.oninput = function(){ st.name = this.value.trim(); draw(); };
    f.line.oninput = function(){ st.line = this.value.trim();
      // No Christmas trees on a June poster, unless they ask for them
      if (ART.fest && !tapped){ st.fest = !/\b(feb|mar|apr|may|jun|jul|aug|sep|oct|nov)[a-z]*\.?\s*\d|\d\s*(feb|mar|apr|may|jun|jul|aug|sep|oct|nov)/i.test(st.line); pressed($('mkFest'), st.fest); }
      draw(); };
    if (R.place) f.elements.place.oninput = function(){ st.place = this.value.trim(); draw(); };
    pick('mkCol', 'col'); if (kind !== 'supplier') pick('mkPic', 'pic');
    function pick(id, key){ $(id).onclick = function(ev){ var b = ev.target.closest('button'); if (!b) return; st[key] = b.dataset.v; this.querySelectorAll('button').forEach(function(x){ pressed(x, x === b); }); draw(); }; }
    $('mkFest').onclick = function(){ tapped = true; st.fest = !st.fest; pressed(this, st.fest); draw(); };
    app.desk(kind).wire(v);
    $('mkGo').onclick = function(){ app.create(kind, st.name); };
    f.onsubmit = function(ev){
      ev.preventDefault();
      if (!f.elements.name.value.trim()){ f.querySelector('.err').textContent = 'Give it a name first.'; f.elements.name.focus(); return; }
      f.querySelector('.err').textContent = '';
      cv.toBlob(function(blob){
        if (!blob){ app.toast('That didn\'t work. Please try again.'); return; }
        var file = new File([blob], 'my-market-poster.png', { type:'image/png' });
        if (navigator.canShare && navigator.canShare({ files:[file] })) navigator.share({ files:[file] }).catch(function(e){ if (e.name !== 'AbortError') save(blob); });
        else save(blob);
      }, 'image/png');
    };
    function save(blob){ var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'my-market-poster.png'; document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 1000); app.toast('Poster saved'); }
    draw();
    if (document.fonts) Promise.all([document.fonts.load('650 90px Fraunces'), document.fonts.load('600 40px "Noto Sans"')]).then(draw, function(){});

    function draw(){
      var my = ++run, img = new Image();
      img.onload = function(){
        if (my !== run) return; // a newer picture is on its way
        var g = cv.getContext('2d'); g.drawImage(img, 0, 0, 1080, 1350); g.textAlign = 'center'; g.fillStyle = '#1F2A27';
        words(g, st.name || R.ph.replace('e.g. ', ''), 540, st.line && st.place ? 1050 : st.line || st.place ? 1070 : 1105, 960, st.line && st.place ? 140 : 170, 100, '650 $px Fraunces, Georgia, serif');
        if (st.line && st.place) words(g, st.place, 540, 1240, 960, 52, 44, '500 $px "Noto Sans", sans-serif');
        if (st.line || st.place) words(g, st.line || st.place, 540, st.line && st.place ? 1170 : 1215, 960, 60, 48, '600 $px "Noto Sans", sans-serif');
        g.fillStyle = '#4A5753'; g.font = '500 30px "Noto Sans", sans-serif'; g.fillText('Made with Islas Market · islasmarket.com', 540, 1310);
        if (kind === 'supplier'){ g.fillStyle = st.col; words(g, st.name || 'Your name', 465, 655, 420, 130, 62, '650 $px Fraunces, Georgia, serif'); }
      };
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(ART.poster(kind, app.city(), st.col, st.pic, st.fest));
    }
  }
  /* Centre words on (x, y): biggest size that fits the box on one or two lines */
  function words(g, s, x, y, w, h, size, font){
    for (var lines;; size -= 4){
      g.font = font.replace('$', size); lines = [s];
      if (g.measureText(s).width > w){
        var parts = s.split(' '), best = null;
        for (var i = 1; i < parts.length; i++){ var a = parts.slice(0, i).join(' '), b = parts.slice(i).join(' '), m = Math.max(g.measureText(a).width, g.measureText(b).width); if (!best || m < best.m) best = { m:m, l:[a, b] }; }
        if (best) lines = best.l;
      }
      if (size <= 20 || (lines.length * size * 1.1 <= h && lines.every(function(q){ return g.measureText(q).width <= w; }))) break;
    }
    g.textBaseline = 'middle';
    lines.forEach(function(q, i){ g.fillText(q, x, y + (i - (lines.length - 1) / 2) * size * 1.1, w); });
    g.textBaseline = 'alphabetic';
  }

  return { open:function(x){ tab = x; }, render:render, paintHome:paintHome, wentBtn:wentBtn, wireWent:wireWent, doors:doors, maker:maker };
};
