/* principle-3 — AI suggests → rules calculate → people decide, drawn as a flow: three icon medals joined by arrows,
   lighting up in sequence in their lane colours; the text sits under each medal. */
YW.L['principle-3'] = function(s, ctx){
  var esc = YW.esc, ICON = { ai: 'spark', rules: 'calc', people: 'team' };
  var h = YW.eyebrow(s.eyebrow, 0) + YW.head(s.heading, 1) + YW.lede(s.lede, 2) + '<div class="p3">';
  (s.cols || []).forEach(function(c, i){
    var lane = String(c.badge).toLowerCase();
    h += '<div class="col glass lane-' + esc(lane) + '"' + YW.anim(i * 1.6 + 3) + '>' +
      (i ? '<svg class="join" viewBox="0 0 40 16" aria-hidden="true">' + YW.draw('M2 8H34M28 3L35 8L28 13', i * 1.6 + 2.5) + '</svg>' : '') +
      '<span class="medal">' + YW.iconSvg(ICON[lane] || 'spark', { sw: 1.6 }) + '</span>' +
      '<span class="badge">' + esc(ctx.labels['lane_' + lane] || c.badge) + '</span><h4>' + esc(c.title) + '</h4><p>' + esc(c.body) + '</p></div>';
  });
  return { html: h + '</div>' };
};
