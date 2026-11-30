/* layouts/_grid.pptx.js — shared card grid (PPTX) for cards-3 / cards-5 / cards-6: an icon panel on top, title, body,
   optional tag. Rows stretch so the grid reaches the floor (round 2 §G.4); the icon panel takes the extra height.
   opt: cols, gap, ts, bs, pad, band (true if a band follows), key ('cards'), minPanel, panelMax */
YW.cardGrid = function(slide, cards, ctx, y, opt){
  var d = ctx.d, T = ctx.T, cols = opt.cols, gap = opt.gap, w = (1112 - gap * (cols - 1)) / cols, pad = opt.pad || 22, iw = w - pad * 2;
  var rows = Math.ceil(cards.length / cols), avail = d.floor(opt.band) - y, minPanel = opt.minPanel || 64, maxPanel = opt.panelMax || 200;
  var texts = [];
  for (var r = 0; r < rows; r++) {
    var row = cards.slice(r * cols, r * cols + cols);
    var th = Math.max.apply(null, row.map(function(c){ return d.height(c.title, opt.ts, iw, true, 1.05); }));
    var bh = Math.max.apply(null, row.map(function(c){ return d.height(c.body, opt.bs, iw, false, 1.15); }));
    var tagH = row.some(function(c){ return c.tag; }) ? 34 : 0;
    texts.push({ th: th, bh: bh, tagH: tagH, need: pad + minPanel + 14 + th + 8 + bh + tagH + pad });
  }
  var need = texts.reduce(function(a, t){ return a + t.need; }, 0) + gap * (rows - 1), extra = Math.max(0, avail - need) / rows;
  for (var r2 = 0; r2 < rows; r2++) {
    var t = texts[r2], panel = Math.min(maxPanel, minPanel + extra), h = pad + panel + 14 + t.th + 8 + t.bh + t.tagH + pad;
    cards.slice(r2 * cols, r2 * cols + cols).forEach(function(c, k){
      var x = 84 + k * (w + gap), i = r2 * cols + k, hot = c.highlight || c.now;
      d.card(slide, { x: x, y: y, w: w, h: h, fill: hot ? T.red_tint : 'FFFFFF', line: hot ? T.red : undefined });
      var icon = d.iconName(ctx, [opt.key || 'cards', i], i, c.icon), isz = Math.min(panel * 0.5, opt.ts * 2.6);
      d.icon(slide, icon, x + w / 2 - isz / 2, y + pad + panel / 2 - isz / 2, isz, { x: x + pad, y: y + pad, w: iw, h: panel, fill: hot ? 'FFFFFF' : 'F4F4F6' });
      var ty = y + pad + panel + 14;
      d.text(slide, c.title, { x: x + pad, y: ty, w: iw, h: t.th, size: opt.ts, bold: true, lh: 1.05 });
      d.text(slide, c.body, { x: x + pad, y: ty + t.th + 8, w: iw, h: t.bh, size: opt.bs, color: T.ink2, lh: 1.15 });
      if (c.tag) d.pill(slide, c.tag, x + pad, y + h - pad - 24, { size: 10.5, h: 24, pad: 18 });
    });
    y += h + gap;
  }
  return y - gap;
};
