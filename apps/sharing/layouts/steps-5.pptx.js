/* steps-5 (PPTX) */
YW.P['steps-5'] = function(slide, s, ctx){
  var d = ctx.d, T = ctx.T, st = s.steps || [], y = d.header(slide, s) + 4, aw = 22, w = (1112 - aw * 4) / 5, iw = w - 32;
  var th = Math.max.apply(null, st.map(function(c){ return d.height(c.title, 20, iw, true, 1); }));
  var bh = Math.max.apply(null, st.map(function(c){ return d.height(c.body, 17, iw, false, 1.15); }));
  var h = Math.max(20 + 42 + 14 + th + 6 + bh + 22, Math.min(360, d.floor(!!s.band) - y - 20));
  st.forEach(function(c, i){
    var x = 84 + i * (w + aw);
    if (i) d.line(slide, x - aw + 3, y + h / 2, x - 3, y + h / 2, { color: T.node, w: 1.5, end: true });
    d.card(slide, { x: x, y: y, w: w, h: h, fill: c.highlight ? T.hot : 'FFFFFF', line: c.highlight ? T.red : undefined, lineW: c.highlight ? 1.5 : 0.75 });
    var top = y + (h - (42 + 14 + th + 6 + bh)) / 2;
    d.text(slide, '0' + (i + 1), { x: x + 16, y: top + 6, w: 60, h: 30, size: 24, bold: true, color: T.red, lh: 1 });
    d.icon(slide, d.iconName(ctx, ['steps', i], i, c.icon), x + w - 16 - 40, top, 40, null);
    d.text(slide, c.title, { x: x + 16, y: top + 56, w: iw, h: th, size: 20, bold: true, lh: 1 });
    d.text(slide, c.body, { x: x + 16, y: top + 62 + th, w: iw, h: bh, size: 17, color: T.ink2, lh: 1.15 });
  });
  d.band(slide, s.band, y + h + 20);
};
