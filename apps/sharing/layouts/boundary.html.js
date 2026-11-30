/* boundary — one panel per option: the network line draws first, then what stays inside and what crosses it */
YW.L.boundary = function(s, ctx){
  var esc = YW.esc, L = s.labels || {}, h = YW.eyebrow(s.eyebrow, 0) + YW.head(s.heading, 1) + YW.lede(s.lede, 2) + '<div class="bd">';
  (s.cols || []).forEach(function(c, i){
    var none = /^(nothing|无|none)$/i.test(String(c.crosses).trim()), d = 3 + i * 0.4;
    h += '<div class="pane glass' + (none ? ' none' : '') + '"' + YW.anim(d - 1, 'fade') + '><h4>' + esc(c.title) + '</h4>' +
      '<div class="out"' + YW.anim(d + 4, 'fade') + '>' + esc(L.out) + '</div>' +
      '<div class="cross"><svg viewBox="0 0 20 78" preserveAspectRatio="none" aria-hidden="true">' + YW.draw('M10 76V6M5 12L10 5L15 12', d + 3.5) + '</svg>' +
        '<span' + YW.anim(d + 4.5, 'fade') + '>' + esc(c.crosses) + '</span></div>' +
      '<div class="net"><svg class="edge" aria-hidden="true"><rect x="1" y="1" rx="8" pathLength="1" data-draw style="--d:' + YW.delay(d) + '"/></svg>' +
        '<span class="lab"' + YW.anim(d + 0.5, 'fade') + '>' + esc(L.net) + '</span>' +
        (c.inside || []).map(function(x, k){ return '<span class="chip"' + YW.anim(d + 1.5 + k * 0.5, 'pop') + '>' + esc(x) + '</span>'; }).join('') + '</div></div>';
  });
  return { html: h + '</div>' + YW.band(s.band, 11) + (s.question ? '<div class="qband"' + YW.anim(11, 'fade') + '>' + esc(s.question) + '</div>' : '') };
};
