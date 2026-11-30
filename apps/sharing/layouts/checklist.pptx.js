/* checklist (PPTX) — ticked rows in one or two columns, or two captioned groups */
YW.P.checklist = function(slide, s, ctx){
  var d = ctx.d, T = ctx.T, y = d.header(slide, s) + 6;
  function rows(items, x, w, yy, sm){
    var ts = sm ? 18.5 : 20, bs = sm ? 15 : 16, iw = w - 20 - 30 - 16 - 20;
    items.forEach(function(it){
      var th = d.height(it.title, ts, iw, true, 1.05), bh = it.body ? d.height(it.body, bs, iw, false, 1.15) : 0, h = Math.max(30, th + (bh ? 4 + bh : 0)) + (sm ? 26 : 32);
      d.card(slide, { x: x, y: yy, w: w, h: h });
      d.rect(slide, { x: x + 20, y: yy + (sm ? 13 : 16), w: 30, h: 30, fill: T.green, radius: 4 });
      d.text(slide, '✓', { x: x + 20, y: yy + (sm ? 13 : 16), w: 30, h: 30, size: 16, bold: true, color: 'FFFFFF', align: 'center', valign: 'middle', lh: 1 });
      d.text(slide, it.title, { x: x + 66, y: yy + (sm ? 13 : 16), w: iw, h: th, size: ts, bold: true, lh: 1.05 });
      if (it.body) d.text(slide, it.body, { x: x + 66, y: yy + (sm ? 13 : 16) + th + 4, w: iw, h: bh, size: bs, color: T.ink2, lh: 1.15 });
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
      end = Math.max(end, rows(g.items || [], x, gw, y + 28, true));
    });
  } else {
    var items = s.items || [], two = items.length >= 4;
    if (!two) end = rows(items, 84, 1112, y, false);
    else {
      var cw = (1112 - 22) / 2, half = Math.ceil(items.length / 2);
      // keep rows aligned across the two columns: draw pairs with a shared height
      for (var r = 0; r < half; r++) {
        var pair = [items[r * 2], items[r * 2 + 1]].filter(Boolean), iw = cw - 86;
        var hh = Math.max.apply(null, pair.map(function(it){ return Math.max(30, d.height(it.title, 20, iw, true, 1.05) + (it.body ? 4 + d.height(it.body, 16, iw, false, 1.15) : 0)) + 32; }));
        pair.forEach(function(it, k){
          var x = 84 + k * (cw + 22), th = d.height(it.title, 20, iw, true, 1.05), bh = it.body ? d.height(it.body, 16, iw, false, 1.15) : 0;
          d.card(slide, { x: x, y: y, w: cw, h: hh });
          d.rect(slide, { x: x + 20, y: y + 16, w: 30, h: 30, fill: T.green, radius: 4 });
          d.text(slide, '✓', { x: x + 20, y: y + 16, w: 30, h: 30, size: 16, bold: true, color: 'FFFFFF', align: 'center', valign: 'middle', lh: 1 });
          d.text(slide, it.title, { x: x + 66, y: y + 16, w: iw, h: th, size: 20, bold: true, lh: 1.05 });
          if (it.body) d.text(slide, it.body, { x: x + 66, y: y + 20 + th, w: iw, h: bh, size: 16, color: T.ink2, lh: 1.15 });
        });
        y += hh + 12;
      }
      end = y;
    }
  }
  d.band(slide, s.band, end + 10);
};
