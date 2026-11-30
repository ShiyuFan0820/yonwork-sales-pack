/* equation — 2–3 parts joined by operators (Agent = Model + Harness · read + rules = number). Parts slide together. */
YW.L.equation = function(s, ctx){
  var esc = YW.esc, parts = s.parts || [], ops = s.ops || [], n = parts.length;
  var h = YW.eyebrow(s.eyebrow, 0) + YW.head(s.heading, 1) + YW.lede(s.lede, 2) + '<div class="eqn">';
  parts.forEach(function(p, i){
    if (i) h += '<div class="op"' + YW.anim(5 + i, 'pop') + '>' + esc(ops[i - 1] || '+') + '</div>';
    var side = i === 0 ? -1 : i === n - 1 ? 1 : 0;
    h += '<div class="part tone-' + esc(p.tone || 'muted') + '"' + YW.anim(3 + i * 0.5, '', '--side:' + side) + '>' +
      YW.ico(ctx, ['parts', i], i, p.icon, 'ico') + (p.cap ? '<div class="cap">' + esc(p.cap) + '</div>' : '') + '<h4>' + esc(p.title) + '</h4><p>' + esc(p.body) + '</p></div>';
  });
  return { html: h + '</div>' + YW.band(s.band, 9) };
};
