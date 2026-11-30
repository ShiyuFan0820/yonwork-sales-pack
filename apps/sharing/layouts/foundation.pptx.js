/* foundation (PPTX) — tiles on a solid red foundation bar (PowerPoint has no gradient text; the bar is solid) */
YW.P.foundation = function(slide, s, ctx){
  var d = ctx.d, T = ctx.T, wf = s.workflows || [], y = d.header(slide, s) + 14, w = (1112 - 48) / 4, iw = w - 40;
  var th = Math.max.apply(null, wf.map(function(c){ return d.height(c.title, 23, iw, true, 1); }));
  var bh = Math.max.apply(null, wf.map(function(c){ return d.height(c.body, 18, iw, false, 1.15); }));
  var fh0 = d.height(s.foundation, 22, 1056, true, 1.1) + 48, h = Math.max(22 + 60 + 14 + 18 + 10 + th + 6 + bh + 22, d.floor(false) - y - 18 - fh0), panel = h - (22 + 14 + 18 + 10 + th + 6 + bh + 22);
  wf.forEach(function(c, i){
    var x = 84 + i * (w + 16);
    d.line(slide, x + w / 2, y + h, x + w / 2, y + h + 18, { color: 'CBD5E1', w: 1.5 });
    d.rect(slide, { x: x, y: y, w: w, h: h, fill: c.now ? T.hot : T.card, line: c.now ? T.red : T.node, dash: c.now ? 'solid' : 'dash', lineW: c.now ? 1.5 : 1, radius: 14 });
    var isz = Math.min(56, panel * 0.55);
    d.icon(slide, d.iconName(ctx, ['workflows', i], i + (c.now ? 0 : 3), c.icon), x + w / 2 - isz / 2, y + 22 + panel / 2 - isz / 2, isz, { x: x + 20, y: y + 22, w: iw, h: panel, fill: c.now ? 'FFFFFF' : 'F4F4F6' });
    var ty = y + 22 + panel + 14;
    d.cap(slide, c.cap, x + 20, ty, iw, c.now ? T.red : T.muted);
    d.text(slide, c.title, { x: x + 20, y: ty + 28, w: iw, h: th, size: 23, bold: true, lh: 1 });
    d.text(slide, c.body, { x: x + 20, y: ty + 34 + th, w: iw, h: bh, size: 18, color: T.ink2, lh: 1.15 });
  });
  var by = y + h + 18, fh = fh0;
  d.rect(slide, { x: 84, y: by, w: 1112, h: fh, fill: T.red, radius: 14 });
  d.text(slide, s.foundation, { x: 112, y: by, w: 1056, h: fh, size: 22, bold: true, color: 'FFFFFF', valign: 'middle', lh: 1.1 });
};
