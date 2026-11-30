/* matrix — 2×2: y = value (top high), x = feasibility (right high). quads: [top-left, top-right, bottom-left, bottom-right].
   Quadrants fade in; the highlighted one ("start here") comes last. */
YW.L.matrix = function(s, ctx){
  var esc = YW.esc, A = s.axes || {}, Q = s.quads || [], L = ctx.labels;
  var h = YW.eyebrow(s.eyebrow, 0) + YW.head(s.heading, 1) + YW.lede(s.lede, 2) + '<div class="mx">' +
    '<div class="yax"' + YW.anim(3, 'fade') + '><span>' + esc(A.y) + '</span><i class="hi">' + esc(L.high) + '</i><i class="lo">' + esc(L.low) + '</i></div>';
  var pos = [[1, 2], [1, 3], [2, 2], [2, 3]], k = 0;
  Q.forEach(function(q, i){
    var d = q.hot ? 9 : 4 + k++ * 1;
    h += '<div class="q glass' + (q.hot ? ' hot' : '') + '" style="grid-row:' + pos[i][0] + ';grid-column:' + pos[i][1] + ';--d:' + YW.delay(d) + '" data-anim="' + (q.hot ? 'pop' : 'fade') + '">' + YW.ico(ctx, ['quads', i], i, q.icon, 'ico') + '<h4>' + esc(q.title) + '</h4><p>' + esc(q.body) + '</p></div>';
  });
  h += '<div class="xax"' + YW.anim(3, 'fade') + '><span>' + esc(A.x) + '</span><i class="lo">' + esc(L.low) + '</i><i class="hi">' + esc(L.high) + '</i></div>';
  return { html: h + '</div>' };
};
