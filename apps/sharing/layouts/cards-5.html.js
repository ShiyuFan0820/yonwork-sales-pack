/* cards-5 — five compact cards + optional band */
YW.L['cards-5'] = function(s, ctx){
  var h = YW.eyebrow(s.eyebrow, 0) + YW.head(s.heading, 1) + YW.lede(s.lede, 2) + '<div class="grid c' + Math.min(5, Math.max(3, (s.cards || []).length)) + '">';
  (s.cards || []).forEach(function(c, i){ h += YW.cardHtml(c, i, { cls: 'sm', ctx: ctx }); });
  return { html: h + '</div>' + YW.band(s.band, 8) };
};
