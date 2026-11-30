/* matrix (PPTX) — 2×2 quadrants with axis lines and labels */
YW.P.matrix = function(slide, s, ctx){
  var d = ctx.d, T = ctx.T, A = s.axes || {}, Q = s.quads || [], L = ctx.labels, y = d.header(slide, s) + 4;
  var ax = 84 + 54, H = 440, qh = (H - 40 - 24) / 2, qw = (1112 - 54 - 12) / 2;
  d.line(slide, ax, y, ax, y + 2 * qh + 12, { color: T.ink, w: 1.5 });
  d.line(slide, ax, y + 2 * qh + 12, ax + 1112 - 54, y + 2 * qh + 12, { color: T.ink, w: 1.5 });
  d.text(slide, String(A.y).toUpperCase(), { x: 84 - 4, y: y, w: 46, h: 2 * qh + 12, size: 13, bold: true, color: T.ink, align: 'center', valign: 'middle', charSpacing: 1.5, lh: 1, vert: true });
  d.text(slide, L.high, { x: 84, y: y, w: 46, h: 18, size: 12, color: T.muted, align: 'right', lh: 1 });
  d.text(slide, L.low, { x: 84, y: y + 2 * qh - 8, w: 46, h: 18, size: 12, color: T.muted, align: 'right', lh: 1 });
  d.text(slide, String(A.x).toUpperCase(), { x: ax, y: y + 2 * qh + 22, w: 1112 - 54, h: 20, size: 13, bold: true, color: T.ink, align: 'center', charSpacing: 1.5, lh: 1 });
  d.text(slide, L.low, { x: ax + 6, y: y + 2 * qh + 22, w: 100, h: 18, size: 12, color: T.muted, lh: 1 });
  d.text(slide, L.high, { x: ax + 1112 - 54 - 106, y: y + 2 * qh + 22, w: 100, h: 18, size: 12, color: T.muted, align: 'right', lh: 1 });
  var pos = [[0, 0], [0, 1], [1, 0], [1, 1]];
  Q.forEach(function(q, i){
    var x = ax + 12 + pos[i][1] * (qw + 12) - 12 + 12, qy = y + pos[i][0] * (qh + 12), iw = qw - 52;
    var th = d.height(q.title, 24, iw, true, 1.05), bh = d.height(q.body, 17, iw, false, 1.2), top = qy + (qh - 56 - th - 8 - bh) / 2;
    d.icon(slide, d.iconName(ctx, ['quads', i], i, q.icon), x + 26 + 9, top + 9, 28, { x: x + 26, y: top, w: 46, h: 46, fill: 'FFFFFF' }); top += 56;
    d.rect(slide, { x: x, y: qy, w: qw, h: qh, fill: q.hot ? T.red_tint : T.soft, line: q.hot ? T.red : T.line, lineW: q.hot ? 1.75 : 0.75, radius: 8 });
    d.text(slide, q.title, { x: x + 26, y: top, w: iw, h: th, size: 24, bold: true, color: q.hot ? T.red : T.ink, lh: 1.05 });
    d.text(slide, q.body, { x: x + 26, y: top + th + 8, w: iw, h: bh, size: 17, color: T.ink2, lh: 1.2 });
  });
};
