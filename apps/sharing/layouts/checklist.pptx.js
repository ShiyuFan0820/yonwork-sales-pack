/* icon in a soft square with a green tick badge on its corner (checklist rows) */
YW.ckIcon = function(slide, ctx, it, path, x, y, size){
  var d = ctx.d, T = ctx.T, i = path[path.length - 1] || 0;
  d.icon(slide, d.iconName(ctx, path, i, it.icon), x + size * 0.18, y + size * 0.18, size * 0.64, { x: x, y: y, w: size, h: size, r: 10 });
  d.ellipse(slide, { x: x + size - 14, y: y + size - 14, w: 20, h: 20, fill: T.green, line: 'FFFFFF', lineW: 1.5 });
  d.text(slide, '✓', { x: x + size - 14, y: y + size - 14, w: 20, h: 20, size: 11, bold: true, color: 'FFFFFF', align: 'center', valign: 'middle', lh: 1 });
};
/* checklist (PPTX) — ticked rows in one or two columns, or two captioned groups */
YW.P.checklist = function(slide, s, ctx){
  var d = ctx.d, T = ctx.T, y = d.header(slide, s) + 6, y0 = y, path0 = ['items'];
  function rows(items, x, w, yy, sm){
    var idx = 0;
    var ts = sm ? 18.5 : 21, bs = sm ? 15.5 : 17, iw = w - 20 - 40 - 16 - 20, idx = 0;
    items.forEach(function(it){
      var th = d.height(it.title, ts, iw, true, 1.05), bh = it.body ? d.height(it.body, bs, iw, false, 1.15) : 0, h = Math.max(30, th + (bh ? 4 + bh : 0)) + (sm ? 26 : 32);
      d.card(slide, { x: x, y: yy, w: w, h: h });
      YW.ckIcon(slide, ctx, it, path0.concat([idx++]), x + 20, yy + (sm ? 10 : 14), sm ? 36 : 40);
      d.text(slide, it.title, { x: x + 76, y: yy + (sm ? 13 : 16), w: iw, h: th, size: ts, bold: true, lh: 1.05 });
      if (it.body) d.text(slide, it.body, { x: x + 76, y: yy + (sm ? 13 : 16) + th + 4, w: iw, h: bh, size: bs, color: T.ink2, lh: 1.15 });
      yy += h + (sm ? 10 : 12);
    });
    return yy;
  }
  var end = y;
  if (s.groups) {
    var gw = (1112 - 22) / 2;
    s.groups.forEach(function(g, i){
      var x = 84 + i * (gw + 22);
      d.cap(slide, g.cap, x, y, gw, i ? T.ink2 : T.red);
      path0 = ['groups', i, 'items']; end = Math.max(end, rows(g.items || [], x, gw, y + 28, true));
    });
  } else {
    var items = s.items || [], two = items.length >= 4;
    if (!two) end = rows(items, 84, 1112, y, false);
    else {
      var cw = (1112 - 22) / 2, half = Math.ceil(items.length / 2);
      // keep rows aligned across the two columns: draw pairs with a shared height
      for (var r = 0; r < half; r++) {
        var pair = [items[r * 2], items[r * 2 + 1]].filter(Boolean), iw = cw - 96, rowsN = half, hmin = (d.floor(!!s.band) - y0 - 12 * (rowsN - 1)) / rowsN;
        var hh = Math.max(Math.min(hmin, 150), Math.max.apply(null, pair.map(function(it){ return Math.max(44, d.height(it.title, 21, iw, true, 1.05) + (it.body ? 4 + d.height(it.body, 17, iw, false, 1.15) : 0)) + 32; })));
        pair.forEach(function(it, k){
          var x = 84 + k * (cw + 22), th = d.height(it.title, 21, iw, true, 1.05), bh = it.body ? d.height(it.body, 17, iw, false, 1.15) : 0, top = y + (hh - th - (bh ? 4 + bh : 0)) / 2;
          d.card(slide, { x: x, y: y, w: cw, h: hh });
          YW.ckIcon(slide, ctx, it, ['items', r * 2 + k], x + 18, y + (hh - 44) / 2, 44);
          d.text(slide, it.title, { x: x + 76, y: top, w: iw, h: th, size: 21, bold: true, lh: 1.05 });
          if (it.body) d.text(slide, it.body, { x: x + 76, y: top + th + 4, w: iw, h: bh, size: 17, color: T.ink2, lh: 1.15 });
        });
        y += hh + 12;
      }
      end = y;
    }
  }
  d.band(slide, s.band, end + 10);
};
