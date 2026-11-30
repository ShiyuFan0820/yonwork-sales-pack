/* equation (PPTX) — rounded boxes with operators between them */
YW.P.equation = function(slide, s, ctx){
  var d = ctx.d, T = ctx.T, parts = s.parts || [], ops = s.ops || [], n = parts.length, ow = 70;
  var y = d.header(slide, s) + 18, w = (1112 - ow * (n - 1)) / n, iw = w - 52;
  var TONE = { ai: [T.lane_ai_bg, T.lane_ai_line, T.lane_ai, T.ink, T.ink2], rules: [T.lane_erp_bg, T.lane_erp_line, T.lane_erp, T.ink, T.ink2],
    people: ['FFFFFF', T.line, T.lane_people, T.ink, T.ink2], hot: [T.red_tint, T.red, T.red, T.ink, T.ink2], muted: [T.soft, T.line, T.muted, T.ink, T.ink2],
    dark: [T.ink, T.ink, 'FF8A90', 'FFFFFF', 'D4D4D4'] };
  var th = Math.max.apply(null, parts.map(function(p){ return d.height(p.title, 34, iw, true, 1); }));
  var bh = Math.max.apply(null, parts.map(function(p){ return d.height(p.body, 18, iw, false, 1.2); }));
  var h = Math.max(28 + 58 + 14 + 20 + 12 + th + 10 + bh + 30, d.floor(!!s.band) - y);
  parts.forEach(function(p, i){
    var x = 84 + i * (w + ow), t = TONE[p.tone] || TONE.muted;
    if (i) d.text(slide, ops[i - 1] || '+', { x: x - ow, y: y, w: ow, h: h, size: 46, bold: true, color: T.red, align: 'center', valign: 'middle', lh: 1 });
    d.card(slide, { x: x, y: y, w: w, h: h, fill: t[0], line: t[1] });
    var top = y + (h - (58 + 14 + 20 + 12 + th + 10 + bh)) / 2;
    d.icon(slide, d.iconName(ctx, ['parts', i], i, p.icon) + (p.tone === 'dark' ? '@w' : ''), x + 26 + 13, top + 13, 32, { x: x + 26, y: top, w: 58, h: 58, fill: p.tone === 'dark' ? '3A3A3A' : 'FFFFFF', line: p.tone === 'dark' ? '4A4A4A' : 'ECECEE' });
    top += 72;
    if (p.cap) d.cap(slide, p.cap, x + 26, top, iw, t[2]);
    d.text(slide, p.title, { x: x + 26, y: top + 32, w: iw, h: th, size: 34, bold: true, color: t[3], lh: 1 });
    d.text(slide, p.body, { x: x + 26, y: top + 42 + th, w: iw, h: bh, size: 18, color: t[4], lh: 1.2 });
  });
  d.band(slide, s.band, y + h + 22);
};
