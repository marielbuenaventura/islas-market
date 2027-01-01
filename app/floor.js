/* Floor plans for the Market desk (test version). One square is one stall, about 3 × 3 m (10 × 10 ft).
   A plan is { cols, rows, currency, prices:[4], cells:{ "x,y": 0-3 for a booth, or a mark }, open }. */
window.ISLAS_FLOOR = (function(){
  var KINDS = ['Prime','Corner','Standard','Value'], WHY = ['Near the entrance','Open on two sides','Main rows','Farthest from the entrance'];
  var MARKS = { entrance:['Entrance','In'], stage:['Stage','Stage'], seating:['Seating','Seats'], toilets:['Toilets','WC'], power:['Power','Power'] };
  var MAXC = 20, MAXR = 26;

  function at(k){ return k.split(',').map(Number); }
  function isBooth(v){ return typeof v === 'number'; }
  function label(k){ var p = at(k); return String.fromCharCode(65 + p[1]) + (p[0] + 1); }
  function count(p){ return Object.keys(p.cells).filter(function(k){ return isBooth(p.cells[k]); }).length; }
  function money(n, cur){ return n ? new Intl.NumberFormat('en-CA', { style:'currency', currency:cur, currencyDisplay:'code', maximumFractionDigits:0 }).format(n).replace(/\u00a0/g, ' ') : 'Free'; }

  /* Rows of booths back to back, a walkway in front of each and one down the middle, entrance at the bottom. */
  function layout(n){
    n = Math.max(1, Math.min(n || 20, 240));
    var side = n <= 12 ? 2 : n <= 60 ? 3 : n <= 120 ? 5 : 8, cols = side * 2 + 1, per = side * 2, lines = Math.ceil(n / per), cells = {}, y = 2, left = n;
    for (var i = 0; i < lines; i++){
      for (var x = 0; x < cols && left; x++) if (x !== side){ cells[x + ',' + y] = 2; left--; }
      y += i % 2 ? 2 : 1;
    }
    var last = y - (lines % 2 ? 1 : 2), rows = last + 3;
    cells[side + ',0'] = 'stage'; cells[side + ',' + (rows - 1)] = 'entrance'; cells['0,0'] = 'toilets';
    return { cols:cols, rows:rows, cells:cells };
  }

  /* Sort booths into kinds from where they are. Booths someone has stay as they are. */
  function byPlace(p, locked){
    var ins = Object.keys(p.cells).filter(function(k){ return p.cells[k] === 'entrance'; }).map(at), out = {};
    if (!ins.length) ins = [[(p.cols - 1) / 2, p.rows - 1]];
    var all = Object.keys(p.cells).filter(function(k){ return isBooth(p.cells[k]); });
    function clear(x, y){ return x >= 0 && y >= 0 && x < p.cols && y < p.rows && !isBooth(p.cells[x + ',' + y]); }
    var far = all.map(function(k){ var c = at(k); return { k:k, y:c[1], x:c[0], d:Math.min.apply(null, ins.map(function(e){ return Math.abs(e[0] - c[0]) + Math.abs(e[1] - c[1]); })) }; })
      .sort(function(a, b){ return a.d - b.d || a.y - b.y || a.x - b.x; });
    var near = far.length && far[Math.ceil(far.length / 5) - 1].d, back = far.length && far[Math.floor(far.length * .8)].d;
    far.forEach(function(b){
      var corner = (clear(b.x - 1, b.y) || clear(b.x + 1, b.y)) && (clear(b.x, b.y - 1) || clear(b.x, b.y + 1));
      out[b.k] = b.d <= near ? 0 : corner ? 1 : b.d >= back ? 3 : 2;
    });
    Object.keys(p.cells).forEach(function(k){ if (!(k in out) || locked[k]) out[k] = p.cells[k]; });
    return out;
  }

  /* Starting prices from the stall fee in the call, e.g. "CA$80 a day" */
  function prices(fee){
    var m = String(fee || '').replace(/,/g, '').match(/\d+/), b = m ? Math.min(+m[0], 500000) : 0;
    return [1.3, 1.15, 1, .85].map(function(f){ return b < 20 ? Math.round(b * f) : Math.round(b * f / 5) * 5; });
  }

  /* o: { plan, taken:{key:{who,mine}}, pick (chosen key), edit } */
  function grid(o){
    var p = o.plan, h = '';
    for (var y = 0; y < p.rows; y++) for (var x = 0; x < p.cols; x++){
      var k = x + ',' + y, v = p.cells[k], t = o.taken[k], b = isBooth(v), cls = 'sq', txt = '', say;
      if (b){
        cls += ' k' + v + (t ? t.mine ? ' mine' : ' gone' : '');
        txt = '<b>' + label(k) + '</b><i>' + (t ? t.mine ? 'You' : 'Taken' : p.prices[v] || 'Free') + '</i>';
        say = 'Booth ' + label(k) + ', ' + KINDS[v] + ', ' + (t ? t.mine ? 'yours' : 'taken' : money(p.prices[v], p.currency));
      } else if (v){ cls += ' mk'; txt = '<i>' + MARKS[v][1] + '</i>'; say = MARKS[v][0]; }
      else say = 'Empty square ' + label(k);
      if (!b && !o.edit) h += '<span class="' + cls + '"' + (v ? '' : ' aria-hidden="true"') + '>' + txt + '</span>';
      else h += '<button type="button" class="' + cls + '" data-sq="' + k + '" aria-label="' + say + '"' + (o.edit ? '' : ' aria-pressed="' + (o.pick === k) + '"') + (t && !o.edit && !t.mine ? ' disabled' : '') + '>' + txt + '</button>';
    }
    return '<div class="floorbox" tabindex="0" role="group" aria-label="Floor plan"><div class="floor" style="--c:' + p.cols + '">' + h + '</div></div>';
  }
  function legend(p){
    return '<div class="flkey">' + KINDS.map(function(n, i){ var any = Object.keys(p.cells).some(function(k){ return p.cells[k] === i; });
      return any ? '<span><i class="sq k' + i + '"></i><b>' + n + '</b> ' + money(p.prices[i], p.currency) + '</span>' : ''; }).join('') + '</div>';
  }
  return { KINDS:KINDS, WHY:WHY, MARKS:MARKS, MAXC:MAXC, MAXR:MAXR, label:label, isBooth:isBooth, count:count, money:money, layout:layout, byPlace:byPlace, prices:prices, grid:grid, legend:legend };
})();
