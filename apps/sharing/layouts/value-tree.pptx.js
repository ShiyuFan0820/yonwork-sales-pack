/* value-tree (PPTX) — root box, elbow connectors, leaves */
YW.P['value-tree'] = function(slide, s, ctx){
  var d = ctx.d, T = ctx.T, L = s.leaves || [], r = s.root || {}, LH = 68, G = 8, H = L.length * LH + (L.length - 1) * G;
  var y = d.header(slide, s) + 8, rw = 330, lx = 84 + 420, lw = 1112 - 420;
  var rt = d.height(r.title, 27, rw - 52, true, 1.1), rb = r.body ? d.height(r.body, 17, rw - 52, false, 1.2) : 0, rh = 28 + rt + (rb ? 10 + rb : 0) + 28, ry = y + (H - rh) / 2;
  L.forEach(function(l, i){
    var cy = y + i * (LH + G) + LH / 2;
    d.line(slide, 84 + 375, cy, lx, cy, { color: T.red, w: 1.5, alpha: 35 });
  });
  d.line(slide, 84 + rw, y + H / 2, 84 + 375, y + H / 2, { color: T.red, w: 1.5, alpha: 35 });
  d.line(slide, 84 + 375, y + LH / 2, 84 + 375, y + H - LH / 2, { color: T.red, w: 1.5, alpha: 35 });
  d.card(slide, { x: 84, y: ry, w: rw, h: rh, fill: T.red, line: T.red });
  d.text(slide, r.title, { x: 110, y: ry + 28, w: rw - 52, h: rt, size: 27, bold: true, color: 'FFFFFF', lh: 1.1 });
  if (r.body) d.text(slide, r.body, { x: 110, y: ry + 38 + rt, w: rw - 52, h: rb, size: 17, color: 'FFE3E5', lh: 1.2 });
  L.forEach(function(l, i){
    var ly = y + i * (LH + G);
    d.card(slide, { x: lx, y: ly, w: lw, h: LH });
    d.icon(slide, d.iconName(ctx, ['leaves', i], i, l.icon), lx + 20, ly + LH / 2 - 15, 30, null);
    d.text(slide, l.title, { x: lx + 60, y: ly, w: 210, h: LH, size: 19, bold: true, valign: 'middle', lh: 1.05 });
    d.text(slide, l.body, { x: lx + 20 + 256, y: ly, w: lw - 40 - 256, h: LH, size: 15.5, color: T.ink2, valign: 'middle', lh: 1.15 });
  });
  d.band(slide, s.band, y + H + 22);
};
