/* layer-stack (PPTX) — stacked rectangles, first listed at the bottom */
YW.P['layer-stack'] = function(slide, s, ctx){
  var d = ctx.d, T = ctx.T, L = s.layers || [], big = L.length <= 4, y = d.header(slide, s) + 6;
  var ts = big ? 23 : 21, bs = big ? 17.5 : 16.5, tw = 250, tagW = Math.max.apply(null, L.map(function(l){ return l.tag ? d.width(l.tag, 13, true) + 26 : 0; }));
  var bw = 1112 - 44 - 54 - 18 - tw - 18 - (tagW ? tagW + 18 : 0);
  var hs = L.map(function(l){ return Math.max(big ? 76 : 64, Math.max(d.height(l.title, ts, tw, true, 1.05), d.height(l.body, bs, bw, false, 1.15)) + (big ? 30 : 24)); });
  var order = L.map(function(_, i){ return i; }).reverse();
  order.forEach(function(i){
    var l = L[i], h = hs[i], x = 84;
    d.card(slide, { x: x, y: y, w: 1112, h: h, fill: l.hot || l.highlight ? T.red_tint : 'FFFFFF', line: l.hot || l.highlight ? T.red : T.line });
    d.text(slide, l.n || ('0' + (i + 1)), { x: x + 22, y: y, w: 54, h: h, size: 20, bold: true, color: l.hot ? T.red : T.muted, valign: 'middle', lh: 1 });
    d.icon(slide, d.iconName(ctx, ['layers', i], i, l.icon), x + 22 + 54 + 18, y + h / 2 - 15, 30, null);
    d.text(slide, l.title, { x: x + 22 + 54 + 18 + 42, y: y, w: tw - 42, h: h, size: ts, bold: true, valign: 'middle', lh: 1.05 });
    d.text(slide, l.body, { x: x + 22 + 54 + 18 + tw + 18, y: y, w: bw, h: h, size: bs, color: T.ink2, valign: 'middle', lh: 1.15 });
    if (l.tag) d.pill(slide, l.tag, x + 1112 - 22 - tagW, y + h / 2 - 14, { size: 13, h: 28, pad: 26, upper: false, fill: l.hot ? 'FFFFFF' : T.soft, color: l.hot ? T.red_deep : T.ink2, line: T.line });
    y += h + 8;
  });
  if (s.chips && s.chips.length) {
    var x = 84; y += 12;
    s.chips.forEach(function(c){ x += d.pill(slide, '✓ ' + c, x, y, { size: 15, h: 34, pad: 30, upper: false, fill: 'FFFFFF', color: T.ink2, line: T.line }) + 10; });
    y += 34;
  }
  d.band(slide, s.band, y + 14);
};
