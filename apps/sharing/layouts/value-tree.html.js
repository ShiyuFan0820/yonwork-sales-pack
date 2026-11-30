/* value-tree — one root, up to five leaves; elbow branches draw out from the root */
YW.L['value-tree'] = function(s, ctx){
  var esc = YW.esc, L = s.leaves || [], r = s.root || {}, LH = 68, G = 8, H = L.length * LH + (L.length - 1) * G;
  var h = YW.eyebrow(s.eyebrow, 0) + YW.head(s.heading, 1) + YW.lede(s.lede, 2) + '<div class="vt" style="height:' + H + 'px">';
  var paths = '';
  L.forEach(function(l, i){ var y = i * (LH + G) + LH / 2; paths += YW.draw('M330 ' + (H / 2) + 'H375V' + y + 'H420', 4 + i * 0.5); });
  h += '<svg class="br" viewBox="0 0 1112 ' + H + '" preserveAspectRatio="none" aria-hidden="true">' + paths + '</svg>';
  h += '<div class="root glass"' + YW.anim(3, 'pop') + '><h4>' + esc(r.title) + '</h4>' + (r.body ? '<p>' + esc(r.body) + '</p>' : '') + '</div><div class="leaves">';
  L.forEach(function(l, i){ h += '<div class="leaf glass" style="height:' + LH + 'px;--d:' + YW.delay(5 + i * 0.6) + '" data-anim="right"><h4>' + YW.ico(ctx, ['leaves', i], i, l.icon, 'ico sm') + esc(l.title) + '</h4><p>' + esc(l.body) + '</p></div>'; });
  return { html: h + '</div></div>' + YW.band(s.band, 10) };
};
