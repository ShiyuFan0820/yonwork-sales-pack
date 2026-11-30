/* steps-3 (PPTX) — three steps with an icon panel, arrows between; a future step is dashed. Stretches to the floor. */
YW.P['steps-3'] = function(slide, s, ctx){
  var d = ctx.d, T = ctx.T, st = s.steps || [], y = d.header(slide, s) + 4, aw = 34, w = (1112 - aw * 2) / 3, iw = w - 44;
  var th = Math.max.apply(null, st.map(function(c){ return d.height(c.title, 26, iw, true, 1); }));
  var bh = Math.max.apply(null, st.map(function(c){ return d.height(c.body, 19, iw, false, 1.15); }));
  var xh = Math.max.apply(null, st.map(function(c){ return c.example ? d.height(c.example, 16, iw, false, 1.15) : 0; }));
  var text = 18 + 10 + th + 8 + bh + (xh ? 14 + 12 + xh : 0);
  var panel = Math.max(70, Math.min(190, d.floor(!!s.band) - y - 22 - text - 24 - 14)), h = 22 + panel + 14 + text + 24;
  st.forEach(function(c, i){
    var x = 84 + i * (w + aw), yy = y + 22;
    if (i) d.line(slide, x - aw + 6, y + h / 2, x - 6, y + h / 2, { color: T.node, w: 1.5, end: true });
    if (c.future) d.rect(slide, { x: x, y: y, w: w, h: h, line: T.node, dash: 'dash', lineW: 1.5, radius: 14 });
    else d.card(slide, { x: x, y: y, w: w, h: h });
    var isz = Math.min(64, panel * 0.55);
    d.icon(slide, d.iconName(ctx, ['steps', i], i, c.icon), x + w / 2 - isz / 2, yy + panel / 2 - isz / 2, isz, { x: x + 22, y: yy, w: iw, h: panel });
    yy += panel + 14;
    d.cap(slide, c.cap, x + 22, yy, iw); yy += 28;
    d.text(slide, c.title, { x: x + 22, y: yy, w: iw, h: th, size: 26, bold: true, lh: 1 }); yy += th + 8;
    d.text(slide, c.body, { x: x + 22, y: yy, w: iw, h: bh, size: 19, color: T.ink2, lh: 1.15 }); yy += bh + 14;
    if (c.example) {
      d.line(slide, x + 22, yy, x + w - 22, yy, { color: T.node, dash: 'dash', w: 1 });
      d.text(slide, c.example, { x: x + 22, y: yy + 12, w: iw, h: xh, size: 16, color: T.muted, lh: 1.15, italic: true });
    }
  });
  d.band(slide, s.band, y + h + 20);
};
