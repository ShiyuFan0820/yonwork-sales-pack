/* flow-checkpoints — up to 6 nodes on one line; kinds: step · ai · check (diamond) · person · end.
   Optional branch box under one node (e.g. "fails a check → exception queue"). Connector draws, markers light up in order. */
YW.L['flow-checkpoints'] = function(s){
  var esc = YW.esc, st = s.steps || [], n = st.length, W = 1112, gap = 22, w = (W - gap * (n - 1)) / n;
  var cx = function(i){ return w / 2 + i * (w + gap); };
  var h = YW.eyebrow(s.eyebrow, 0) + YW.head(s.heading, 1) + YW.lede(s.lede, 2) + '<div class="flow">';
  var wire = YW.draw('M' + cx(0).toFixed(1) + ' 0H' + cx(n - 1).toFixed(1), 3);
  for (var g = 0; g < n - 1; g++) { var mx = cx(g) + (w + gap) / 2; wire += YW.draw('M' + (mx - 5).toFixed(1) + ' -6L' + (mx + 2).toFixed(1) + ' 0L' + (mx - 5).toFixed(1) + ' 6', 3.5 + g * 0.5); }
  h += '<svg class="wire" viewBox="0 0 ' + W + ' 1" preserveAspectRatio="none" aria-hidden="true" style="height:1px">' + wire + '</svg>';
  h += '<div class="nodes" style="--n:' + n + '">';
  st.forEach(function(x, i){
    var k = x.kind || 'step';
    h += '<div class="node glass k-' + esc(k) + '"' + YW.anim(4 + i * 0.8, 'pop') + '><div class="mk" data-lit><b>' + (k === 'check' ? '?' : k === 'end' ? '✓' : String(i + 1)) + '</b></div>' +
      '<h4>' + esc(x.title) + '</h4>' + (x.body ? '<p>' + esc(x.body) + '</p>' : '') + '</div>';
  });
  h += '</div>';
  var b = s.branch;
  if (b) {
    var bw = Math.min(420, Math.max(300, w * 1.6)), bx = Math.max(0, Math.min(W - bw, cx(b.from || 0) - bw / 2)), off = cx(b.from || 0) - bx;
    h += '<div class="branch"' + YW.anim(10, 'drop', '--bw:' + bw.toFixed(0) + 'px;--bx:' + bx.toFixed(0) + 'px') + '>' +
      '<svg viewBox="0 0 20 46" style="position:absolute;left:' + (off - 10).toFixed(0) + 'px;top:-47px;width:20px;height:46px;overflow:visible" aria-hidden="true">' +
      '<path d="M10 0V40M5 35L10 41L15 35" fill="none" stroke="#E60012" stroke-width="2" stroke-dasharray="5 4"/></svg>' +
      '<div class="cap">' + esc(b.cap) + '</div><h4>' + esc(b.title) + '</h4><p>' + esc(b.body) + '</p></div>';
  }
  return { html: h + '</div>' + YW.band(s.band, 11) };
};
