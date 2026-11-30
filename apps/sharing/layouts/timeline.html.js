/* timeline — milestones on a line (Prompt → Context → Harness engineering). The line draws, milestones pop. */
YW.L.timeline = function(s, ctx){
  var esc = YW.esc, P = s.points || [];
  var h = YW.eyebrow(s.eyebrow, 0) + YW.head(s.heading, 1) + YW.lede(s.lede, 2) + '<div class="tm" style="--n:' + P.length + '"><div class="line"' + YW.anim(3, 'line') + '></div>';
  P.forEach(function(p, i){
    h += '<div class="pt glass' + (p.now ? ' now' : '') + '"' + YW.anim(4 + i * 1.2, 'pop') + '><span class="dot"></span>' + YW.ico(ctx, ['points', i], i, p.icon, 'ico') + '<div class="cap">' + esc(p.cap) + '</div><h4>' + esc(p.title) + '</h4><p>' + esc(p.body) + '</p></div>';
  });
  return { html: h + '</div>' + YW.band(s.band, 9) };
};
