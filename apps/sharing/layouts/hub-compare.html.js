/* hub-compare — app grid vs one hub; spokes draw in, then a slow dash flow (the only looping motion) */
YW.L['hub-compare'] = function(s, ctx){
  var esc = YW.esc, L = s.left || {}, R = s.right || {};
  var h = YW.eyebrow(s.eyebrow, 0) + YW.head(s.heading, 1) + YW.lede(s.lede, 2) + '<div class="hc">';
  h += '<div class="col glass old"' + YW.anim(3, 'left') + '><div class="eq">' + esc(L.eq) + ' <span class="cap muted">' + esc(L.cap) + '</span></div><div class="apps">' +
    (L.apps || []).map(function(a){ return '<div class="app">' + esc(a) + '<i>AI</i></div>'; }).join('') + '</div>' + YW.ul(L.points) + '</div>';
  var nodes = R.nodes || [], cx = 250, cy = 84, svg = '', flow = '', lab = '';
  nodes.forEach(function(n, i){
    var a = -Math.PI / 2 + i * 2 * Math.PI / nodes.length, x = cx + Math.cos(a) * 190, y = cy + Math.sin(a) * 64;
    var d = 'M' + cx + ' ' + cy + 'L' + x.toFixed(1) + ' ' + y.toFixed(1);
    svg += YW.draw(d, 5 + i * 0.6, 'spoke');
    flow += '<path class="flow" d="' + d + '"/>';
    var w = Math.max(64, YW.vlen(n) * 6.6 + 22);
    lab += '<g data-anim="pop" style="--d:' + YW.delay(6 + i * 0.6) + ';transform-box:fill-box;transform-origin:center"><rect x="' + (x - w / 2).toFixed(1) + '" y="' + (y - 13).toFixed(1) + '" width="' + w.toFixed(1) + '" height="26" rx="4" fill="#fff" stroke="#E5E5E5"/>' +
      '<text x="' + x.toFixed(1) + '" y="' + (y + 4.5).toFixed(1) + '" text-anchor="middle" font-size="12.5" font-weight="500" fill="#555555">' + esc(n) + '</text></g>';
  });
  svg += flow + lab + '<circle cx="' + cx + '" cy="' + cy + '" r="38" fill="#E60012"/><text x="' + cx + '" y="' + (cy + 5) + '" text-anchor="middle" font-size="14" font-weight="800" fill="#fff" style="font-family:var(--display)">' + esc(R.core) + '</text>';
  h += '<div class="col glass new"' + YW.anim(4, 'right') + '><div class="eq"><b>' + esc(R.eq) + '</b> <span class="cap">' + esc(R.cap) + '</span></div>' +
    '<svg class="hub" viewBox="0 0 500 168" aria-hidden="true">' + svg + '</svg>' + YW.ul(R.points) + '</div>';
  return { html: h + '</div>' };
};
