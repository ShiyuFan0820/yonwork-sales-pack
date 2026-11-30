/* cover — logo, byline (client × Yonyou, or "Prepared by Yonyou Singapore"), title revealed word by word,
   a red underline sweeping under the client name, date. Line art: greyscale rings with one red point. */
YW.L.cover = function(s, ctx){
  var esc = YW.esc;
  var parts = String(s.eyebrow || '').split(' × ');
  var client = parts.length > 1 ? parts[0] : '', org = parts.length > 1 ? parts.slice(1).join(' × ') : parts[0];
  var w = YW.vlen(client || org);
  var size = w <= 24 ? 30 : w <= 40 ? 25 : w <= 60 ? 21 : 18;   // long names shrink, never overflow
  var words = String(s.heading || '').split(/(\s+)/), title = '', k = 0;
  words.forEach(function(t){ if (/^\s+$/.test(t)) title += t; else if (t) title += '<span class="w"' + YW.anim(2 + k++ * 0.6, 'up') + '>' + esc(t) + '</span>'; });
  if (ctx.lang === 'zh') title = '<span class="w"' + YW.anim(2, 'up') + '>' + esc(s.heading) + '</span>';
  return {
    html:
      '<svg class="art" viewBox="0 0 560 560" aria-hidden="true">' +
        '<circle cx="280" cy="280" r="270" stroke="#E5E5E5" stroke-width="1.5"/>' +
        '<circle cx="280" cy="280" r="200" stroke="#E5E5E5" stroke-width="1.5" stroke-dasharray="5 7"/>' +
        '<circle cx="280" cy="280" r="128" stroke="#CBD5E1" stroke-width="1.5"/>' +
        '<circle cx="280" cy="280" r="56" stroke="#9A9A9A" stroke-width="1.5"/>' +
        '<circle cx="421" cy="140" r="13" fill="#E60012" data-anim="pop" style="--d:.6s"/></svg>' +
      '<img class="logo" src="' + ctx.logo + '" alt="Yonyou Singapore"' + YW.anim(0, 'fade') + '>' +
      '<div class="mid">' +
        '<div class="client"' + YW.anim(1, 'fade', 'font-size:' + size + 'px') + '>' +
          (client ? esc(client) + '<span class="x">×</span><span class="org">' + esc(org) + '</span>' +
                    '<i class="sweep" data-anim="line" style="--d:.5s"></i>' : '<span class="org">' + esc(org) + '</span>') + '</div>' +
        '<h1 class="title">' + title + '</h1>' +
        '<p class="lede"' + YW.anim(6) + '>' + esc(s.lede) + '</p>' +
        '<div class="rule"' + YW.anim(7, 'line') + '></div>' +
        '<div class="date"' + YW.anim(8, 'fade') + '>' + esc(ctx.date) + '</div>' +
      '</div>'
  };
};
