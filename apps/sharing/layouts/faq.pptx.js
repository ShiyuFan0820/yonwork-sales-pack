/* faq (PPTX) — 2-column Q/A cards */
YW.P.faq = function(slide, s, ctx){
  var d = ctx.d, T = ctx.T, items = s.items || [], y = d.header(slide, s) + 4, y0 = y, w = (1112 - 20) / 2, iw = w - 44;
  for (var r = 0; r < Math.ceil(items.length / 2); r++) {
    var row = items.slice(r * 2, r * 2 + 2);
    var qh = Math.max.apply(null, row.map(function(q){ return d.height(q.q, 20, iw - 60, true, 1.05); }));
    var ah = Math.max.apply(null, row.map(function(q){ return d.height(q.a, 17, iw - 60, false, 1.15); }));
    var rowsN = Math.ceil(items.length / 2), h = Math.max(20 + qh + 6 + ah + 20, (d.floor(false) - y0 - 16 * (rowsN - 1)) / rowsN);
    row.forEach(function(q, k){
      var x = 84 + k * (w + 20);
      var top = y + (h - (qh + 6 + ah)) / 2;
      d.card(slide, { x: x, y: y, w: w, h: h });
      d.icon(slide, d.iconName(ctx, ['items', r * 2 + k, 'q'], r * 2 + k, q.icon), x + 30, y + h / 2 - 16, 32, { x: x + 22, y: y + h / 2 - 24, w: 48, h: 48 });
      d.text(slide, q.q, { x: x + 84, y: top, w: iw - 60, h: qh, size: 20, bold: true, lh: 1.05 });
      d.text(slide, q.a, { x: x + 84, y: top + qh + 6, w: iw - 60, h: ah, size: 17, color: T.ink2, lh: 1.15 });
    });
    y += h + 16;
  }
};
