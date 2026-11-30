/* roi-board (PPTX) — labelled blocks with = × + − ÷ between them, no numbers */
YW.P['roi-board'] = function(slide, s, ctx){
  var d = ctx.d, T = ctx.T, y = d.header(slide, s) + 6, ow = 46, rw = 230, RH = 64;
  (s.rows || []).forEach(function(r){
    var terms = r.terms || [], tw = (1112 - rw - ow - ow * (terms.length - 1)) / terms.length, x = 84;
    var blk = function(b, bx, bw, res){
      d.rect(slide, { x: bx, y: y, w: bw, h: RH, fill: res ? T.red_tint : 'FFFFFF', line: res ? T.red : T.node, dash: res ? 'solid' : 'dash', lineW: res ? 0.75 : 1.25, radius: 8 });
      d.text(slide, [{ text: b.label, bold: true, color: res ? T.red_deep : T.ink, size: 16.5, breakLine: true }, { text: b.unit, color: T.muted, size: 13 }],
        { x: bx + 14, y: y, w: bw - 28, h: RH, size: 16.5, valign: 'middle', lh: 1.05 });
    };
    blk(r.result, x, rw, true); x += rw;
    d.text(slide, '=', { x: x, y: y, w: ow, h: RH, size: 26, bold: true, color: T.red, align: 'center', valign: 'middle', lh: 1 }); x += ow;
    terms.forEach(function(t, i){
      if (i) { d.text(slide, (r.ops || [])[i - 1] || '×', { x: x, y: y, w: ow, h: RH, size: 26, bold: true, color: T.muted, align: 'center', valign: 'middle', lh: 1 }); x += ow; }
      blk(t, x, tw, false); x += tw;
    });
    y += RH + 12;
  });
  if (s.note) { var nh = d.height(s.note, 15, 1112, false, 1.15); d.text(slide, s.note, { x: 84, y: y + 6, w: 1112, h: nh, size: 15, color: T.ink2, lh: 1.15 }); }
};
