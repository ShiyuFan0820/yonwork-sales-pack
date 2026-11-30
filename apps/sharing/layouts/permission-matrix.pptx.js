/* permission-matrix (PPTX) — native table; marks as coloured text (Read / Draft / Approve / Yes / –) */
YW.P['permission-matrix'] = function(slide, s, ctx){
  var d = ctx.d, T = ctx.T, cols = s.columns || [], rows = s.rows || [], y = d.header(slide, s) + 6;
  var first = 290, rest = (1112 - first) / Math.max(1, cols.length - 1), colW = cols.map(function(_, i){ return i ? rest : first; });
  var line = { type: 'solid', pt: 0.75, color: T.line }, none = { type: 'none' };
  var COL = { read: T.blue, draft: T.amber, approve: T.green, yes: T.green, none: T.muted, no: T.muted };
  var body = [cols.map(function(c, i){ return { text: String(c).toUpperCase(), options: { bold: true, color: T.muted, fontSize: YW.pt(12.5), charSpacing: 0.8, align: i ? 'center' : 'left', fill: { color: T.soft }, border: [none, none, line, none] } }; })];
  var heights = [44];
  rows.forEach(function(r){
    var agent = /\bAI\b|智能体/.test(r.label), fill = { color: agent ? T.lane_ai_bg : 'FFFFFF' };
    heights.push(Math.max(46, d.height(r.label, 16, first - 30, true, 1.1) + 22));
    body.push([{ text: r.label, options: { bold: true, color: agent ? T.red_deep : T.ink, fill: fill, border: [none, none, line, none] } }].concat((r.cells || []).map(function(c){
      var ms = String(c || 'none').split('+'), runs = ms.map(function(m, k){ m = m.trim(); return { text: (ctx.labels['mark_' + m] || m) + (k < ms.length - 1 ? ' · ' : ''), options: { color: COL[m] || T.ink2, bold: m !== 'none' && m !== 'no' } }; });
      return { text: runs, options: { align: 'center', fill: fill, border: [none, none, line, none] } };
    })));
  });
  var H = heights.reduce(function(a, b){ return a + b; }, 0);
  d.rect(slide, { x: 84, y: y, w: 1112, h: H, fill: 'FFFFFF', line: T.line, radius: 8 });
  slide.addTable(body, { x: YW.in(84), y: YW.in(y), w: YW.in(1112), colW: colW.map(YW.in), rowH: heights.map(YW.in), fontFace: d.font, fontSize: YW.pt(16),
    valign: 'middle', margin: [YW.pt(8), YW.pt(16), YW.pt(8), YW.pt(16)], autoPage: false, lang: ctx.lang === 'zh' ? 'zh-CN' : 'en-US' });
  var end = y + H + 22;
  if (s.band) d.band(slide, s.band, end);
  if (s.note) d.note(slide, s.note, end - 8);
};
