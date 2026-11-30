/* steps-5 — five numbered steps with drawn connectors */
YW.L['steps-5'] = function(s, ctx){
  var esc = YW.esc, h = YW.eyebrow(s.eyebrow, 0) + YW.head(s.heading, 1) + YW.lede(s.lede, 2) + '<div class="steps s5">';
  (s.steps || []).forEach(function(c, i){
    if (i) h += YW.arrowSvg(i * 1.5 + 2);
    h += '<div class="card glass' + (c.highlight ? ' hot' : '') + '"' + YW.anim(i * 1.5 + 3, 'pop') + '><div class="numrow"><div class="num">0' + (i + 1) + '</div>' + YW.ico(ctx, ['steps', i], i, c.icon, 'ico') + '</div><h4>' + esc(c.title) + '</h4><p>' + esc(c.body) + '</p></div>';
  });
  return { html: h + '</div>' + YW.band(s.band, 10) };
};
