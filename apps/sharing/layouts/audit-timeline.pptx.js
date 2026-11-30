/* audit-timeline (PPTX) — a red line with dots; labels alternate above and below */
YW.P['audit-timeline'] = function(slide, s, ctx){
  var d = ctx.d, T = ctx.T, ev = s.events || [], n = ev.length, y = d.header(slide, s) + 4, mid = y + 165, cw = 180;
  d.rect(slide, { x: 84, y: mid - 1.5, w: 1112, h: 3, fill: T.red });
  ev.forEach(function(e, i){
    var cx = 84 + (i + 0.5) / n * 1112, up = i % 2 === 0, last = i === n - 1;
    d.ellipse(slide, { x: cx - 11, y: mid - 11, w: 22, h: 22, fill: last ? T.red : 'FFFFFF', line: T.red, lineW: 2.25 });
    var th = d.height(e.title, 20, cw, true, 1.05), bh = d.height(e.body, 15, cw, false, 1.12), bl = 18 + 4 + th + 4 + bh;
    var top = up ? mid - 30 - bl - 34 : mid + 30;
    d.icon(slide, d.iconName(ctx, ['events', i], i, e.icon), cx - 13, up ? top : top + bl + 6, 26, null);
    if (up) top += 34;
    d.text(slide, '0' + (i + 1), { x: cx - cw / 2, y: top, w: cw, h: 18, size: 11.5, bold: true, color: T.red, align: 'center', charSpacing: 1, lh: 1 });
    d.text(slide, e.title, { x: cx - cw / 2, y: top + 22, w: cw, h: th, size: 20, bold: true, align: 'center', lh: 1.05 });
    d.text(slide, e.body, { x: cx - cw / 2, y: top + 26 + th, w: cw, h: bh, size: 15, color: T.ink2, align: 'center', lh: 1.12 });
  });
  var end = y + 330 + 6;
  if (s.note) { d.text(slide, s.note, { x: 84, y: end, w: 1112, h: 24, size: 16, bold: true, color: T.ink2, lh: 1 }); end += 34; }
  d.band(slide, s.band, end);
};
