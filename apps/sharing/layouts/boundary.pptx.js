/* boundary (PPTX) — per option: provider box, arrow crossing the line (dashed when nothing crosses), dashed network box with chips */
YW.P.boundary = function(slide, s, ctx){
  var d = ctx.d, T = ctx.T, L = s.labels || {}, cols = s.cols || [], gap = 20, w = (1112 - gap * (cols.length - 1)) / cols.length;
  var y = d.header(slide, s) + 4, ph = 360;
  cols.forEach(function(c, i){
    var x = 84 + i * (w + gap), none = /^(nothing|无|none)$/i.test(String(c.crosses).trim()), yy = y + 18;
    d.card(slide, { x: x, y: y, w: w, h: ph });
    d.text(slide, c.title, { x: x + 18, y: yy, w: w - 36, h: 30, size: 22, bold: true, lh: 1 }); yy += 42;
    d.rect(slide, { x: x + 18, y: yy, w: w - 36, h: 40, fill: T.soft, line: T.line, radius: 8 });
    d.text(slide, L.out, { x: x + 18, y: yy, w: w - 36, h: 40, size: 14.5, color: none ? T.muted : T.ink2, align: 'center', valign: 'middle', lh: 1 }); yy += 40;
    var ax = x + 18 + (w - 36) * 0.32;
    d.line(slide, ax, yy + 78, ax, yy + 4, { color: none ? T.node : T.red, w: 1.5, dash: none ? 'dash' : 'solid', end: !none });
    var ch = d.height(c.crosses, 13.5, (w - 36) * 0.6, true, 1.1);
    d.text(slide, c.crosses, { x: ax + 16, y: yy + 39 - ch / 2, w: (w - 36) * 0.62, h: ch, size: 13.5, bold: true, color: none ? T.green : T.red_deep, lh: 1.1 }); yy += 82;
    var nh = y + ph - 18 - yy;
    d.rect(slide, { x: x + 18, y: yy, w: w - 36, h: nh, line: T.ink, dash: 'dash', lineW: 1.25, radius: 8 });
    var lw = d.width(String(L.net).toUpperCase(), 11.5, true) + 12;
    d.rect(slide, { x: x + 30, y: yy - 9, w: lw, h: 18, fill: 'FFFFFF' });
    d.text(slide, String(L.net).toUpperCase(), { x: x + 36, y: yy - 9, w: lw, h: 18, size: 11.5, bold: true, color: T.ink, valign: 'middle', charSpacing: 1, lh: 1 });
    var cx = x + 32, cy = yy + 22;
    (c.inside || []).forEach(function(t){
      var pw = d.width(t, 15, false) + 30;
      if (cx + pw > x + w - 32) { cx = x + 32; cy += 42; }
      cx += d.pill(slide, t, cx, cy, { size: 15, h: 34, pad: 30, upper: false, fill: T.soft, color: T.ink2, line: T.line }) + 8;
    });
  });
  var end = y + ph + 22;
  if (s.band) d.band(slide, s.band, end);
  else if (s.question) d.qband(slide, s.question, end);
};
