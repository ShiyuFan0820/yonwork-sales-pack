/* stats-ladder — 2 stat tiles (values from facts.yaml count up) + 4 bars growing from the bottom */
YW.L['stats-ladder'] = function(s){
  var esc = YW.esc, H = [205, 265, 330, 400];
  var h = YW.eyebrow(s.eyebrow, 0) + YW.head(s.heading, 1) + '<div class="sl"><div class="stats">';
  (s.stats || []).forEach(function(t, i){
    h += '<div class="stat glass ' + esc(t.tone || '') + '"' + YW.anim(i + 2) + '><div class="v" data-count>' + esc(t.value) + '</div><p>' + esc(t.label) + '</p></div>';
  });
  h += '</div><div class="bars">';
  (s.levels || []).forEach(function(l, i){
    h += '<div class="bar glass l' + (i + 1) + '" style="height:' + H[i] + 'px;--d:' + YW.delay(i * 1.5 + 4) + '" data-anim="grow">' +
      '<div class="cap">' + esc(l.tag) + '</div><h4>' + esc(l.title) + '</h4><p>' + esc(l.body) + '</p><div class="who">' + esc(l.who) + '</div></div>';
  });
  return { html: h + '</div></div>' + (s.source ? '<div class="src"' + YW.anim(10, 'fade') + '>' + esc(s.source) + '</div>' : '') };
};
