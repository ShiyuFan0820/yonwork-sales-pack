/* before-after — shared row labels, "before" muted, "after" slides in */
YW.L['before-after'] = function(s, ctx){
  var esc = YW.esc, c = s.caps || {}, rows = s.rows || [];
  var h = YW.eyebrow(s.eyebrow, 0) + YW.head(s.heading, 1) + YW.lede(s.lede, 2) + '<div class="ba"' + YW.anim(3, 'fade') + '>' +
    '<div class="h"></div><div class="h b">' + esc(c.before) + '</div><div class="h a" style="--k:0">' + esc(c.after) + '</div>';
  rows.forEach(function(r, k){
    var last = k === rows.length - 1 ? ' last' : '';
    h += '<div class="lab' + last + '">' + YW.ico(ctx, ['rows', k, 'label'], k, r.icon, 'ico sm') + '<span>' + esc(r.label) + '</span></div><div class="b' + last + '">' + esc(r.before) + '</div><div class="a' + last + '" style="--k:' + (k + 1) + '">' + esc(r.after) + '</div>';
  });
  return { html: h + '</div>' + YW.band(s.band, 10) };
};
