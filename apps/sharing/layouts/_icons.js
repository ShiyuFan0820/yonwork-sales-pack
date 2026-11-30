/* layouts/_icons.js — the deck's one icon set (round 2 §G.4): 24×24, stroke style, one red accent, no text.
   Each icon is [grey strokes, red accent strokes]. HTML draws inline SVG; the PPTX renderer uses PNGs rasterised
   from the same SVG in the browser (YW.iconPng, filled by kit.ts before an export).
   A card may name its icon (`icon: lock`); otherwise YW.iconFor picks one from the card's English title. */
YW.ICONS = {
  spark:    ['M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6', 'M12 9.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 0 0 0-5z'],
  chat:     ['M4 5h16v11H9l-5 4z', 'M8 10h8M8 13h5'],
  doc:      ['M6 3h9l4 4v14H6z M15 3v4h4', 'M9 12h7M9 16h5'],
  invoice:  ['M6 3h12v18l-3-2-3 2-3-2-3 2z', 'M9 8h6M9 12h6M9 16h3'],
  database: ['M5 6c0-1.7 3.1-3 7-3s7 1.3 7 3v12c0 1.7-3.1 3-7 3s-7-1.3-7-3z M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3', 'M5 6c0 1.7 3.1 3 7 3s7-1.3 7-3'],
  lock:     ['M6 11h12v10H6z M8.5 11V8a3.5 3.5 0 0 1 7 0v3', 'M12 15v2.5'],
  key:      ['M4 15a4 4 0 1 0 8 0a4 4 0 0 0-8 0z M11 12l9-9M17 6l2 2M15 8l2 2', 'M8 15h0.01'],
  shield:   ['M12 3l8 3v6c0 4.5-3.4 8-8 9c-4.6-1-8-4.5-8-9V6z', 'M8.5 12l2.5 2.5 4.5-5'],
  eye:      ['M2 12s3.6-7 10-7s10 7 10 7s-3.6 7-10 7S2 12 2 12z', 'M12 9a3 3 0 1 0 0 6a3 3 0 0 0 0-6z'],
  check:    ['M4 12a8 8 0 1 0 16 0a8 8 0 1 0-16 0z', 'M8.5 12.5l2.5 2.5 4.5-5'],
  approve:  ['M4 4h16v16H4z', 'M8 12.5l3 3 5-6'],
  alert:    ['M12 3l10 18H2z', 'M12 10v4M12 17.5v0.5'],
  flag:     ['M5 21V4M5 4h12l-2 4 2 4H5', 'M5 4h12l-2 4 2 4H5'],
  clock:    ['M4 12a8 8 0 1 0 16 0a8 8 0 1 0-16 0z', 'M12 7v5l3 2'],
  calendar: ['M4 6h16v15H4z M4 10h16M8 3v5M16 3v5', 'M8 14h3v3H8z'],
  user:     ['M12 4a4 4 0 1 0 0 8a4 4 0 0 0 0-8z M4 21c0-4 3.6-7 8-7s8 3 8 7', 'M12 4a4 4 0 1 0 0 8'],
  team:     ['M9 5a3 3 0 1 0 0 6a3 3 0 0 0 0-6z M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6 M16 5.5a3 3 0 0 1 0 5.5M21 20c0-2.8-1.8-5-4.5-5.7', 'M9 5a3 3 0 1 0 0 6'],
  calc:     ['M6 3h12v18H6z M9 11h0.01M12 11h0.01M15 11h0.01M9 14.5h0.01M12 14.5h0.01M9 18h0.01M12 18h0.01', 'M9 6h6M15 14.5v3.5'],
  rules:    ['M5 4h14v16H5z M8 8h8M8 12h8', 'M8 16h4'],
  flow:     ['M3 6h5v5H3z M16 13h5v5h-5z M8 8.5h3.5v7H16', 'M14 13.5l2 2-2 2'],
  layers:   ['M12 3l9 5-9 5-9-5z M3 13l9 5 9-5', 'M3 17.5l9 5 9-5'],
  server:   ['M4 4h16v7H4z M4 13h16v7H4z', 'M7.5 7.5h0.01M7.5 16.5h0.01'],
  cloud:    ['M7 18a4 4 0 0 1-.5-8A5.5 5.5 0 0 1 17 8.5a4.5 4.5 0 0 1 .5 9.5z', 'M12 12v5M10 15l2 2 2-2'],
  globe:    ['M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0z M3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9s1-6.5 3.5-9z', 'M12 3c2.5 2.5 3.5 5.5 3.5 9'],
  plug:     ['M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0z', 'M12 17v4'],
  mail:     ['M3 5h18v14H3z', 'M3 6l9 7 9-7'],
  question: ['M4 12a8 8 0 1 0 16 0a8 8 0 1 0-16 0z', 'M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.7M12 17h0.01'],
  chart:    ['M4 20h16M7 16v-4M12 16V8M17 16v-7', 'M17 16v-7'],
  trend:    ['M3 17l6-6 4 4 8-8', 'M15 7h6v6'],
  bolt:     ['M13 2L4 14h7l-1 8 9-12h-7z', 'M13 2l-1 8'],
  coin:     ['M4 12a8 8 0 1 0 16 0a8 8 0 1 0-16 0z', 'M9.5 9.5h4a1.5 1.5 0 0 1 0 3h-3a1.5 1.5 0 0 0 0 3h4M12 7.5v1.5M12 15.5V17'],
  target:   ['M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0z M7 12a5 5 0 1 0 10 0a5 5 0 1 0-10 0z', 'M11 12a1 1 0 1 0 2 0a1 1 0 0 0-2 0z'],
  activity: ['M3 12h4l3-7 4 14 3-7h4', 'M10 5l4 14'],
  history:  ['M4 12a8 8 0 1 0 2.3-5.7 M4 4v4h4', 'M12 8v4l3 2'],
  hand:     ['M8 12V5.5a1.5 1.5 0 0 1 3 0V11 M11 10V4.5a1.5 1.5 0 0 1 3 0V11 M14 10.5V6a1.5 1.5 0 0 1 3 0v8a7 7 0 0 1-7 7c-2.5 0-4-1.2-5.5-3.5L3 14.5a1.5 1.5 0 0 1 2.5-1.6L8 15', 'M14 10.5V6a1.5 1.5 0 0 1 3 0'],
  upgrade:  ['M4 20h16', 'M12 16V4M7 9l5-5 5 5'],
  search:   ['M4 11a7 7 0 1 0 14 0a7 7 0 1 0-14 0z M16 16l5 5', 'M8 11a3 3 0 0 1 3-3'],
  box:      ['M3 8l9-5 9 5v8l-9 5-9-5z M3 8l9 5 9-5M12 13v8', 'M7.5 5.5l9 5'],
  copy:     ['M8 8h12v12H8z', 'M4 16V4h12'],
  pause:    ['M4 12a8 8 0 1 0 16 0a8 8 0 1 0-16 0z', 'M10 9v6M14 9v6'],
  grow:     ['M5 19h14M8 19v-5M12 19V9M16 19V5', 'M16 19V5'],
  link:     ['M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1 M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1', 'M10 14l4-4']
};
/* first match wins; tested against the card's English title (and body) */
YW.ICON_RULES = [
  [/pause|stop/i, 'pause'], [/approv|sign.?off|\byes\b|maker|checker|decide/i, 'approve'], [/audit|trail|receipt|record|log(ged|ging)?\b|evidence|history/i, 'history'],
  [/off-limits|deny|privilege|lock|secur|boundar/i, 'lock'], [/key|secret|token/i, 'key'], [/port|network|tunnel|internet|web/i, 'globe'],
  [/cloud/i, 'cloud'], [/box|local|server|on site|premises/i, 'server'], [/data layer|database|erp|source of truth|synced|master data/i, 'database'],
  [/duplicate|copy/i, 'copy'], [/tolerance|total|tax|calculat|rule|formula|price list|rate/i, 'calc'], [/error|mistake|wrong|red flag|forget|drift|half-listen|memory|story|explain|exception/i, 'alert'],
  [/test|check|accura|valid|verify|pass/i, 'check'], [/time|hour|day|faster|cycle|speed|quick/i, 'clock'], [/month|calendar|close/i, 'calendar'],
  [/growth|headcount|grow|scale|volume/i, 'grow'], [/cost|saving|payback|roi|licen|maint|usage|units/i, 'coin'], [/fresh|information|report|dashboard|insight/i, 'chart'],
  [/team|staff|people|owner|employee|role|person|human|customer/i, 'team'], [/avatar|you\b|user/i, 'user'], [/document|invoice|file|template/i, 'doc'],
  [/email|inbox|mail/i, 'mail'], [/chat|ask|question/i, 'chat'], [/connect|integrat|connector|plug/i, 'plug'], [/workflow|process|step|flow|pipeline/i, 'flow'],
  [/version|layer|stack|ontology|foundation/i, 'layers'], [/monitor|watch/i, 'activity'], [/upgrade|update|change/i, 'upgrade'], [/fallback|hand/i, 'hand'],
  [/model|agent|\bai\b|harness|engine/i, 'spark'], [/goal|target|first task|focus|listen/i, 'target'], [/read|see|visib|snoop|view/i, 'eye'], [/search|find/i, 'search']
];
YW.ICON_SEQ = ['spark', 'target', 'flow', 'check', 'layers', 'team', 'shield', 'chart'];
YW.iconFor = function(text, i, explicit){
  if (explicit && YW.ICONS[explicit]) return explicit;
  var t = String(text || '');
  for (var k = 0; k < YW.ICON_RULES.length; k++) if (YW.ICON_RULES[k][0].test(t)) return YW.ICON_RULES[k][1];
  return YW.ICON_SEQ[(i || 0) % YW.ICON_SEQ.length];
};
YW.iconSvg = function(name, opt){
  opt = opt || {}; var ic = YW.ICONS[name] || YW.ICONS.spark;
  var grey = opt.grey || '#555555', red = opt.red || '#E60012', sw = opt.sw || 1.75;
  return '<svg viewBox="0 0 24 24" fill="none" stroke-width="' + sw + '" stroke-linecap="round" stroke-linejoin="round"' + (opt.cls ? ' class="' + opt.cls + '"' : '') +
    (opt.size ? ' width="' + opt.size + '" height="' + opt.size + '"' : '') + ' aria-hidden="true" xmlns="http://www.w3.org/2000/svg">' +
    '<path d="' + ic[0] + '" stroke="' + grey + '"/><path d="' + ic[1] + '" stroke="' + red + '"/></svg>';
};
/* the English text for picking icons: layouts get the slide in its own language, so they look up the EN twin */
YW.enText = function(ctx, path){
  var s = ctx && ctx.en; if (!s) return '';
  for (var i = 0; i < path.length; i++) { if (s == null) return ''; s = s[path[i]]; }
  return typeof s === 'string' ? s : (s && (s.title || s.cap || s.label || '')) || '';
};
YW.ico = function(ctx, path, i, explicit, cls){
  var name = YW.iconFor(YW.enText(ctx, path) + ' ' + YW.enText(ctx, path.concat(['body'])), i, explicit);
  return '<span class="icn' + (cls ? ' ' + cls : '') + '" data-icon="' + name + '">' + YW.iconSvg(name) + '</span>';
};
/* PPTX: a PNG data URL per icon (filled in the browser by kit.ts → YW.prepareIcons); returns the icon name used */
YW.iconPng = YW.iconPng || {};
YW.pIcon = function(slide, ctx, path, i, explicit, x, y, size){
  var name = YW.iconFor(YW.enText(ctx, path) + ' ' + YW.enText(ctx, path.concat(['body'])), i, explicit);
  var png = YW.iconPng[name];
  if (png) ctx.d.image(slide, png, { x: x, y: y, w: size, h: size });
  return name;
};
