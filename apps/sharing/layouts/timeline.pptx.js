/* timeline (PPTX) — a line with milestone dots and cards */
YW.P.timeline = function(slide, s, ctx){
  var d = ctx.d, T = ctx.T, P = s.points || [], n = P.length, gap = 22, w = (1112 - gap * (n - 1)) / n, iw = w - 48;
  var y = d.header(slide, s) + 14;
  d.rect(slide, { x: 84, y: y + 14, w: 1112, h: 3, fill: T.node });
  var th = Math.max.apply(null, P.map(function(p){ return d.height(p.title, 24, iw, true, 1.05); }));
  var bh = Math.max.apply(null, P.map(function(p){ return d.height(p.body, 17, iw, false, 1.2); }));
  var cy = y + 44, h = 24 + 18 + 8 + th + 8 + bh + 26;
  P.forEach(function(p, i){
    var x = 84 + i * (w + gap);
    d.ellipse(slide, { x: x + 24, y: y + 4, w: 22, h: 22, fill: p.now ? T.red : 'FFFFFF', line: p.now ? T.red : T.node, lineW: 2.25 });
    d.card(slide, { x: x, y: cy, w: w, h: h, fill: p.now ? T.red_tint : 'FFFFFF', line: p.now ? T.red : T.line });
    d.cap(slide, p.cap, x + 24, cy + 24, iw, p.now ? T.red : T.muted);
    d.text(slide, p.title, { x: x + 24, y: cy + 50, w: iw, h: th, size: 24, bold: true, lh: 1.05 });
    d.text(slide, p.body, { x: x + 24, y: cy + 58 + th, w: iw, h: bh, size: 17, color: T.ink2, lh: 1.2 });
  });
  d.band(slide, s.band, cy + h + 22);
};
