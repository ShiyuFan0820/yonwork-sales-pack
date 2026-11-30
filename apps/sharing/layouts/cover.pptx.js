/* cover (PPTX) — same composition as the HTML cover, static: logo, byline, title, lede, red rule, date, line art */
YW.P.cover = function(slide, s, ctx){
  var d = ctx.d, T = ctx.T;
  var CX = 1060, CY = 400;
  [[210, T.line, 'solid'], [160, T.line, 'dash'], [105, T.node, 'solid'], [48, T.muted, 'solid']].forEach(function(r){
    d.ellipse(slide, { x: CX - r[0], y: CY - r[0], w: r[0] * 2, h: r[0] * 2, line: r[1], dash: r[2], lineW: 1.1 });
  });
  d.ellipse(slide, { x: CX + 148 - 12, y: CY - 148 - 12, w: 24, h: 24, fill: T.red });
  d.image(slide, ctx.logo, { x: 84, y: 64, w: 187, h: 38 });
  var parts = String(s.eyebrow || '').split(' × ');
  var client = parts.length > 1 ? parts[0] : '', org = parts.length > 1 ? parts.slice(1).join(' × ') : parts[0];
  var w = YW.vlen(client || org), cs = w <= 24 ? 30 : w <= 40 ? 25 : w <= 60 ? 21 : 18;
  var y = 236, cw = 820;
  var runs = client ? [{ text: client, color: T.ink, bold: true }, { text: '  ×  ', color: T.red, bold: true }, { text: org, color: T.muted, bold: true }]
                    : [{ text: org, color: T.muted, bold: true }];
  var ch = d.height(client ? client + ' × ' + org : org, cs, cw, true, 1.1);
  d.text(slide, runs, { x: 84, y: y, w: cw, h: ch, size: cs, lh: 1.1 });
  if (client) d.rect(slide, { x: 84, y: y + ch + 4, w: Math.min(cw, d.width(client + '  ×  ' + org, cs, true)), h: 3, fill: T.red });
  y += ch + 22;
  var tl = ctx.lang === 'zh' ? 1.05 : 0.92, th = d.height(s.heading, 66, 900, true, tl);
  d.text(slide, s.heading, { x: 84, y: y, w: 900, h: th, size: 66, bold: true, lh: tl });
  y += th + 14;
  var lh = d.height(s.lede, 22, 860, false, 1.2);
  d.text(slide, s.lede, { x: 84, y: y, w: 860, h: lh, size: 22, color: T.ink2, lh: 1.2 });
  y += lh + 26;
  d.rect(slide, { x: 84, y: y, w: 88, h: 4, fill: T.red });
  d.text(slide, ctx.date, { x: 84, y: y + 26, w: 600, h: 26, size: 16, color: T.muted, charSpacing: 0.5, lh: 1 });
};
