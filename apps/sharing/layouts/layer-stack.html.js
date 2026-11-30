/* layer-stack — stacked layers listed bottom first; the stack builds from the bottom */
YW.L['layer-stack'] = function(s, ctx){
  var esc = YW.esc, L = s.layers || [];
  var h = YW.eyebrow(s.eyebrow, 0) + YW.head(s.heading, 1) + YW.lede(s.lede, 2) + '<div class="stack s' + L.length + '">';
  L.forEach(function(l, i){
    h += '<div class="layer glass' + (l.hot || l.highlight ? ' hot' : '') + '"' + YW.anim(3 + i, 'up') + '><div class="n">' + (l.n ? esc(l.n) : '0' + (i + 1)) + '</div>' +
      '<h4>' + YW.ico(ctx, ['layers', i], i, l.icon, 'ico sm') + esc(l.title) + '</h4><p>' + esc(l.body) + '</p>' + (l.tag ? '<span class="pilltag">' + esc(l.tag) + '</span>' : '<span></span>') + '</div>';
  });
  h += '</div>';
  if (s.chips && s.chips.length) h += '<div class="chips"' + YW.anim(9, 'fade') + '>' + s.chips.map(function(c){ return '<span class="chip">' + esc(c) + '</span>'; }).join('') + '</div>';
  return { html: h + YW.band(s.band, 10) };
};
