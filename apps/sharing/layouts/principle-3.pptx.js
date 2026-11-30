/* principle-3 (PPTX) — AI → RULES → PEOPLE: icon medals joined by arrows, badges in lane colours */
YW.P['principle-3'] = function(slide, s, ctx){
  var d = ctx.d, T = ctx.T, cols = s.cols || [], y = d.header(slide, s) + 14, gap = 56, w = (1112 - gap * 2) / 3, iw = w - 60;
  var LANE = { AI: T.lane_ai, RULES: T.lane_erp, PEOPLE: T.lane_people }, ICON = { AI: 'spark', RULES: 'calc', PEOPLE: 'team' };
  var th = Math.max.apply(null, cols.map(function(c){ return d.height(c.title, 30, iw, true, 1); }));
  var bh = Math.max.apply(null, cols.map(function(c){ return d.height(c.body, 20, iw, false, 1.2); }));
  var h = Math.max(36 + 120 + 22 + 32 + 18 + th + 10 + bh + 32, d.floor(false) - y);
  cols.forEach(function(c, i){
    var x = 84 + i * (w + gap), B = String(c.badge).toUpperCase(), col = LANE[B] || T.red, yy = y + 36;
    d.card(slide, { x: x, y: y, w: w, h: h });
    d.rect(slide, { x: x + 14, y: y, w: w - 28, h: 4, fill: col });
    if (i) d.line(slide, x - gap + 8, y + 36 + 60, x - 8, y + 36 + 60, { color: T.node, w: 1.75, end: true });
    d.ellipse(slide, { x: x + 30, y: yy, w: 120, h: 120, fill: 'FFFFFF', line: col, lineW: 2 });
    d.icon(slide, ICON[B] || 'spark', x + 60, yy + 30, 60, null); yy += 142;
    d.pill(slide, ctx.labels['lane_' + String(c.badge).toLowerCase()] || c.badge, x + 30, yy, { size: 14, h: 32, pad: 28, fill: col, color: 'FFFFFF' }); yy += 50;
    d.text(slide, c.title, { x: x + 30, y: yy, w: iw, h: th, size: 30, bold: true, lh: 1 }); yy += th + 10;
    d.text(slide, c.body, { x: x + 30, y: yy, w: iw, h: bh, size: 20, color: T.ink2, lh: 1.2 });
  });
};
