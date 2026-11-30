/* roi-board — the ROI method as labelled blocks and operators, no numbers. Blocks drop in left to right. */
YW.ROI_ICON = ['clock', 'check', 'coin', 'calendar'];
YW.L['roi-board'] = function(s){
  var esc = YW.esc, h = YW.eyebrow(s.eyebrow, 0) + YW.head(s.heading, 1) + YW.lede(s.lede, 2) + '<div class="rb">';
  var blk = function(b, cls, d, ic){ return '<div class="blk' + (cls ? ' ' + cls : '') + '"' + YW.anim(d, 'drop') + '>' + (ic ? '<span class="icn ico">' + YW.iconSvg(ic) + '</span><span>' : '') + '<b>' + esc(b.label) + '</b><small>' + esc(b.unit) + '</small>' + (ic ? '</span>' : '') + '</div>'; };
  (s.rows || []).forEach(function(r, k){
    var d = 3 + k * 1.6;
    h += '<div class="row">' + blk(r.result, 'res', d, YW.ROI_ICON[k % 4]) + '<div class="op eq"' + YW.anim(d + 0.3, 'fade') + '>=</div>';
    (r.terms || []).forEach(function(t, i){
      if (i) h += '<div class="op"' + YW.anim(d + 0.4 + i * 0.4, 'fade') + '>' + esc((r.ops || [])[i - 1] || '×') + '</div>';
      h += blk(t, '', d + 0.4 + i * 0.4);
    });
    h += '</div>';
  });
  return { html: h + '</div>' + (s.note ? '<div class="fnote"' + YW.anim(10, 'fade') + '>' + esc(s.note) + '</div>' : '') };
};
