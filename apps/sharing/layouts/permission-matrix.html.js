/* permission-matrix — roles × document types (or duties) with read / draft / approve / yes / no marks. Rows reveal top to bottom. */
YW.marks = function(v, labels){
  return String(v || 'none').split('+').map(function(m){ m = m.trim(); return '<span class="mk m-' + YW.esc(m) + '">' + YW.esc(labels['mark_' + m] || m) + '</span>'; }).join('');
};
YW.L['permission-matrix'] = function(s, ctx){
  var esc = YW.esc, h = YW.eyebrow(s.eyebrow, 0) + YW.head(s.heading, 1) + YW.lede(s.lede, 2) + '<table class="pm"' + YW.anim(3, 'fade') + '><thead><tr>';
  (s.columns || []).forEach(function(c){ h += '<th>' + esc(c) + '</th>'; });
  h += '</tr></thead><tbody>';
  (s.rows || []).forEach(function(r, k){
    var agent = /\bAI\b|智能体/.test(r.label);
    h += '<tr style="--k:' + k + '"' + (agent ? ' class="agent"' : '') + '><td>' + esc(r.label) + '</td>' + (r.cells || []).map(function(c){ return '<td>' + YW.marks(c, ctx.labels) + '</td>'; }).join('') + '</tr>';
  });
  return { html: h + '</tbody></table>' + YW.band(s.band, 9) + (s.note ? '<div class="fnote"' + YW.anim(9, 'fade') + '>' + esc(s.note) + '</div>' : '') };
};
