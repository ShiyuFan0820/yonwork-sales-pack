/* flow-checkpoints (PPTX) — boxes on one line with markers (circle, or diamond for checks), arrows, optional branch */
YW.P['flow-checkpoints'] = function(slide, s, ctx){
  var d = ctx.d, T = ctx.T, st = s.steps || [], n = st.length, gap = 22, w = (1112 - gap * (n - 1)) / n, iw = w - 24;
  var y = d.header(slide, s) + 30;
  var th = Math.max.apply(null, st.map(function(x){ return d.height(x.title, 19, iw, true, 1.05); }));
  var bh = Math.max.apply(null, st.map(function(x){ return x.body ? d.height(x.body, 15, iw, false, 1.15) : 0; }));
  var h = Math.max(150, 44 + th + 6 + bh + 18);
  var K = { step: ['FFFFFF', T.line, T.ink], ai: [T.lane_ai_bg, T.lane_ai_line, T.lane_ai], check: [T.amber_tint, T.amber, T.amber],
            person: ['FFFFFF', T.line, T.lane_people], end: [T.green_tint, T.green, T.green] };
  d.line(slide, 84 + w / 2, y, 84 + w / 2 + (n - 1) * (w + gap), y, { color: T.node, w: 1.5 });
  st.forEach(function(x, i){
    var bx = 84 + i * (w + gap), k = K[x.kind] || K.step, cx = bx + w / 2;
    d.card(slide, { x: bx, y: y, w: w, h: h, fill: k[0], line: k[1] });
    if (i < n - 1) d.text(slide, '›', { x: bx + w, y: y - 14, w: gap, h: 24, size: 22, bold: true, color: T.node, align: 'center', valign: 'middle', lh: 1 });
    if (x.kind === 'check') d.rect(slide, { x: cx - 18, y: y - 18, w: 36, h: 36, shape: 'diamond', fill: k[2] });
    else d.ellipse(slide, { x: cx - 18, y: y - 18, w: 36, h: 36, fill: k[2] });
    d.text(slide, x.kind === 'check' ? '?' : x.kind === 'end' ? '✓' : String(i + 1), { x: cx - 18, y: y - 18, w: 36, h: 36, size: 15, bold: true, color: 'FFFFFF', align: 'center', valign: 'middle', lh: 1 });
    d.text(slide, x.title, { x: bx + 12, y: y + 40, w: iw, h: th, size: 19, bold: true, align: 'center', lh: 1.05 });
    if (x.body) d.text(slide, x.body, { x: bx + 12, y: y + 46 + th, w: iw, h: bh, size: 15, color: T.ink2, align: 'center', lh: 1.15 });
  });
  var end = y + h;
  if (s.branch) {
    var b = s.branch, cx = 84 + (b.from || 0) * (w + gap) + w / 2, bw = Math.min(420, Math.max(300, w * 1.6)), bx = Math.max(84, Math.min(84 + 1112 - bw, cx - bw / 2));
    var bt = d.height(b.title, 19, bw - 40, true, 1.05), bb = d.height(b.body, 15, bw - 40, false, 1.15), bH = 16 + 16 + 4 + bt + 4 + bb + 16, by = end + 46;
    d.line(slide, cx, end, cx, by, { color: T.red, w: 1.5, dash: 'dash', end: true });
    d.rect(slide, { x: bx, y: by, w: bw, h: bH, fill: T.red_tint, line: T.red, dash: 'dash', lineW: 1.25, radius: 8 });
    d.cap(slide, b.cap, bx + 20, by + 16, bw - 40);
    d.text(slide, b.title, { x: bx + 20, y: by + 36, w: bw - 40, h: bt, size: 19, bold: true, lh: 1.05 });
    d.text(slide, b.body, { x: bx + 20, y: by + 40 + bt, w: bw - 40, h: bb, size: 15, color: T.ink2, lh: 1.15 });
    end = by + bH;
  }
  d.band(slide, s.band, end + 22);
};
