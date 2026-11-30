/* steps-3 — three steps with drawn connectors; a `future` step stays dashed */
YW.arrowSvg = function(i){ return '<div class="arrow"><svg viewBox="0 0 30 14" preserveAspectRatio="none">' + YW.draw('M2 7H26', i) + YW.draw('M21 2L27 7L21 12', i + 0.5, 'tip') + '</svg></div>'; };
YW.L['steps-3'] = function(s, ctx){
  var esc = YW.esc, h = YW.eyebrow(s.eyebrow, 0) + YW.head(s.heading, 1) + YW.lede(s.lede, 2) + '<div class="steps s3">';
  (s.steps || []).forEach(function(c, i){
    if (i) h += YW.arrowSvg(i * 2 + 2);
    h += '<div class="card glass' + (c.future ? ' future' : '') + '"' + YW.anim(i * 2 + 3, 'pop') + '>' + YW.ico(ctx, ['steps', i], i, c.icon, 'ico') + '<div class="cap">' + esc(c.cap) + '</div><h4>' + esc(c.title) + '</h4><p>' + esc(c.body) + '</p>' +
      (c.example ? '<div class="ex">' + esc(c.example) + '</div>' : '') + '</div>';
  });
  return { html: h + '</div>' + YW.band(s.band, 9) };
};
