/* checklist — ticked rows (one or two columns), or two captioned groups. Ticks come in, staggered. */
YW.L.checklist = function(s, ctx){
  var esc = YW.esc, n = 0, g = -1, k = 0;
  var item = function(it, j){ var path = s.groups ? ['groups', g, 'items', j] : ['items', j]; return '<div class="item glass"' + YW.anim(3 + n++ * 0.7) + '>' + '<span class="icw">' + YW.ico(ctx, path, n, it.icon, 'ico') + '<span class="tk">✓</span></span><div><h4>' + esc(it.title) + '</h4>' + (it.body ? '<p>' + esc(it.body) + '</p>' : '') + '</div></div>'; };
  var h = YW.eyebrow(s.eyebrow, 0) + YW.head(s.heading, 1) + YW.lede(s.lede, 2);
  if (s.groups) h += '<div class="ck groups">' + s.groups.map(function(gr){ g++; return '<div class="grp"><div class="cap">' + esc(gr.cap) + '</div>' + (gr.items || []).map(item).join('') + '</div>'; }).join('') + '</div>';
  else h += '<div class="ck' + ((s.items || []).length >= 4 ? ' c2' : '') + '">' + (s.items || []).map(item).join('') + '</div>';
  return { html: h + YW.band(s.band, 10) };
};
