/* cards-3 (PPTX) — three cards with an icon panel, title and body; optional band */
YW.P['cards-3'] = function(slide, s, ctx){
  var y = ctx.d.header(slide, s) + 10;
  y = YW.cardGrid(slide, s.cards || [], ctx, y, { cols: 3, gap: 20, ts: 26, bs: 20, pad: 28, band: !!s.band, panelMax: 230 });
  ctx.d.band(slide, s.band, y + 22);
};
