/* before-after (PPTX) — native table: label · before · after */
YW.P['before-after'] = function(slide, s, ctx){
  var d = ctx.d, T = ctx.T, c = s.caps || {}, rows = s.rows || [], y = d.header(slide, s) + 6;
  var colW = [200, 456, 456], line = { type: 'solid', pt: 0.75, color: T.line }, none = { type: 'none' }, red = { type: 'solid', pt: 2.25, color: T.red };
  var body = [[
    { text: '', options: { fill: { color: T.soft }, border: [none, none, line, none] } },
    { text: String(c.before || '').toUpperCase(), options: { bold: true, color: T.muted, fontSize: YW.pt(12.5), charSpacing: 1, fill: { color: T.soft }, border: [none, none, line, none] } },
    { text: String(c.after || '').toUpperCase(), options: { bold: true, color: T.red, fontSize: YW.pt(12.5), charSpacing: 1, fill: { color: T.red_tint }, border: [none, none, line, red] } }
  ]], heights = [40];
  rows.forEach(function(r){
    heights.push(Math.max(d.height(r.label, 17, colW[0] - 40, true, 1.15), d.height(r.before, 17, colW[1] - 40, false, 1.15), d.height(r.after, 17, colW[2] - 40, true, 1.15)) + 22);
    body.push([
      { text: r.label, options: { bold: true, color: T.ink, fill: { color: T.soft }, border: [none, none, line, none], margin: [YW.pt(10), YW.pt(20), YW.pt(10), YW.pt(58)] } },
      { text: r.before, options: { color: T.muted, fill: { color: 'FFFFFF' }, border: [none, none, line, none] } },
      { text: r.after, options: { bold: true, color: T.ink, fill: { color: 'FFFFFF' }, border: [none, none, line, red] } }
    ]);
  });
  var H = heights.reduce(function(a, b){ return a + b; }, 0);
  d.rect(slide, { x: 84, y: y, w: 1112, h: H, fill: 'FFFFFF', line: T.line, radius: 8 });
  slide.addTable(body, { x: YW.in(84), y: YW.in(y), w: YW.in(1112), colW: colW.map(YW.in), rowH: heights.map(YW.in), fontFace: d.font, fontSize: YW.pt(17),
    valign: 'middle', margin: [YW.pt(10), YW.pt(20), YW.pt(10), YW.pt(20)], autoPage: false, lang: ctx.lang === 'zh' ? 'zh-CN' : 'en-US' });
  var yy = y + heights[0];
  rows.forEach(function(r, k){ d.icon(slide, d.iconName(ctx, ['rows', k, 'label'], k, r.icon), 84 + 18, yy + heights[k + 1] / 2 - 13, 26, null); yy += heights[k + 1]; });
  d.band(slide, s.band, y + H + 22);
};
