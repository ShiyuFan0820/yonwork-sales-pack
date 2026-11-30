/* agenda (PPTX) — table-like rows: number, section + summary, minutes pill */
YW.P.agenda = function(slide, s, ctx){
  var d = ctx.d, T = ctx.T, rows = ctx.agenda || [];
  var y = d.header(slide, s) + 4;
  var dense = rows.length > 4, denser = rows.length > 6, h = denser ? 54 : dense ? 66 : 76, gap = denser ? 6 : dense ? 10 : 12;
  rows.forEach(function(r, i){
    d.card(slide, { x: 84, y: y, w: 1112, h: h, radius: 8 });
    d.text(slide, (i + 1 < 10 ? '0' : '') + (i + 1), { x: 110, y: y, w: 80, h: h, size: denser ? 22 : 30, bold: true, color: T.red, valign: 'middle', lh: 1 });
    d.icon(slide, YW.SEC_ICON[r.id] || 'spark', 196, y + h / 2 - 13, 26, { x: 188, y: y + h / 2 - 21, w: 42, h: 42, r: 10 });
    d.text(slide, [{ text: r.name, bold: true, size: denser ? 19 : dense ? 22 : 24, color: T.ink, breakLine: true }, { text: r.summary, size: denser ? 13.5 : 16, color: T.muted, bold: false }],
      { x: 248, y: y + 6, w: 780, h: h - 12, size: 16, valign: 'middle', lh: 1.0 });
    var pw = d.width(r.minLabel, 15, true) + 30;
    d.rect(slide, { x: 1170 - pw, y: y + h / 2 - 17, w: pw, h: 34, fill: T.soft, line: T.line, radius: 17 });
    d.text(slide, r.minLabel, { x: 1170 - pw, y: y + h / 2 - 17, w: pw, h: 34, size: 15, bold: true, color: T.ink2, align: 'center', valign: 'middle', lh: 1 });
    y += h + gap;
  });
};
