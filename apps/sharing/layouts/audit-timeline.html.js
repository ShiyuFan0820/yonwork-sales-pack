/* audit-timeline — one document traced left to right; labels alternate above and below. The line draws, dots pop. */
YW.L['audit-timeline'] = function(s, ctx){
  var esc = YW.esc, ev = s.events || [], n = ev.length;
  var h = YW.eyebrow(s.eyebrow, 0) + YW.head(s.heading, 1) + YW.lede(s.lede, 2) + '<div class="tl"><div class="line"' + YW.anim(3, 'line') + '></div>';
  ev.forEach(function(e, i){
    var left = (i + 0.5) / n * 100;
    h += '<div class="ev ' + (i % 2 ? 'dn' : 'up') + '" style="left:' + left.toFixed(2) + '%;--d:' + YW.delay(4 + i * 0.8) + '" data-anim="' + (i % 2 ? 'drop' : 'up') + '">' +
      '<div class="dot"></div>' + YW.ico(ctx, ['events', i], i, e.icon, 'ico sm') + '<div class="n">0' + (i + 1) + '</div><h4>' + esc(e.title) + '</h4><p>' + esc(e.body) + '</p></div>';
  });
  return { html: h + '</div>' + (s.note ? '<div class="note"' + YW.anim(10, 'fade') + '>' + esc(s.note) + '</div>' : '') + YW.band(s.band, 10) };
};
