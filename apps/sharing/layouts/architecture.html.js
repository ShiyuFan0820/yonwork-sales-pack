/* architecture — numbered components appear in order, connectors draw, channels A/B highlight in turn */
YW.L.architecture = function(s){
  var esc = YW.esc, comps = s.components || [], h = YW.eyebrow(s.eyebrow, 0) + YW.head(s.heading, 1) + YW.lede(s.lede, 2) + '<div class="arch"><div class="srv"' + YW.anim(3, 'fade') + '>';
  comps.forEach(function(c, i){ h += '<div class="comp glass"' + YW.anim(4 + i, 'pop') + '><div class="n">' + esc(c.n) + '</div><div><h4>' + esc(c.title) + '</h4><p>' + esc(c.body) + '</p></div></div>'; });
  h += '</div><div class="chans">';
  (s.channels || []).forEach(function(c, i){ h += '<div class="chan glass ' + (i ? 'b' : 'a') + '"' + YW.anim(9 + i, 'right', '--h:' + (1.05 + i * 0.5) + 's') + '><div class="n">' + esc(c.id) + '</div><div><h4>' + esc(c.title) + '</h4><p>' + esc(c.body) + '</p></div></div>'; });
  h += '</div><svg class="links" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' +
    '<path d="M65.4 50 C 68 50, 67.5 27, 70.2 27" vector-effect="non-scaling-stroke" pathLength="1" data-draw style="--d:.6s"/>' +
    '<path d="M65.4 50 C 68 50, 67.5 73, 70.2 73" vector-effect="non-scaling-stroke" pathLength="1" data-draw style="--d:.7s"/></svg></div>';
  return { html: h + (s.footnote ? '<div class="fnote"' + YW.anim(10, 'fade') + '>' + esc(s.footnote) + '</div>' : '') };
};
