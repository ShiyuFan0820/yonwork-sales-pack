/* cards-5 (PPTX) — one row of up to five cards with icon panels; optional band */
YW.P['cards-5'] = function(slide, s, ctx){
  var y = ctx.d.header(slide, s) + 4;
  y = YW.cardGrid(slide, s.cards || [], ctx, y, { cols: Math.min(5, Math.max(3, (s.cards || []).length)), gap: 14, ts: 20, bs: 17, pad: 18, band: !!s.band, minPanel: 60, panelMax: 150 });
  ctx.d.band(slide, s.band, y + 20);
};
