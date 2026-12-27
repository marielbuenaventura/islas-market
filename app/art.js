/*
 * Islas Market illustrations: one landmark and one local food per city, plus the market street scene.
 * Drawn for Islas Market as inline SVG, so there are no photo licences and nothing extra to download.
 * To add a city: add a line to CITY (sky, main, shade, light, food) and a drawing to LAND (120 x 100 box, ground at y=100).
 * A city with no drawing gets the plain skyline.
 */
(function(){
  var S = '#FBF6EE', INK = '#1F2A27', TEAL = '#0F6E6A', DEEP = '#0A4F4C', MANGO = '#F2A31B', CORAL = '#D9573B', UBE = '#7A4E9E', LEAF = '#5F9145', CRUST = '#D98E3B', BROWN = '#8A4B22';

  /* id: [sky, main, shade, light, food] */
  var CITY = {
    toronto:['#FFD27A','#0F6E6A','#0A4F4C','#FFF1D2','tart'],
    newyork:['#A9D8EA','#3E9C85','#2A7465','#FFD27A','pizza'],
    dubai:['#F7A488','#8E3B4E','#6E2A3D','#FFE3C9','dates'],
    abudhabi:['#8FD6CC','#FFFFFF','#CFE6E1','#F2A31B','coffee'],
    london:['#B9D3E8','#7A4A2E','#5B3420','#F2C46B','pie'],
    paris:['#F6BFC4','#5C4A72','#43345A','#FFE9D6','croissant'],
    hongkong:['#F58A6B','#1F5F7A','#17485E','#FFD27A','dimsum'],
    mumbai:['#FFC15E','#B2542F','#8C3D20','#FFE6B0','samosa'],
    moscow:['#BFE0EC','#C8452F','#98301F','#F2A31B','blini'],
    manila:['#8ED3C0','#F7E3C0','#D9B98A','#C8452F','halohalo'],
    taipei:['#C9B6E4','#2C7A6B','#1E5A4F','#E9F3C9','boba'],
    singapore:['#FFB59A','#22637A','#184B5E','#FFF1D2','noodles'],
    kualalumpur:['#A9DDB6','#4B6C86','#36526A','#F4FAFF','satay'],
    munich:['#A9D0F0','#B4532F','#8B3C20','#3E8E7E','pretzel'],
    zurich:['#9CCBE8','#E9DFC9','#C5B798','#3F7D6B','cheese'],
    barcelona:['#FFD68A','#B8693B','#8F4C27','#D9573B','paella'],
    milan:['#F4B7C5','#FFF6EA','#DDC9B4','#A8557A','gelato'],
    tokyo:['#BFDDF2','#DB4A35','#A93423','#FFFFFF','onigiri'],
    seoul:['#C6E2B0','#2F6F5E','#214F43','#D9573B','bibimbap'],
    shanghai:['#D3B7E6','#A0356B','#76244E','#FFD27A','bao'],
    vancouver:['#A8DCE0','#2F7F86','#1F5F66','#FFFFFF','sushi'],
    montreal:['#C9D2F0','#7B7F93','#5B5F75','#FFE3A8','poutine'],
    calgary:['#FFCF9A','#B4472F','#8A3422','#FFF1D2','blini'],
    ottawa:['#BFE3D0','#B99A6B','#957849','#3E8E7E','beavertail'],
    losangeles:['#FFB88C','#F3E4CC','#D6BE9A','#C8452F','taco'],
    chicago:['#A9CDEB','#33475E','#22334A','#CFE3F2','hotdog'],
    sanfrancisco:['#BCE0E8','#D2492F','#A93520','#FFE3C9','sourdough'],
    lasvegas:['#C5A3E0','#8A3F8F','#642B69','#FFD766','burger'],
    houston:['#A6D8F2','#4C6A8C','#35506F','#FFFFFF','brisket'],
    orlando:['#FFD98A','#1F8A9C','#156776','#FFFFFF','orange'],
    sharjah:['#F9C48D','#2C7DA0','#1C5C7A','#F8E9CC','shawarma'],
    cebu:['#9ED8E8','#C9A06A','#A27C48','#C8452F','lechon'],
    davao:['#FFD27A','#4E8F5B','#37703F','#F7E3C0','durian'],
    baguio:['#C6E3C0','#E9A0A0','#C87878','#FFF4EA','strawberry']
  };
  var PLAIN = ['#FFD27A','#0F6E6A','#0A4F4C','#FFF1D2','noodles'];

  function r(x, y, w, h, f, rx){ return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+f+'"'+(rx ? ' rx="'+rx+'"' : '')+'/>'; }
  function p(d, f){ return '<path d="'+d+'" fill="'+f+'"/>'; }
  function l(d, s, w){ return '<path d="'+d+'" fill="none" stroke="'+s+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function c(x, y, q, f){ return '<circle cx="'+x+'" cy="'+y+'" r="'+q+'" fill="'+f+'"/>'; }
  function e(x, y, a, b, f){ return '<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+f+'"/>'; }
  function each(a, fn){ return a.map(fn).join(''); }
  function win(x, y, cols, rows, dx, dy, f){ var o = ''; for (var i = 0; i < cols; i++) for (var j = 0; j < rows; j++) o += r(x + i*dx, y + j*dy, 2.4, 3.4, f); return o; }

  /* Landmarks. m = main, d = shade, w = light */
  var LAND = {
    toronto:function(m,d,w){ return r(82,46,16,54,d)+r(99,58,15,42,m)+win(85,51,3,8,4.4,6,w)+r(8,62,13,38,d)+win(10.5,66,2,5,5,6,w)+
      p('M18 100a24 21 0 0 1 48 0z',w)+l('M24 90q18-13 36 0M42 79v21',m,1.4)+
      p('M56.5 100 59 40h4l2.5 60z',m)+r(60.2,6,1.6,26,m)+p('M50 38q11-9 22 0l-3 6H53z',d)+r(50,37,22,2.6,w)+r(58.5,25,5,8,m,1); },
    newyork:function(m,d,w){ var N = '#54648A', K = '#3F4C6E';
      return r(4,66,16,34,K)+win(7,70,2,5,5.5,6,w)+r(104,58,14,42,N)+win(107,62,2,6,5,6,w)+
      p('M31.4 4h1.2l1 14h-3.2z',K)+r(28,18,8,8,N)+r(25,26,14,10,N)+r(21,36,22,64,N)+r(16,62,32,38,K)+l('M27 38v24M32 28v34M37 38v24',w,1.1)+win(20,68,5,5,5.6,6,w)+
      r(66,82,34,18,'#C9A27A')+r(70,72,26,11,'#E0BE94')+r(63,96,40,4,'#A98058')+
      p('M75 73q-1-16 3-28h11q5 13 4 28z',m)+p('M84 45h5q5 13 4 28h-7q1-15-2-28z',d)+l('M79 50q-1 11-1 21M83 51q1 10 0 20',d,1.1)+
      p('M78 47 71 23l4-1.400 8 22z',m)+p('M70 20h7l-1.500 5h-4z',d)+p('M73.500 7q6 7 2.500 13h-5q-3.500-6 2.500-13z',MANGO)+
      r(88,49,8,12,d,1)+c(83.500,38,5.500,m)+p('M77.500 35.500h12v-3h-12z',d)+l('M78.500 32l-3.500-5M81.500 31l-1.200-6M85 31l1-6M88 32l3.500-5',m,1.700); },
    dubai:function(m,d,w){ return r(12,66,13,34,d)+r(26,56,10,44,m)+win(14.5,71,2,4,5,7,w)+
      p('M59.2 2h1.6L62 30h3v18h4v20h4v32H47V72h4V54h4V36h3z',m)+p('M60.8 2 62 30h3v18h4v20h4v32H60z',d)+
      p('M88 100V46q24 20 22 54z',w)+l('M88 100V38M88 58q12 6 17 14M88 76q14 2 21 8',m,1.8); },
    abudhabi:function(m,d,w){ return each([16,104],function(x){ return r(x-3,40,6,60,m)+r(x-5,54,10,3,d)+r(x-2,28,4,14,m)+p('M'+(x-3)+' 28q3-10 6 0z',w); })+
      r(26,72,68,28,m)+each([36,84],function(x){ return p('M'+(x-9)+' 72q-3-12 9-18q12 6 9 18z',m)+l('M'+x+' 54v-6',w,1.6); })+
      p('M44 72q-5-22 16-32q21 10 16 32z',m)+p('M60 40q21 10 16 32H64q4-20-4-32z',d)+l('M60 40v-9',w,2)+
      each([32,46,60,74,88],function(x){ return p('M'+(x-4)+' 100V86q4-8 8 0v14z',d); }); },
    london:function(m,d,w){ return '<circle cx="88" cy="68" r="24" fill="none" stroke="'+S+'" stroke-width="2.4"/>'+l('M88 44v48M64 68h48M71 51l34 34M105 51 71 85M88 68l-10 32M88 68l10 32',S,1.2)+each([0,1,2,3,4,5,6,7],function(i){ var a = i*Math.PI/4; return c((88+24*Math.cos(a)).toFixed(1),(68+24*Math.sin(a)).toFixed(1),2.6,CORAL); })+
      r(6,74,46,26,d)+win(10,79,3,3,5,7,w)+r(30,30,18,70,m)+p('M30 22h18l-4-6-5-14-5 14z',d)+r(28.5,22,21,22,m)+c(39,33,8,S)+l('M39 33v-5M39 33l3.5 2',INK,1.5)+l('M35 50v46M39 50v46M43 50v46',w,1); },
    paris:function(m,d,w){ return r(6,78,26,22,w)+r(88,74,26,26,w)+p('M4 78l4-7h22l4 7z',d)+p('M86 74l4-7h22l4 7z',d)+win(10,83,4,2,5.5,8,m)+win(92,80,4,2,5.5,8,m)+
      p('M58.5 8h3l1 22 4 24 6 20 10 26H70q-3-14-10-14t-10 14H37.5l10-26 6-20 4-24z',m)+r(50,52,20,3.4,d)+r(43,72,34,4,d)+l('M56 34l8 14M64 34l-8 14M54 58l14 12M66 58 52 70',w,1.1)+r(59.3,1,1.4,8,m); },
    hongkong:function(m,d,w){ return p('M-30 100 0 72q18-22 36-8t30-10 54 24l26 22z','#2F8F7B')+r(20,42,14,58,m)+win(23,47,2,8,5.5,6,w)+
      p('M46 100V34L58 18v82z',m)+p('M58 18 70 34v66H58z',d)+l('M46 34l24 18M70 34 46 52M46 68l24-16M46 52l24 16M46 84l24-16M58 18V6M54 24V12',w,1.2)+r(76,50,13,50,d)+win(79,55,2,7,5,6,w)+
      p('M92 92h24l-4 8H96z',BROWN)+p('M94 90q-2-18 9-28v28z',CORAL)+p('M105 90V66q10 8 10 24z',CORAL)+l('M95 82h8M97 74h6M105 82h9M105 75h7',w,1); },
    mumbai:function(m,d,w){ return p('M14 100V52h92v48z',m)+r(12,48,96,5,d)+p('M40 48V40h40v8z',m)+p('M46 40q0-14 14-18q14 4 14 18z',d)+each([18,102],function(x){ return r(x-5,36,10,64,m)+p('M'+(x-6)+' 36q0-9 6-12q6 3 6 12z',d)+l('M'+x+' 24v-4',d,1.5); })+each([42,78],function(x){ return p('M'+(x-4)+' 42q0-7 4-9q4 2 4 9z',w); })+
      p('M46 100V74q0-14 14-18q14 4 14 18v26z',d)+p('M50 100V76q0-11 10-14q10 3 10 14v24z',w)+each([32,88],function(x){ return p('M'+(x-6)+' 100V80q0-7 6-9q6 2 6 9v20z',w); }); },
    moscow:function(m,d,w){ function on(x,y,s,a,b){ return p('M'+(x-s*.7)+' '+y+'q-'+(s*.9)+'-'+(s*.9)+' '+(s*.7)+'-'+(s*1.9)+'q'+(s*1.6)+' '+s+' '+(s*.7)+' '+(s*1.9)+'z',a)+l('M'+(x-s*.5)+' '+(y-s*.35)+'L'+(x+s*.4)+' '+(y-s*1.05),b,1.8)+l('M'+x+' '+(y-s*1.9)+'v-5',w,1.4); }
      return r(20,72,80,28,m)+r(24,46,13,54,m)+on(30.5,46,9.5,'#2F8F7B',S)+r(83,46,13,54,m)+on(89.5,46,9.5,'#3E7CB1',S)+r(40,58,12,42,d)+on(46,58,8.5,w,m)+r(68,58,12,42,d)+on(74,58,8.5,LEAF,S)+
      p('M52 100V44l8-26 8 26v56z',m)+on(60,20,6.5,w,m)+each([26,42,57,74,88],function(x){ return p('M'+x+' 100V88q3-6 6 0v12z',S); })+l('M22 78h76',S,1.5); },
    manila:function(m,d,w){ function palm(x,h){ return l('M'+x+' 100q3-'+(h/2)+' 0-'+h,BROWN,2.8)+each([[-15,2],[-11,-9],[0,-13],[11,-9],[15,2]],function(q){ return l('M'+x+' '+(100-h)+'q'+(q[0]*.6)+' '+(q[1]-6)+' '+q[0]+' '+(q[1]+5),LEAF,3.2); }); }
      return palm(14,52)+r(34,58,46,42,m)+p('M32 58 57 40l25 18z',d)+c(57,68,6.5,w)+c(57,68,3.5,S)+p('M50 100V86q7-9 14 0v14z',w)+each([38,70],function(x){ return p('M'+x+' 100V88q3-5 6 0v12z',d); })+
      r(80,36,18,64,m)+r(78,52,22,3,d)+r(78,74,22,3,d)+p('M79 36q0-14 10-17q10 3 10 17z',w)+l('M89 19v-8M86 14h6',d,1.6)+each([42,60,82],function(y){ return p('M86 '+(y+8)+'v-5q3-4 6 0v5z',d); })+palm(110,38); },
    taipei:function(m,d,w){ var o = r(14,68,14,32,d)+r(29,58,12,42,w)+r(82,62,14,38,d)+r(97,72,13,28,w)+win(17,73,2,4,5,6,w)+win(85,67,2,5,5,6,w)+p('M48 100 51 78h18l3 22z',d); for (var i = 0; i < 6; i++){ var y = 78 - i*8.5, k = 1 - i*.045; o += p('M'+(60-8*k)+' '+y+'L'+(60-12*k)+' '+(y-7.6)+'h'+(24*k)+'L'+(60+8*k)+' '+y+'z',m)+r(60-12*k,y-8.5,24*k,1.5,w); } return o+r(55,20,10,7,d)+r(57,13,6,7,m)+l('M60 13V2',m,2); },
    singapore:function(m,d,w){ return each([26,52,78],function(x){ return p('M'+x+' 100l3-56h10l3 56z',m)+p('M'+(x+8)+' 44h5l3 56h-6z',d)+l('M'+(x+4)+' 56h5M'+(x+3.5)+' 66h6M'+(x+3)+' 76h6.5M'+(x+2.5)+' 86h7',w,1.3); })+
      p('M12 36q48-5 100-4q-4 11-18 12H26q-10-1-14-8z',w)+l('M14 37q48-5 96-4',d,1.5)+each([32,46,60,74,88],function(x){ return c(x,33,3,LEAF); })+
      each([8,112],function(x){ return l('M'+x+' 100V74M'+x+' 80l-7-8M'+x+' 80l7-8',UBE,2.2)+e(x,72,9,2.6,UBE); }); },
    kualalumpur:function(m,d,w){ return r(8,70,14,30,d)+r(98,64,14,36,d)+win(11,75,2,4,5,6,w)+win(101,69,2,5,5,6,w)+each([42,78],function(x){ return p('M'+(x-10)+' 100V52h2V38h3V27h2l3-13 3 13h2v11h3v14h2v48z',m)+p('M'+x+' 14l3 13h2v11h3v14h2v48H'+x+'z',d)+l('M'+x+' 14V4',m,1.5)+l('M'+(x-7)+' 60h14M'+(x-7)+' 70h14M'+(x-7)+' 80h14M'+(x-7)+' 90h14M'+(x-5)+' 46h10M'+(x-3)+' 34h6',w,1.3); })+r(51,62,18,4,w)+l('M54 76l6-10 6 10',w,1.5); },
    munich:function(m,d,w){ return p('M46 100V58l14-14h40l10 14v42z',d)+p('M44 60 58 40h44l12 20z',m)+each([24,48],function(x){ return r(x-9,34,18,66,m)+r(x-10,34,20,3,S)+p('M'+(x-9)+' 34q-2-12 9-17q11 5 9 17z',w)+l('M'+x+' 17v-7',MANGO,2)+c(x,46,4.5,S)+l('M'+x+' 46v-3',INK,1.2)+each([58,76],function(y){ return p('M'+(x-3)+' '+(y+11)+'V'+y+'q3-5 6 0v11z',S); }); })+each([68,82,96],function(x){ return p('M'+x+' 90V74q3-5 6 0v16z',S); }); },
    zurich:function(m,d,w){ return p('M-28 100 0 66l20-28 14 18 24-38 26 40 12-14 24 32 22 24z','#5E8FB0')+p('M58 18 46 37l7-3 5 6 5-6 8 4zM20 38l-8 11 7-2 5 4 4-3z',S)+
      r(28,66,64,34,m)+p('M24 68 36 52h48l12 16z',CORAL)+each([44,76],function(x){ return r(x-8,40,16,60,m)+r(x,40,8,60,d)+p('M'+(x-9)+' 40q1-15 9-19q8 4 9 19z',w)+l('M'+x+' 21v-7',MANGO,1.8)+p('M'+(x-3)+' 58V50q3-5 6 0v8zM'+(x-3)+' 78V68q3-5 6 0v10z',DEEP); })+p('M54 100V84q6-8 12 0v16z',DEEP); },
    barcelona:function(m,d,w){ return each([[26,34],[94,34],[42,16],[78,16]],function(q,i){ var x = q[0], y = q[1], f = i % 2 ? d : m; return p('M'+(x-8)+' 100V'+(y+34)+'Q'+(x-6)+' '+(y+10)+' '+x+' '+y+'Q'+(x+6)+' '+(y+10)+' '+(x+8)+' '+(y+34)+'V100z',f)+c(x,y-1,2.8,w)+each([18,28,38,48,58],function(k){ return y+k < 92 ? l('M'+(x-3)+' '+(y+k)+'h6',S,1.5) : ''; }); })+
      p('M50 100V44q4-20 10-32q6 12 10 32v56z',m)+l('M60 12V3M56.5 6.5h7',w,2)+c(60,58,6,S)+c(60,58,3.5,TEAL)+p('M44 100q2-22 16-28q14 6 16 28z',d)+p('M53 100q1-13 7-17q6 4 7 17z',S); },
    milan:function(m,d,w){ return p('M8 100V68L32 54 46 42 60 30l14 12 14 12 24 14v32z',m)+each([[8,68],[22,60],[34,52],[47,41],[60,29],[73,41],[86,52],[98,60],[112,68]],function(q){ return p('M'+(q[0]-2.5)+' 100V'+q[1]+'l2.5-15 2.5 15V100z',d); })+c(60,54,5.5,w)+each([[60,9],[40.5,6],[79.5,6],[28,5],[92,5]],function(q,i){ var h = i ? 80 : 72; return p('M'+(q[0]-q[1]*.7)+' 100V'+h+'q'+(q[1]*.7)+'-8 '+(q[1]*1.4)+' 0v'+(100-h)+'z',w); })+c(60,11,2,MANGO); },
    tokyo:function(m,d,w){ return p('M0 100 34 50q6-5 12 0l34 50z','#6E93B5')+p('M34 50q6-5 12 0l9 13-6-2-4 5-5-5-5 5-4-5-6 2z',S)+r(96,64,16,36,'#4E6F8F')+win(99,69,3,4,4.5,6,w)+
      p('M73 4h2l1.5 26 3 22 5 20 9 28H83q-3-13-9-13t-9 13H54.5l9-28 5-20 3-22z',m)+r(67,48,14,5,w)+r(62,69,24,4,w)+l('M71 32h6M69 42h10M67 60l14 6M81 60l-14 6',w,1.5)+r(69.5,25,9,4,d); },
    seoul:function(m,d,w){ return p('M-26 100 0 82q30-30 62-30t58 34l20 14z','#7FB069')+r(66,18,5,40,S)+p('M58 24h21l-4 9H62z',w)+r(60,20,17,4,INK)+l('M68.5 20V4',S,2)+
      r(18,76,72,24,'#B8432C')+p('M8 78q10-2 14-12h64q4 10 14 12z',m)+p('M22 66q8-2 11-9h42q3 7 11 9z',d)+l('M8 78h92',w,2)+each([26,42,58,74],function(x){ return r(x,84,8,16,x===42||x===58?DEEP:S); }); },
    shanghai:function(m,d,w){ return r(4,64,14,36,d)+win(7,69,2,5,5,6,w)+p('M86 100V34q2-14 14-20q8 30 8 86z','#4F6D9A')+l('M91 42q8-2 12-6M91 58h14M91 74h15',w,1.3)+r(72,58,12,42,d)+win(74.5,63,2,6,5,6,w)+
      l('M46 74 34 100M46 74l12 26',m,3.5)+r(43,30,6,60,m)+l('M46 24V3',m,2)+c(46,24,5,m)+c(46,42,9.5,m)+c(46,76,13,m)+c(42.5,38.5,3,w)+c(41,71,4,w)+l('M35 78h22',w,1.5); },
    vancouver:function(m,d,w){ return p('M-30 100 6 48l16 18 22-34 24 32 16-16 38 52z','#6F9DB5')+p('M44 32 33 49l7-3 5 5 5-5 7 1zM6 48l-7 10 7-2 6 3 3-1z',S)+r(8,58,14,42,m)+win(11,63,2,6,5,6,w)+r(92,52,14,48,d)+win(95,57,2,7,5,6,w)+r(80,46,8,54,m)+p('M76 40h16l-3 7H79z',d)+l('M84 40V26',d,1.6)+
      r(20,90,66,10,d)+each([24,37,50,63],function(x){ return p('M'+x+' 90q2-18 10-27q1 14 8 27z',S)+l('M'+(x+10)+' 63v27','#C9D9DC',1.2); })+l('M20 94h66',w,1.4); },
    montreal:function(m,d,w){ return p('M-30 100Q20 40 66 58T150 100z','#6FA37A')+l('M99 66V46M93 52h12',S,2.4)+r(44,56,28,44,d)+p('M42 58 58 44l16 14z',d)+
      each([34,82],function(x){ return r(x-10,34,20,66,m)+r(x-11,33,22,3,w)+r(x-11,56,22,2.4,d)+each([-10,-3.4,3.2,8],function(k){ return r(x+k,26,2.6,8,m); })+p('M'+(x-4)+' 53V44q4-6 8 0v9z',d)+p('M'+(x-4)+' 76V66q4-6 8 0v10z',w); })+
      c(58,64,6,w)+l('M58 58v12M52 64h12',d,1.2)+each([48,58,68],function(x){ return p('M'+(x-4)+' 100V84q4-7 8 0v16z',w); }); },
    calgary:function(m,d,w){ return p('M-30 100 4 60l16 14 24-30 22 28 20-18 44 46z','#8FA9C4')+p('M44 44 34 57l7-2 5 4 5-4 5 1z',S)+r(6,64,14,36,'#4B6C86')+win(9,69,2,4,5,6,w)+
      p('M42.500 100 44 38h6l1.500 62z',m)+p('M36 38q11 6 22 0l3-10H33z',d)+r(32,25,30,4,m)+win(37,30,5,1,4.6,6,w)+p('M36 25q11-10 22 0z',m)+l('M47 20V4',d,2)+
      p('M66 100V82q26 14 46-4v22z',d)+p('M64 78q24 22 50-6v8q-26 24-50 6z',S)+each([72,82,92,102],function(x){ return r(x,92,5,8,w); }); },
    ottawa:function(m,d,w){ return r(8,68,100,32,m)+p('M6 68l8-14h88l8 14z',w)+each([18,98],function(x){ return r(x-7,54,14,46,m)+p('M'+(x-8)+' 54l8-18 8 18z',w); })+win(28,75,3,2,6,10,d)+win(76,75,3,2,6,10,d)+
      r(49,30,18,70,m)+r(47,48,22,3,d)+r(47,28,22,3,d)+p('M49 28 58 4l9 24z',w)+l('M58 5V-3',d,1.4)+p('M58-3h8v5h-8z',CORAL)+c(58,39,6.5,S)+l('M58 39v-4M58 39l3 2',INK,1.3)+p('M51 100V84q7-10 14 0v16z',d)+win(53,56,3,3,4.5,7,d); },
    losangeles:function(m,d,w){ function palm(x,h){ return l('M'+x+' 100q3-'+(h/2)+' 0-'+h,BROWN,2.4)+each([[-13,4],[-9,-6],[0,-10],[9,-6],[13,4]],function(q){ return l('M'+x+' '+(100-h)+'q'+(q[0]*.6)+' '+(q[1]-5)+' '+q[0]+' '+(q[1]+4),LEAF,3); }); }
      return p('M-30 100V82q24-20 48-8t40-14 44 10 58 10v20z','#C98A5A')+r(28,76,56,24,m)+win(33,81,4,2,5,8,d)+win(65,81,4,2,5,8,d)+r(45,32,22,68,m)+r(60,32,7,68,d)+win(49,38,3,8,4.5,7,'#8FA9B8')+r(47,26,18,6,d)+p('M47 26l9-15 9 15z',m)+l('M56 12V4',d,1.6)+p('M50 100V88h12v12z',d)+palm(14,66)+palm(22,48)+palm(96,58)+palm(108,42); },
    chicago:function(m,d,w){ return '<circle cx="98" cy="74" r="18" fill="none" stroke="#fff" stroke-width="2.4"/>'+l('M98 56v36M80 74h36M85 61l26 26M111 61 85 87M98 74l-8 26M98 74l8 26','#fff',1.2)+r(4,62,16,38,'#5E7F9C')+win(7,67,2,5,5.5,6,w)+r(22,52,12,48,'#7A95AE')+win(25,57,2,6,4.5,6,w)+
      r(38,56,34,44,m)+r(38,38,26,20,m)+r(46,16,18,24,m)+r(56,16,8,84,d)+l('M50 16V2M60 16V5',INK,1.8)+win(41,62,4,5,4,7,w)+win(49,21,2,4,4,6,w)+win(41,43,3,2,4,6,w)+
      e(76,96,22,3,'#1F2A27" fill-opacity=".2')+p('M56 96q0-17 20-17t20 17q-6 1-9-3-11-6-22 0-3 4-9 3z','#DCE8EF')+l('M62 87q5-5 13-5','#fff',2.4); },
    sanfrancisco:function(m,d,w){ return p('M-30 100V80q26-22 52-8t54-10 74 20v18z','#7FA86B')+r(-30,92,180,8,'#5FA3B8')+l('M-30 62Q4 74 28 26Q58 92 92 26Q112 72 150 62',m,2.4)+each([4,12,20,36,44,52,60,68,76,84,100,108],function(x){ var y = x < 28 ? 26 + (28-x)*1.350 : x < 92 ? 58 - Math.abs(60-x)*Math.abs(60-x)/33 : 26 + (x-92)*1.500; return l('M'+x+' '+Math.max(28,y).toFixed(1)+'V78',m,.9); })+
      each([28,92],function(x){ return r(x-6,20,4,78,m)+r(x+2,20,4,78,d)+each([22,36,50,64],function(y){ return r(x-6,y,12,3.4,d); })+r(x-8,90,16,10,'#A8A296'); })+r(-30,76,180,5,m)+r(-30,80,180,2,d)+p('M-30 72q14-8 26-2t22 0v5h-48zM70 88q12-8 24-2t26-2v8H70z','#fff" fill-opacity=".75'); },
    lasvegas:function(m,d,w){ return p('M-30 100V84q30-14 60-4t60-6 60 6v20z','#C77B5A')+'<circle cx="94" cy="66" r="22" fill="none" stroke="'+S+'" stroke-width="2.4"/>'+l('M94 44v44M72 66h44M78 50l32 32M110 50 78 82M94 66l-9 34M94 66l9 34',S,1.1)+each([0,1,2,3,4,5,6,7],function(i){ var a = i*Math.PI/4; return c((94+22*Math.cos(a)).toFixed(1),(66+22*Math.sin(a)).toFixed(1),2.6,[MANGO,CORAL,TEAL][i%3]); })+
      p('M49 100 53 30h6l4 70z',S)+p('M53 30h6l1 18h-8z','#E6DAEC')+p('M43 30h26l-4 8H47z',m)+r(45,22,22,8,d,2)+win(48,24.500,4,1,5,6,w)+l('M56 22V2',d,2)+p('M2 100 24 58l22 42z',d)+p('M24 58 46 100H30z',m)+l('M9 90h30M14 80h20M19 70h10',w,1.2)+star(24,51,.9,w)+r(58,84,24,16,m)+win(61,88,4,1,5,6,w); },
    houston:function(m,d,w){ return r(4,58,18,42,m)+win(7,63,2,5,6,6,w)+r(24,36,16,64,d)+win(27,41,2,9,6,6,w)+p('M24 36l16-10v10z',d)+r(42,62,14,38,m)+win(45,67,2,5,5,6,w)+
      r(92,30,5,70,'#8FA3B3')+l('M92 36l5 8-5 8 5 8-5 8 5 8-5 8 5 8M82 50h12M82 70h12','#5E7488',1.6)+p('M68 88V34q0-16 9-26q9 10 9 26v54z',S)+p('M77 8q9 10 9 26v54h-6q3-40-3-80z','#DDE5EA')+p('M71 20q2-7 6-12q4 5 6 12z',CORAL)+r(68,40,18,5,CORAL)+c(77,30,3.6,'#2C7DA0')+p('M68 68 58 88v6h10zM86 68l10 20v6H86z',CORAL)+r(70,88,14,5,INK)+r(56,97,46,3,'#5E7488')+p('M71 93h12l-6 9z',MANGO); },
    orlando:function(m,d,w){ function palm(x,h){ return l('M'+x+' 100q3-'+(h/2)+' 0-'+h,BROWN,2.6)+each([[-14,4],[-10,-7],[0,-11],[10,-7],[14,4]],function(q){ return l('M'+x+' '+(100-h)+'q'+(q[0]*.6)+' '+(q[1]-5)+' '+q[0]+' '+(q[1]+4),LEAF,3.2); }); }
      return '<circle cx="56" cy="46" r="36" fill="none" stroke="'+S+'" stroke-width="3.4"/><circle cx="56" cy="46" r="30" fill="none" stroke="'+m+'" stroke-width="1.4"/>'+each([0,1,2,3,4,5],function(i){ var a = i*Math.PI/6; return l('M'+(56-36*Math.cos(a)).toFixed(1)+' '+(46-36*Math.sin(a)).toFixed(1)+'L'+(56+36*Math.cos(a)).toFixed(1)+' '+(46+36*Math.sin(a)).toFixed(1),S,1); })+each([0,1,2,3,4,5,6,7,8,9,10,11],function(i){ var a = i*Math.PI/6; return c((56+36*Math.cos(a)).toFixed(1),(46+36*Math.sin(a)).toFixed(1),3.2,[CORAL,MANGO,UBE,m][i%4]); })+
      l('M56 46 42 96M56 46l14 50',d,3.4)+c(56,46,5,d)+p('M-20 100q0-7 20-7h120q20 0 20 7z',m)+p('M26 95q-3-9 4-11-3-7 2-8 5 1 2 7 0 4 4 5h9q-2 8-10 8z',S)+p('M28.500 77l-4 1.600 4 .9z',MANGO)+palm(10,56)+palm(104,48); },
    sharjah:function(m,d,w){ function hall(x){ return r(x,66,46,34,w)+p('M'+x+' 66q0-20 23-20t23 20z',m)+p('M'+(x+8)+' 66q0-13 15-13t15 13z',S)+each([5,15,25,35],function(k){ return p('M'+(x+k)+' 100V82q3.500-6 7 0v18z',d); })+r(x,72,46,3,m); }
      return hall(6)+hall(64)+each([30,88],function(x){ return r(x-6,30,12,18,w)+r(x-7,28,14,3,m)+win(x-4.500,34,3,2,3.4,6,d); })+r(52,56,12,44,w)+r(50,54,16,3,d)+r(54,34,8,20,w)+p('M53 34q0-9 5-12q5 3 5 12z',m)+l('M58 22v-7',MANGO,1.8)+p('M54 100V84q4-6 8 0v16z',d)+p('M55.500 48v-6q2.500-4 5 0v6z',d); },
    cebu:function(m,d,w){ function palm(x,h){ return l('M'+x+' 100q-3-'+(h/2)+' 0-'+h,BROWN,2.6)+each([[-14,4],[-10,-7],[0,-11],[10,-7],[14,4]],function(q){ return l('M'+x+' '+(100-h)+'q'+(q[0]*.6)+' '+(q[1]-5)+' '+q[0]+' '+(q[1]+4),LEAF,3.2); }); }
      return r(72,54,30,46,m)+p('M70 54 87 42l17 12z',d)+c(87,64,5,S)+p('M80 100V84q7-9 14 0v16z',d)+r(98,34,14,66,d)+p('M97 34q0-11 8-14q8 3 8 14z',w)+l('M105 20v-8M102 15h6',S,1.6)+p('M101 52V43q4-5 8 0v9z',S)+
      p('M8 60 40 34l32 26z',w)+p('M40 34l32 26H48z','#A23A20')+p('M28 40 40 26l12 14z',w)+l('M40 26V12M35 17h10',BROWN,2.6)+r(8,60,64,4,S)+each([10,26,48,64],function(x){ return r(x,64,6,32,S); })+l('M40 94V68M31 76h18',BROWN,4)+r(30,92,20,6,m)+r(4,96,72,4,d)+palm(6,46); },
    davao:function(m,d,w){ function palm(x,h){ return l('M'+x+' 100q3-'+(h/2)+' 0-'+h,BROWN,2.6)+each([[-14,4],[-10,-7],[0,-11],[10,-7],[14,4]],function(q){ return l('M'+x+' '+(100-h)+'q'+(q[0]*.6)+' '+(q[1]-5)+' '+q[0]+' '+(q[1]+4),LEAF,3.2); }); }
      return p('M-34 100 20 52l14-10 10 5 10-13 13 9 12 4 71 53z',d)+p('M-34 100 6 78l22 8 24-14 26 12 26-10 46 26z',m)+p('M34 42l10 5 10-13 13 9-7 7-6-4-9 8-6-6z',S)+
      p('M30 100V80l22-16 22 16v20z',w)+p('M26 82 52 60l26 22h-8L52 68 34 82z',CORAL)+l('M52 60V48M48 52h8',BROWN,2.2)+p('M46 100V88q6-8 12 0v12z',BROWN)+each([37,67],function(x){ return c(x,88,2.6,TEAL); })+
      p('M62 24q-12-14-30-10 6 3 8 7-5 0-8 2 12 6 24 7z',BROWN)+p('M66 24q12-14 30-10-6 3-8 7 5 0 8 2-12 6-24 7z',BROWN)+e(64,28,5,9,'#6B3818')+p('M60 34h8l3 9H57z',S)+c(64,18,4.600,'#F6E3B4')+p('M62.500 19h3l-1.500 4z',INK)+palm(12,46)+palm(104,42); },
    baguio:function(m,d,w){ function pine(x,h,a){ return r(x-1.500,94,3,6,BROWN)+p('M'+x+' '+(100-h)+'l'+(h*.24)+' '+(h*.42)+'h-'+(h*.1)+'l'+(h*.17)+' '+(h*.5)+'h-'+(h*.62)+'l'+(h*.17)+'-'+(h*.5)+'h-'+(h*.1)+'z',a); }
      return p('M-30 100V74q24-22 50-10t46-14 40 12 44 14v24z','#8DB98A')+pine(10,58,'#2F6F4F')+pine(24,40,'#3E8A62')+r(40,56,42,44,m)+p('M38 58 61 40l23 18z',d)+each([40,82],function(x){ return r(x-7,40,14,60,m)+r(x-8,40,16,3,w)+p('M'+(x-8)+' 40 '+x+' 10l8 30z',d)+l('M'+x+' 11V2M'+(x-3)+' 5h6',w,1.8)+p('M'+(x-3)+' 60V50q3-5 6 0v10zM'+(x-3)+' 82V70q3-5 6 0v12z',w); })+
      c(61,64,6.500,w)+c(61,64,3.600,UBE)+p('M54 100V84q7-10 14 0v16z',BROWN)+r(30,96,62,4,w)+pine(104,50,'#2F6F4F'); }
  };
  function plain(m,d,w){ return r(14,58,18,42,d)+r(34,40,16,60,m)+r(52,52,18,48,d)+r(72,34,15,66,m)+r(89,60,17,40,d)+win(37,46,2,8,6,6,w)+win(75,40,2,9,6,6,w); }

  /* Foods, 64 x 64 */
  var PLATE = e(32,52,29,7,'#1F2A27')+e(32,49,29,7.5,S)+e(32,48,22,4.8,'#EADFCB');
  function bowl(f, band){ return p('M5 32h54q-2 24-18 26H23Q7 56 5 32z',f)+l('M10 42q22 8 44 0',band,3)+r(23,57,18,4,band,2); }
  var FOOD = {
    candle:e(32,55,22,5,'#D9CDB8')+r(16,30,32,26,'#8FD6CC',5)+r(20,38,24,11,S,2)+l('M24 43h16',TEAL,2)+r(30.8,22,2.4,9,BROWN)+p('M32 8q8 9 0 16q-8-7 0-16z',MANGO)+p('M32 14q3 5 0 9q-3-4 0-9z','#FFF1D2'),
    tart:PLATE+p('M8 32h48l-7 18H15z',CRUST)+l('M17 35l3 13M27 35l1 14M37 35l-1 14M47 35l-3 13',BROWN,2)+e(32,31,25,9,CRUST)+e(32,30.5,19.5,6,'#A85A1C')+e(27,29,7,2,'#E9A44A')+each([[24,31],[36,29],[42,32],[32,33]],function(q){ return e(q[0],q[1],2.6,1.6,'#5B2A14'); }),
    pizza:p('M7 17 32 62 57 17q-25-9-50 0z','#FFD766')+p('M5 18q27-14 54 0l-3 6q-24-11-48 0z',CRUST)+each([[24,30,5],[41,29,5],[32,43,5]],function(q){ return c(q[0],q[1],q[2],CORAL)+c(q[0]-1.500,q[1]-1.500,1.200,'#F28B6D'); })+l('M33 25l3 3M27 38l-2 3M39 37l2 2',LEAF,2.200),
    dates:PLATE+each([[17,41,-20],[46,41,20],[32,43,0],[24,31,14],[40,31,-14]],function(q){ return '<g transform="translate('+q[0]+' '+q[1]+') rotate('+q[2]+')">'+e(0,0,10.5,6.5,'#7A3418')+e(-2,-2.2,5,1.5,'#B5623A')+r(-1,-6,6,3,'#F6E3B4',1.5)+'</g>'; })+l('M32 22q0-10 8-14',LEAF,3)+p('M40 8q10-2 13 5q-9 3-13-5z',LEAF),
    coffee:e(32,57,20,4,'#0A4F4C')+p('M18 54q-4-14 6-22l2-12h12l2 12q10 8 6 22z',MANGO)+p('M37 20h1l2 12q10 8 6 22h-9q6-16 0-34z','#CF7F12')+p('M24 20q8-10 16 0z','#CF7F12')+c(32,12,3,MANGO)+p('M22 33Q10 30 6 20q12 1 17 7z',MANGO)+l('M43 28q15-4 14 9t-12 11','#CF7F12',4)+l('M21 41h23M26 47l3-4 3 4 3-4 3 4',S,2),
    pie:PLATE+p('M8 34h48l-5 15q-19 5-38 0z',CRUST)+p('M6 34q4-19 26-19t26 19q-26 8-52 0z','#E8A54F')+l('M6 34q4 5 8.7 0q4.3 5 8.7 0q4.3 5 8.6 0q4.3 5 8.7 0q4.3 5 8.7 0q4.3 5 8.6 0',BROWN,2.5)+l('M26 24l4 5M33 22v7M40 24l-4 5',BROWN,2.2),
    croissant:p('M5 47Q4 22 27 15q22-5 32 20q2 8-3 13q-8-14-22-13T14 53q-7 1-9-6z','#E8A04A')+p('M20 18l7-3q7-1 12 1l-3 20q-8 0-13 5z','#F3BC6B')+l('M13 27l9 14M22 17l5 19M40 16l-3 19M51 24l-8 13',BROWN,2.4)+l('M9 42l6 8',BROWN,2.2),
    dimsum:r(6,34,52,22,'#C98A45',4)+r(6,34,52,5,'#E4B06B',2)+r(6,47,52,4,'#9A6229')+e(32,34,26,7,'#8A5424')+each([[19,29],[45,29],[32,32]],function(q){ return p('M'+(q[0]-10)+' '+(q[1]+4)+'q0-13 10-14q10 1 10 14q-10 5-20 0z','#FFF7E8')+l('M'+(q[0]-4)+' '+(q[1]-5)+'l3 6M'+(q[0]+4)+' '+(q[1]-5)+'l-3 6','#D9C4A2',1.5)+c(q[0],q[1]-8.5,2.6,CORAL); }),
    samosa:PLATE+p('M6 47 22 14q3-4 6 0l12 33q-17 5-34 0z','#E8A04A')+p('M24 47 42 20q3-3 5 0l11 27q-17 5-34 0z','#D98327')+l('M12 42q12 4 22 0M31 42q12 4 21 0',BROWN,2)+c(20,31,1.6,BROWN)+c(25,26,1.4,BROWN)+c(43,33,1.6,BROWN)+p('M44 48q0-7 8-7t8 7q-8 5-16 0z',LEAF),
    blini:PLATE+each([45,40,35],function(y,i){ return e(32,y,23,6.5,BROWN)+e(32,y-1.5,23,6.5,i%2?'#F3BC6B':'#EBA951'); })+p('M18 32q4-9 14-9t14 9q-14 6-28 0z',S)+each([[27,24],[32,21.5],[37,24],[29.5,27],[35,27]],function(q){ return c(q[0],q[1],2.8,CORAL)+c(q[0]-.8,q[1]-.8,.8,S); }),
    halohalo:p('M12 22h40l-6 32q-14 6-28 0z','#E8F4F2')+p('M17 48h30l-1 6q-14 6-28 0z',CORAL)+p('M15.5 40h33L47 48H17z',MANGO)+p('M14 32h36l-1.5 8h-33z',LEAF)+p('M12.5 25h39L50 32H14z',S)+p('M12 24q2-10 12-10h16q10 0 12 10z','#F7FBFB')+c(26,15,9,UBE)+c(23,12,2.5,'#A57CC6')+r(37,8,12,13,'#F2C46B',2)+l('M38 11h10','#C97E1C',2)+c(37,8,3,'#B3202E')+l('M46 24 56 6',TEAL,3),
    boba:p('M15 18h34l-5 42H20z','#E6B98A')+p('M15 18h34l-1.2 10H16.2z','#F5DFC2')+each([[24,53],[31,55],[38,53],[27,47],[35,48],[41,46],[22,44]],function(q){ return c(q[0],q[1],3.2,'#3A1D12'); })+p('M12 18q20-14 40 0z',CORAL)+r(11,16,42,4,'#B83E26',2)+l('M35 14 41 2',TEAL,5),
    noodles:bowl(TEAL,'#8FD6CC')+e(32,32,27,8,'#8C2F16')+l('M12 32q5-6 10 0t10 0 10 0 9-1','#F6D58A',3)+l('M14 35q5-6 10 0t10 0 10 0','#EDBF62',3)+e(43,29,6.5,4,S)+c(43,29,2.5,MANGO)+p('M14 28q5-7 11-2q-4 6-11 2z',LEAF)+l('M30 27 50 5M36 28 57 9',BROWN,2.6),
    satay:PLATE+each([[0,0],[13,1],[26,2]],function(q){ return '<g transform="translate('+q[0]+' '+q[1]+') rotate(18 18 30)">'+l('M18 6v50','#D9B98A',2.2)+each([12,22,32],function(y,i){ return r(12.5,y,11,9,i===1?'#8A3E1A':'#B5622A',3.5)+l('M15 '+(y+3)+'l5 3','#E9A44A',1.6); })+'</g>'; })+e(50,50,9,4,'#8A4B22')+e(50,49,6.5,2.3,'#D98E3B'),
    pretzel:'<g transform="translate(0 2)">'+l('M20 52q14-10 21-24q5-14-8-16.5M44 52Q30 42 23 28q-5-14 8-16.5M31 11.5Q8 2 6 23q1 17 14 21h24q13-4 14-21Q56 2 33 11.5',BROWN,9.5)+l('M20 52q14-10 21-24q5-14-8-16.5M44 52Q30 42 23 28q-5-14 8-16.5M31 11.5Q8 2 6 23q1 17 14 21h24q13-4 14-21Q56 2 33 11.5','#D0813A',6.5)+each([[9,17],[8,29],[16,41],[27,44],[38,44],[50,40],[56,28],[54,16],[44,9],[20,9]],function(q){ return r(q[0]-1.3,q[1]-1.3,2.6,2.6,S,.6); })+'</g>',
    cheese:p('M5 38 46 14q13 4 13 18z','#FFD766')+p('M5 38l54-6v20L5 56z','#F2B632')+e(20,47,5.5,4.5,'#D8941A')+e(38,42,4,3.4,'#D8941A')+e(48,48,3.6,3,'#D8941A')+e(43,25,5,2.6,'#E9AE2C'),
    paella:r(0,33,10,5,INK,2.5)+r(54,33,10,5,INK,2.5)+e(32,40,28,16,INK)+e(32,37,27,14.5,'#F4B93B')+each([[20,32],[30,42],[45,41],[38,29]],function(q){ return c(q[0],q[1],2.4,LEAF); })+each([[24,40,20],[42,34,-30],[31,31,80]],function(q){ return '<g transform="translate('+q[0]+' '+q[1]+') rotate('+q[2]+')">'+l('M-6 2q2-8 9-5t-2 7',CORAL,4)+'</g>'; })+p('M14 42q5-6 10 0q-5 4-10 0z','#2B3A46')+p('M46 36q-1-7 7-7q2 7-7 7z','#FFE36B')+p('M34 46q6-6 11-1q-4 5-11 1z','#2B3A46'),
    gelato:p('M18 32h28L32 63z',CRUST)+l('M22 36l15 17M29 33l11 14M42 36 27 53M35 33 24 47',BROWN,1.5)+c(22,25,11,'#9CC46B')+c(42,25,11,'#F48FA2')+c(32,14,11.5,'#FFF3D6')+c(28,10,2.5,'#fff')+c(19,21,2.2,'#C6E09E')+c(39,21,2.2,'#FFC1CC')+l('M16 32q4 5 8 0q4 5 8 0q4 5 8 0q4 5 8 0','#9CC46B',2.5),
    onigiri:PLATE+p('M8 47 27 14q5-6 10 0l19 33q2 6-5 6H13q-7 0-5-6z','#FFFFFF')+p('M22 53V38q10-4 20 0v15z','#22352F')+each([[24,26],[33,20],[38,30],[17,42],[47,43],[29,31]],function(q){ return e(q[0],q[1],2,1.2,'#DCE4E0'); })+c(32,29,3.5,CORAL),
    bibimbap:bowl('#2B3532','#55635E')+e(32,31,27,10,S)+p('M32 31 7 28q6-7 19-7z',MANGO)+p('M32 31 26 21q14-2 22 2z',LEAF)+p('M32 31l16-8q10 3 11 8z',CORAL)+p('M32 31h27q-3 7-14 9z','#6E4A2D')+p('M32 31l13 9q-13 2-24 0z','#F7E8B0')+p('M32 31 21 40Q7 38 5 31z','#9A5BA5')+e(32,30,9,5.5,'#fff')+c(32,29,4,'#FFB21E'),
    bao:r(5,40,54,18,'#C98A45',4)+r(5,40,54,4,'#E4B06B',2)+r(5,50,54,3,'#9A6229')+p('M10 42q-2-24 22-27q24 3 22 27q-22 6-44 0z','#FFF7E8')+l('M32 16q-8 6-10 16M32 16q8 6 10 16M32 16v17M31 16q-14 4-17 15M33 16q14 4 17 15','#DCC7A4',2)+c(32,15,3.5,'#F1E2C6'),
    sushi:PLATE+p('M8 40h26v10q-13 6-26 0z','#fff')+p('M5 40q2-14 16-14t16 14q-16 5-32 0z','#F58A5B')+l('M12 38l5-10M20 39l5-11M28 39l4-8','#FFD1B8',2)+e(46,38,11,6,INK)+r(35,38,22,11,INK)+e(46,49,11,5,INK)+e(46,38,9,4.600,'#fff')+e(46,38,4,2.200,CORAL)+c(43,37,1.400,LEAF),
    poutine:p('M6 32h52l-7 26H13z',CORAL)+p('M9 42h46l-1.500 5h-43z',S)+each([[10,16,-20],[18,10,-8],[27,8,4],[37,9,-6],[45,12,12],[50,18,24],[22,20,-30],[36,20,24]],function(q){ return '<rect x="'+q[0]+'" y="'+q[1]+'" width="5.500" height="26" rx="1.500" fill="#F6C453" transform="rotate('+q[2]+' '+q[0]+' '+(q[1]+13)+')"/>'; })+p('M7 33q3-12 13-9 6-8 15-3 11-4 14 5 8 0 8 7z','#7A3F18')+each([[18,28],[29,25],[41,29],[34,31],[24,32]],function(q){ return e(q[0],q[1],4,3,'#FFF6DC'); }),
    taco:PLATE+p('M6 46Q8 14 34 12q24 2 26 32z','#D98327')+each([[14,26],[22,18],[32,14],[43,17],[52,26]],function(q, i){ return c(q[0],q[1],6,[LEAF,CORAL,'#7DBF76'][i%3]); })+p('M4 48Q6 18 30 18q24 2 26 30-26 5-52 0z','#F3BC5B')+each([[16,38],[27,30],[38,37],[24,42],[45,43]],function(q){ return c(q[0],q[1],1.500,CRUST); }),
    hotdog:'<g transform="rotate(-18 32 34)">'+r(6,24,52,24,'#D98E3B',12)+r(2,27,60,12,'#B8432C',6)+l('M8 32q4-5 8 0t8 0 8 0 8 0 8 0 8 0','#FFD766',3)+p('M8 38h48q2 11-12 11H20Q6 49 8 38z','#EDB366')+each([[14,30],[30,36],[47,29]],function(q){ return r(q[0],q[1]-1,6,3,LEAF,1.5); })+'</g>',
    sourdough:PLATE+p('M6 34q0-6 26-6t26 6q0 18-14 19H20Q6 52 6 34z',CRUST)+l('M14 42l5 6M26 44l3 7M40 44l-3 7M51 42l-5 6',BROWN,2)+e(32,33,25,7.500,'#E9B36A')+e(32,33,19,5,'#FFF3DC')+c(26,32,2,'#F2C46B')+c(38,33,2,'#F2C46B')+c(32,34.500,1.500,LEAF)+l('M24 22q-3-4 0-8M34 20q-3-4 0-8M44 22q-3-4 0-8','#fff',2.400),
    burger:p('M6 30q0-20 26-20t26 20z','#E0953F')+each([[20,19],[30,15],[41,18],[36,24],[25,25]],function(q){ return e(q[0],q[1],2,1.200,'#FFF1D2'); })+p('M4 32q5-5 9 0t9 0 10 0 9 0 9 0 10 0v4H4z',LEAF)+r(6,36,52,8,'#6E3419',4)+p('M8 36h48l-10 7-7-7z','#FFD766')+r(7,45,50,11,CRUST,5),
    brisket:r(4,40,56,16,'#A9713B',4)+r(4,40,56,5,'#C98A4B',2)+each([0,1,2],function(i){ var x = 8 + i*13; return p('M'+x+' 42V24q2-8 11-8h7q4 1 3 8l-3 18z','#5A2814')+p('M'+(x+3)+' 40V26q2-6 8-6h4q3 1 2 6l-3 14z','#B5623A')+l('M'+(x+6)+' 36l2-10M'+(x+11)+' 36l1-10','#DDA07A',1.600); })+p('M46 12h10v6q4 2 4 6v18H44V24q0-4 2-6z','#8E2A1A')+r(45,28,15,8,S),
    orange:c(27,36,22,'#F28C1E')+c(20,28,5,'#FFB35A')+p('M27 14q8-12 20-8-4 11-20 8z',LEAF)+l('M27 16v-4',BROWN,2.500)+c(46,46,14,'#F7A23B')+c(46,46,11.500,'#FFF1D2')+c(46,46,10,'#F9A63A')+l('M46 36v20M36 46h20M39 39l14 14M53 39 39 53','#FFF1D2',1.600),
    shawarma:'<g transform="rotate(24 32 32)">'+p('M18 14q14-8 28 0l-4 44q-10 5-20 0z','#EBC27F')+p('M42 16l4-2-4 44-6 2z','#D9A45C')+each([[22,14],[32,10],[42,14],[27,9],[37,10]],function(q, i){ return c(q[0],q[1],5,['#8A3E1A',LEAF,CORAL,'#A85A2A','#7DBF76'][i]); })+l('M19 18q13 6 26 0','#FFF7E8',3)+p('M20 36h24l-2 22q-10 5-20 0z',S)+l('M21 42l22 4M22 50l20 3',TEAL,2)+'</g>',
    lechon:PLATE+p('M8 36q2-16 26-16 20 0 22 12l5 3-3 8q-4 6-12 6H18Q8 48 8 36z','#B8502A')+p('M14 32q6-9 20-9 12 0 16 6-18-4-36 3z','#DE7F45')+p('M44 22l3-7 6 9z','#8E3518')+c(51,32,1.600,INK)+l('M8 34q-5-3-2-7',BROWN,2.200)+each([18,28,38],function(x){ return l('M'+x+' 28l-2 14','#8E3518',1.800); })+c(60,38,3.600,CORAL)+each([[10,50],[22,52],[42,52],[54,50]],function(q){ return e(q[0],q[1],6,3,LEAF); }),
    durian:each([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15],function(i){ return '<path d="M-5 0 0-9 5 0z" fill="#7E8F2E" transform="translate(32 35) rotate('+(i*22.500)+') translate(0-19)"/>'; })+c(32,35,21,'#A9B63C')+each([[18,24],[26,18],[14,36],[20,46],[44,22],[50,34],[45,47]],function(q){ return p('M'+(q[0]-3)+' '+(q[1]+2)+'l3-6 3 6z','#7E8F2E'); })+e(33,37,12,15,'#FFF6DC')+e(30,32,6,7.500,'#F9D65C')+e(36,43,6,6.500,'#F2C23E')+l('M32 14V5',BROWN,4),
    strawberry:p('M32 60Q8 44 9 26q3-12 23-10 20-2 23 10 1 18-23 34z','#D93A3A')+p('M16 26q3-6 10-6-7 6-6 16-5-4-4-10z','#F0716B')+each([[22,30],[33,28],[44,30],[27,39],[38,39],[32,48],[17,37],[47,38]],function(q){ return e(q[0],q[1],1.300,2,'#FFE3A8'); })+p('M32 20q-9 7-17 2 5-2 6-7-5-1-7-5 9-2 14 3l1-8h6l1 8q5-5 14-3-2 4-7 5 1 5 6 7-8 5-17-2z',LEAF),
    beavertail:'<g transform="rotate(28 32 32)">'+e(32,32,17,28,CRUST)+e(32,31,14.500,25,'#EBA951')+l('M22 18l20 24M20 30l16 20M30 10l14 20M42 18 22 42M44 30 28 50M34 10 20 30',BROWN,1.800)+c(27,24,4,'#7A3418')+c(37,34,4.500,'#7A3418')+c(28,43,3.500,'#7A3418')+'</g>'+each([[14,50],[52,14]],function(q){ return c(q[0],q[1],2,'#fff'); })
  };

  /* ---- The look of the day ----
     Every city follows its own calendar, so nothing has to be switched by hand:
     holiday (December 1 to January 7), lunar (Lunar New Year cities), winter, spring, summer, fall, and sunny or rainy for warm cities.
     To see another day, add ?on=2027-04-15 to the address. */
  var day = (/[?&]on=(\d{4})-(\d\d)-(\d\d)/.exec(location.search) || []).slice(1).map(Number), now = day.length ? new Date(day[0], day[1] - 1, day[2]) : new Date();
  var MD = (now.getMonth() + 1) * 100 + now.getDate(), MONTH = now.getMonth() + 1, FEST = MD >= 1201 || MD <= 107;
  /* Cities without a real winter, with their rainy months */
  var RAIN = { dubai:[], barcelona:[], singapore:[11,12,1], hongkong:[5,6,7,8,9], mumbai:[6,7,8,9], manila:[6,7,8,9,10], taipei:[5,6,7,8,9], kualalumpur:[10,11,12],
    losangeles:[1,2], sanfrancisco:[1,2], lasvegas:[], houston:[], orlando:[6,7,8,9], abudhabi:[], sharjah:[], cebu:[7,8,9,10], davao:[], baguio:[6,7,8,9,10] }, PAROL = ['manila','cebu','davao','baguio'];
  /* Lunar New Year's Day. The look starts a week before and ends on day 15. Add the next years here. */
  var LUNAR = { 2027:[2,6], 2028:[1,26], 2029:[2,13], 2030:[2,3], 2031:[1,23], 2032:[2,11] }, LUNAR_CITY = ['hongkong','taipei','singapore','kualalumpur','shanghai','seoul'];
  var BULBS = ['#D9573B','#F4C543','#0F6E6A','#fff'], WARMBULB = ['#F4C543','#fff','#FFD98A','#F2A31B'], look = 'plain', snowy = false;
  function cold(id){ return !RAIN[id]; }
  function lunar(){ var q = LUNAR[now.getFullYear()]; if (!q) return false; var n = Math.round((new Date(now.getFullYear(), now.getMonth(), now.getDate()) - new Date(now.getFullYear(), q[0] - 1, q[1])) / 864e5); return n >= -7 && n <= 14; }
  function season(id){
    if (FEST) return 'holiday';
    if (LUNAR_CITY.indexOf(id) >= 0 && lunar()) return 'lunar';
    var q = MD >= 1201 || MD < 320 ? 'winter' : MD < 621 ? 'spring' : MD < 922 ? 'summer' : 'fall';
    if (id === 'barcelona') return q === 'winter' ? 'sunny' : q;
    return RAIN[id] ? (RAIN[id].indexOf(MONTH) >= 0 ? 'rainy' : 'sunny') : q; }
  function wear(id, k){ look = k || season(id); snowy = cold(id) && (look === 'holiday' || look === 'winter'); }

  function star(x, y, k, col){ return '<path transform="translate('+x+' '+y+') scale('+k+')" d="m0-10 2.900 6.200 6.700.900-4.900 4.700 1.200 6.700L0 5.300l-5.900 3.200 1.200-6.700-4.900-4.700 6.700-.9z" fill="'+col+'"/>'; }
  /* A round tree: trunk plus five puffs, with dots for blossoms or leaves */
  function puffs(dark, mid, light, dots){ return r(-4,-40,8,42,'#7A4A21')+l('M0-30l-13-16M0-26l13-18','#7A4A21',4)+c(-15,-48,15,dark)+c(15,-48,15,dark)+c(0,-42,14,dark)+c(-8,-62,15,mid)+c(10,-64,14,mid)+c(0,-72,11,light)+
    each([[-20,-52],[-8,-46],[6,-54],[20,-46],[-12,-68],[4,-74],[14,-66],[-2,-60]],function(q){ return c(q[0],q[1],2.4,dots); }); }
  /* What stands between the stalls, 40 wide and 90 tall on y = 0. In the holidays the Philippine cities hang a parol, its star lantern. */
  function tree(x, id, k){ var o = '';
    if (look === 'holiday' && PAROL.indexOf(id) >= 0){ o = l('M0-100v104','#7A4A21',2.5)+c(0,-72,25,'#F4C543" fill-opacity=".35')+star(0,-72,2.2,'#D9573B')+star(0,-72,1.3,'#F4C543')+l('M-9-52q-4 9 0 18M9-52q4 9 0 18','#D9573B',3); }
    else if (look === 'holiday'){ o = r(-4,-12,8,14,'#7A4A21')+p('M0-84 27-10h-54z','#1F6B45')+p('M0-84 19-36h-38z','#2C8257')+p('M0-84 12-58h-24z','#3B9A69');
      if (snowy) o += l('M-10-60q10 6 20 0M-17-38q17 8 34 0M-25-13q25 9 50 0','#fff',3);
      [[-4,-50],[7,-44],[-11,-28],[2,-30],[13,-24],[-6,-18],[17,-15]].forEach(function(q, i){ o += '<g class="bulb b'+(i % 3)+'">'+c(q[0],q[1],2.6,BULBS[[0,1,3][i % 3]])+'</g>'; });
      o += star(0,-86,.9,'#F4C543'); }
    else if (look === 'winter') o = r(-4,-12,8,14,'#7A4A21')+p('M0-84 27-10h-54z','#2F6F66')+p('M0-84 19-36h-38z','#3E8A7F')+p('M0-84 12-58h-24z','#55A79B')+p('M0-86 9-66q-4 4-7 0-3 4-7 0-2 3-5 0z','#fff')+l('M-14-40q14 8 28 0M-22-15q22 9 44 0','#fff',4);
    else if (look === 'spring') o = puffs('#EE9DB6','#F6B9CB','#FBD5E0','#fff');
    else if (look === 'summer') o = puffs('#3F8A4F','#58A45F','#7DBF76','#F2A31B');
    else if (look === 'fall') o = puffs('#C2542C','#DD7A2B','#F0A33A','#FFD98A');
    else if (look === 'lunar') o = puffs('#D9486A','#EE7F97','#F8B3C0','#FFE9A8')+each([[-16,-30],[16,-32]],function(q){ return l('M'+q[0]+' '+(q[1]-10)+'v6','#F4C543',1.5)+e(q[0],q[1],6,5,'#C8321F')+r(q[0]-3,q[1]-6,6,2,'#F4C543')+r(q[0]-3,q[1]+4,6,2,'#F4C543')+l('M'+q[0]+' '+(q[1]+6)+'v6','#F4C543',1.5); });
    else o = l('M0 2q5-36 0-66',BROWN,6)+each([[-27,4],[-22,-13],[0,-22],[22,-13],[27,4]],function(q){ return l('M0-64q'+(q[0]*.6)+' '+(q[1]-10)+' '+q[0]+' '+(q[1]+9),LEAF,6); })+c(-3,-60,3.5,'#7A4A21')+c(4,-59,3.5,'#7A4A21');
    return '<g transform="translate('+x+' 198) scale('+(k || 1)+')">'+o+'</g>'; }
  /* What falls from the sky */
  function flake(x, y, i, id){ var m = i % 3;
    if (look === 'holiday' || look === 'winter') return snowy ? c(x,y,1.3 + m * .6,'#fff') : star(x,y,.26 + m * .08,'#fff');
    if (look === 'spring') return '<ellipse cx="'+x+'" cy="'+y+'" rx="2.8" ry="1.6" transform="rotate('+(i * 40)+' '+x+' '+y+')" fill="'+['#F28FAD','#fff','#F9C6D5'][m]+'"/>';
    if (look === 'fall') return '<path d="M'+x+' '+y+'q4-5 8 0q-4 5-8 0z" transform="rotate('+(i * 40)+' '+x+' '+y+')" fill="'+['#C2542C','#8A4B22','#E9862E'][m]+'"/>';
    if (look === 'lunar') return star(x,y,.26 + m * .08,'#F4C543');
    return l('M'+x+' '+y+'l-2 9','#fff" stroke-opacity=".75',1.4); }
  function falling(id){ var o = '', i, x, n = { holiday:54, winter:54, spring:34, fall:30, lunar:34, rainy:70 }[look] || 0, quick = look === 'rainy';
    for (i = 0; i < n; i++){ x = -320 + (i * 283) % 1280; o += '<g class="flake" style="animation-duration:'+(quick ? 1.1 + (i % 5) * .15 : 6 + (i * 7) % 6)+'s;animation-delay:-'+((i * 13) % 12)+'s">'+flake(x, (i * 47) % 190, i, id)+'</g>'; }
    return o; }
  /* The ground in front of the stalls */
  function ground(){ var wave = 'M-640 201v-6q40-6 80 0t80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0v6z', o = '', i, x;
    if (snowy) return p(wave,'#fff');
    if (look === 'spring' || look === 'summer'){ o = p(wave,'#7DBF76');
      for (i = 0; i < 64; i++){ x = -630 + i * 30; o += look === 'spring' ? l('M'+x+' 200v-9','#3F8A4F',1.6)+p('M'+(x-3.500)+' 186l1.800 2 1.700-3 1.700 3 1.800-2q1 7-3.500 7t-3.500-7z',['#D9573B','#F4C543','#C23A5B','#fff'][i % 4]) : l('M'+x+' 200v-7','#3F8A4F',1.6)+c(x,190,3.6,'#F4C543')+c(x,190,1.7,'#8A4B22'); }
      return o; }
    if (look === 'fall'){ o = p(wave,'#C98A45');
      for (i = 0; i < 16; i++){ x = -578 + i * 120; o += e(x-4,193,5,5.5,'#D9691E')+e(x+4,193,5,5.5,'#D9691E')+e(x,193,4.5,6,'#EE8A2B')+r(x-1,184.500,2.4,4,'#4E7A35')+e(x+15,196,3.4,3.6,'#D9691E')+e(x+19,196,3.4,3.6,'#EE8A2B')+r(x+16,191,1.8,2.6,'#4E7A35'); }
      return o; }
    if (look === 'rainy'){ o = r(-640,196,1920,5,'#5E7F8C'); for (i = 0; i < 16; i++) o += e(-590 + i * 120,198.500,24,1.8,'#CFE9F3'); return o; }
    return r(-640,197,1920,4,'#1F2A27" fill-opacity=".25'); }
  /* Sun or cloud, middle at 0,0 */
  function sky(){ var i, o = '';
    if (look === 'summer' || look === 'sunny'){ for (i = 0; i < 12; i++) o += '<path d="M0-25v-7" transform="rotate('+(i * 30)+')" stroke="#fff" stroke-opacity=".8" stroke-width="3" stroke-linecap="round"/>'; return o+c(0,0,20,'#fff" fill-opacity=".85'); }
    if (look === 'rainy') return p('M-34 12q-9-1-9-10t10-9q2-13 15-13 9 0 13 8 4-4 10-3 10 1 11 11 10 0 10 8t-9 8z','#fff" fill-opacity=".9');
    return c(0,0,20,'#fff" fill-opacity=".55'); }
  /* Two stalls change their food with the season */
  function treats(g){ return { winter:[['pie','noodles','coffee'],['coffee',g,'pie']], spring:[['tart','cheese','boba'],['croissant',g,'tart']], summer:[['gelato','satay','boba'],['halohalo',g,'gelato']], fall:[['pie','cheese','coffee'],['pretzel',g,'pie']], sunny:[['halohalo','satay','boba'],['samosa',g,'gelato']], rainy:[['noodles','bao','coffee'],['dimsum',g,'coffee']], lunar:[['dimsum','noodles','bao'],['bao',g,'dimsum']] }[look] || [['dimsum','noodles','boba'],['samosa',g,'gelato']]; }

  function pal(id){ return CITY[id] || PLAIN; }
  function land(id){ var a = pal(id); return (LAND[id] || plain)(a[1], a[2], a[3]); }
  function food(name){ return '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">'+(FOOD[name] || FOOD.noodles)+'</svg>'; }

  /* City card: landmark on a coloured sky, local food in front */
  function card(id){ var a = pal(id);
    return '<svg viewBox="0 0 160 104" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">'+r(0,0,160,104,a[0])+c(132,24,13,'#fff" fill-opacity=".5')+
      '<g transform="translate(-2 4)">'+land(id)+'</g>'+'<g transform="translate(98 41) scale(.93)">'+(FOOD[a[4]] || '')+'</g></svg>'; }

  /* A stall: striped awning, counter, food on top */
  function stall(x, col, items){ var o = r(x+5,46,3,60,BROWN)+r(x+90,46,3,60,BROWN)+r(x+8,40,82,40,'#FFF3DC')+r(x+8,40,82,14,'#1F2A27" fill-opacity=".12'), i;
    o += each(items, function(f, k){ return '<g transform="translate('+(x+8+k*27.5)+' 50) scale(.43)">'+FOOD[f]+'</g>'; });
    o += r(x+2,77,94,5,'#B97A3C',1)+r(x+5,82,88,26,col);
    for (i = 0; i < 6; i++) o += l('M'+(x+13+i*14.5)+' 85v20','rgba(255,255,255,.22)',1.5);
    for (i = 0; i < 7; i++){ var f = i % 2 ? S : col, a = x + i*14, t = x + 7 + i*12; o += p('M'+t+' 26h12L'+(a+14)+' 44v2a7 7 0 0 1-14 0v-2z', f); }
    if (snowy) o += p('M'+(x+4)+' 29q1-7 9-7h72q8 0 9 7-3 5-7 1-4 6-10 1-6 7-13 0-5 5-11 0-7 6-13 0-6 5-11 0-6 6-12 0-5 4-13-2z','#fff');
    return o; }
  /* The scene in layers. Wide on purpose: the edges are cropped on phones, and the row repeats on big screens. */
  function far(){ var side = '#fff" fill-opacity=".38';
    return each([[0,70,34],[38,92,26],[68,60,30],[104,84,30],[140,64,24],[170,96,34],[420,88,28],[452,62,30],[486,96,26],[516,70,34],[554,90,30],[588,58,24],[614,84,26]],function(q){ return each([-640,0,640],function(s){ return r(q[0]+s,q[1]+20,q[2],180-q[1],side); }); }); }
  function bunting(){ var o = l('M-640 10Q-480 44-320 10Q-160 44 0 10Q160 44 320 10Q480 44 640 10Q800 44 960 10Q1120 44 1280 10','#fff" stroke-opacity=".9',1.6), cols = [CORAL, S, TEAL, MANGO];
    var bulbs = { holiday:BULBS, winter:WARMBULB, summer:WARMBULB }[look];
    if (bulbs || look === 'lunar') o = o.replace('#fff" stroke-opacity=".9', '#1F2A27" stroke-opacity=".6');
    cols = { spring:['#EE7F97','#fff','#7DBF76','#F4C543'], fall:['#C2542C','#F0A33A','#8A4B22',S], sunny:[CORAL,'#fff',LEAF,MANGO], rainy:[TEAL,'#fff','#4F9FC0',MANGO] }[look] || cols;
    for (var i = -26; i < 52; i++){ var x = (i + .5)*24.615, h = ((x + 640) % 320)/320, y = 10 + 68*h*(1-h);
      if (bulbs){ var k = bulbs[(i + 28) % 4]; o += '<g class="bulb b'+((i + 27) % 3)+'">'+c(x.toFixed(1),(y+6).toFixed(1),8.5,k+'" fill-opacity=".28')+c(x.toFixed(1),(y+6).toFixed(1),4.6,k)+'</g>'+r((x-1.8).toFixed(1),(y-1).toFixed(1),3.6,3.5,INK); continue; }
      if (look === 'lunar'){ if (i % 2) continue; o += '<g transform="translate('+x.toFixed(1)+' '+(y+9).toFixed(1)+')">'+e(0,0,8.5,7,'#C8321F')+l('M-3.500-6.500q-3 6.500 0 13M3.500-6.500q3 6.500 0 13','#E8604A',1)+r(-4,-8.500,8,2.6,'#F4C543')+r(-4,6,8,2.6,'#F4C543')+l('M0 8.500v6','#F4C543',1.6)+'</g>'; continue; }
      o += p('M'+(x-6).toFixed(1)+' '+y.toFixed(1)+'h12l-6 12z', cols[(i + 28) % 4]); }
    return o; }
  function stalls(id){ var g = pal(id)[4], T = treats(g);
    var row = stall(16,LEAF,['cheese','tart','croissant'])+stall(124,CORAL,T[0])+stall(236,TEAL,T[1])+stall(344,'#D88A0E',['halohalo','paella','pretzel'])+stall(452,UBE,['bao','satay','coffee'])+stall(558,CORAL,['pie','bibimbap','onigiri']);
    var trees = each([-421,-203,229,447,879],function(x){ return tree(x, id, look === 'holiday' ? 1.6 : 1.45); });
    return trees+each([-650,0,650],function(s){ return '<g transform="translate('+s+' 92)">'+row+'</g>'; })+ground(); }
  function svg(box, body, fit){ return '<svg viewBox="'+box+'" preserveAspectRatio="'+(fit || 'xMidYMax slice')+'" aria-hidden="true" focusable="false">'+body+'</svg>'; }
  /* Market street in front of the city skyline, as one picture (app) */
  function scene(id){ wear(id); return svg('-320 0 1280 200', r(-640,0,1920,200,pal(id)[0])+'<g class="sun"><g transform="translate(404 44)">'+sky()+'</g></g>'+far()+'<g transform="translate(230 9) scale(1.5)">'+land(id)+'</g>'+bunting()+stalls(id)+falling(id)); }

  /* Poster picture (Sell tab): a stall, a market or a delivery van in the city. The words are added on the canvas. */
  function van(col){ return p('M10 20h132q8 0 8 8v82H2V28q0-8 8-8z',S)+r(2,84,148,26,col)+p('M150 44h34q8 0 12 8l16 26q3 4 3 9v23h-65z',col)+p('M160 54h22q4 0 6 4l11 18h-39z','#CFE9F3')+r(2,102,213,10,INK,2)+r(207,86,9,8,'#FFE3A8',2)+
    each([42,176],function(x){ return c(x,112,19,INK)+c(x,112,8,'#D9D3C6'); }); }
  function poster(kind, id, col, f, dressed){ wear(id, dressed ? '' : 'plain'); var a = pal(id), out, front = '', at = function(x, y, k, s){ return '<g transform="translate('+x+' '+y+') scale('+k+')">'+s+'</g>'; };
    var pair = [f, f, f]; // only what they sell
    if (kind === 'supplier') front = at(68,170,1.12,van(col));
    else if (kind === 'organizer') front = [TEAL,CORAL,MANGO,UBE,LEAF].filter(function(x){ return x !== col; }).slice(0,2).map(function(x, i){ return at(i ? 244 : -2,186,1.18,stall(0,x,i ? ['bao','noodles','boba'] : ['tart','satay','coffee'])); }).join('')+at(107,153,1.5,stall(0,col,pair));
    else front = at(136,104,1.95,stall(0,col,pair));
    out = '<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 360 450">'+r(0,0,360,450,a[0])+at(300,82,1.2,sky())+at(-80,112,1.05,far())+at(kind === 'vendor' ? -34 : 60,kind === 'vendor' ? 92 : 78,kind === 'vendor' ? 2.24 : 2,land(id))+
      at(0,0,1.15,bunting())+r(0,300,360,20,'#1F2A27" fill-opacity=".16')+(dressed ? '<g transform="translate(0 118)">'+tree(kind === 'supplier' ? 322 : 34, id)+tree(kind === 'supplier' ? 278 : 326, id)+'</g>' : '')+front+(dressed ? '<g transform="translate(0 40) scale(1.4)">'+falling(id)+'</g>' : '')+r(0,316,360,134,S)+r(0,316,360,5,col)+'</svg>';
    return out; }

  window.ISLAS_ART = { fest:FEST, look:season, snow:cold, card:card, poster:poster, scene:scene, food:food, foodOf:function(id){ return pal(id)[4]; }, sky:function(id){ return pal(id)[0]; }, ids:Object.keys(CITY),
    /* cut-out picture with no box around it: the landmark behind three stalls (website, app section) */
    corner:function(id){ wear(id); var g = pal(id)[4], T = treats(g), at = function(x, y, k, s){ return '<g transform="translate('+x+' '+y+') scale('+k+')">'+s+'</g>'; };
      return svg('0 0 400 360', '<ellipse cx="200" cy="330" rx="196" ry="26" fill="#F2A31B" fill-opacity=".28"/>'+at(44,8,2.6,land(id))+at(4,176,1.42,stall(0,CORAL,T[0]))+at(258,176,1.42,stall(0,UBE,T[1]))+at(110,146,1.84,stall(0,TEAL,[g,g,g])), 'xMidYMax meet'); },
    /* cut-out stall, two stalls or van, no box around it (app, Sell tab) */
    cut:function(kind, col){ wear('none', FEST ? '' : 'plain'); var pair = ['noodles','noodles','noodles'];
      return kind === 'supplier' ? svg('0 0 216 134', van(col), 'xMidYMid meet') : kind === 'organizer' ? svg('0 20 176 98', '<g transform="translate(0 3)">'+stall(0,CORAL,['tart','satay','coffee'])+'</g><g transform="translate(76 8)">'+stall(0,col,pair)+'</g>', 'xMidYMid meet') : svg('-2 20 104 92', stall(0,col,pair), 'xMidYMid meet'); },
    /* separate layers, so the website can move them on their own */
    far:function(){ return svg('-320 60 1280 140', far()); }, bunting:function(id){ wear(id); return svg('-320 0 1280 60', bunting(), 'xMidYMin slice'); },
    sun:function(id){ wear(id); return svg('-44 -40 88 80', sky(), 'xMidYMid meet'); },
    stalls:function(id){ wear(id); return svg('-320 116 1280 84', stalls(id)); }, landmark:function(id){ return svg('0 0 120 100', land(id), 'xMidYMax meet'); } };
})();
