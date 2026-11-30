/* cards-6 (PPTX) — 3 × 2 cards with icon panels; optional band */
YW.P['cards-6'] = function(slide, s, ctx){
  var y = ctx.d.header(slide, s) + 4;
  y = YW.cardGrid(slide, s.cards || [], ctx, y, { cols: 3, gap: 16, ts: 22, bs: 18, pad: 22, band: !!s.band, minPanel: 56, panelMax: 100 });
  ctx.d.band(slide, s.band, y + 20);
};
