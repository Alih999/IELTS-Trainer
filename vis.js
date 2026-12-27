// Draws the Task 1 pictures: bar, line, pie, table, process and map. VIS(task) returns HTML.
{
const E = x => String(x ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const col = i => `var(--c${i % 5 + 1})`, num = n => Number.isFinite(+n) ? +n : 0;
const table = (head, rows) => `<div class="scroll"><table><thead><tr>${head.map(h => `<th>${E(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td${i ? '' : ' class="name"'}>${E(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const exact = (head, rows) => `<details><summary>Exact numbers</summary>${table(head, rows)}</details>`;
const legend = names => names.length < 2 ? '' : `<p class="legend">${names.map((n, i) => `<span><i style="background:${col(i)}"></i>${E(n)}</span>`).join('')}</p>`;
const nice = m => { const p = 10 ** Math.floor(Math.log10(m || 1)); return [1, 2, 2.5, 5, 10].map(k => k * p).find(k => k * 4 >= m) || p * 10; };

const bar = c => { const mx = Math.max(1, ...c.rows.flatMap(r => (r[1] || []).map(num))); return `<div class="bars">${c.rows.map(r => `<div><b>${E(r[0])}</b>${(r[1] || []).map((n, i) => `<u><i style="width:${Math.max(0, num(n) / mx * 58)}%;background:${col(i)}"></i>${E(c.series[i])} ${E(n)}${E(c.unit)}</u>`).join('')}</div>`).join('')}</div>`; };
const line = v => {
  const W = 360, H = 230, L = 34, R = 12, T = 12, B = 26, mx = Math.max(1, ...v.series.flatMap(s => s.v.map(num))), st = nice(mx), top = Math.ceil(mx / st) * st;
  const X = i => L + i * (W - L - R) / Math.max(1, v.x.length - 1), Y = n => T + (1 - num(n) / top) * (H - T - B), ticks = []; for (let t = 0; t <= top + 1e-9; t += st) ticks.push(+t.toFixed(2));
  return `${legend(v.series.map(s => s.n))}<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Line graph. The exact numbers are in the table below.">${ticks.map(t => `<path d="M${L} ${Y(t)}H${W - R}" class="grid"/><text x="${L - 6}" y="${Y(t) + 4}" text-anchor="end">${t}</text>`).join('')}${v.x.map((x, i) => `<text x="${X(i)}" y="${H - 7}" text-anchor="${i === 0 ? 'start' : i === v.x.length - 1 ? 'end' : 'middle'}">${E(x)}</text>`).join('')}${v.series.map((s, k) => `<path d="M${s.v.map((n, i) => X(i) + ' ' + Y(n)).join('L')}" fill="none" style="stroke:${col(k)}" stroke-width="2.5" stroke-linejoin="round"/>${s.v.map((n, i) => `<circle cx="${X(i)}" cy="${Y(n)}" r="4" class="dot" style="fill:${col(k)}"><title>${E(s.n)}, ${E(v.x[i])}: ${E(n)}${E(v.unit)}</title></circle>`).join('')}`).join('')}</svg>${exact(['', ...v.x], v.series.map(s => [s.n, ...s.v.map(n => n + (v.unit || ''))]))}`;
};
const pie = v => `<div class="pies">${v.pies.map(p => {
  const sum = p.parts.reduce((a, x) => a + num(x[1]), 0) || 1; let a = -Math.PI / 2;
  return `<figure><figcaption>${E(p.t)}</figcaption><svg viewBox="-70 -70 140 140" role="img" aria-label="Pie chart, ${E(p.t)}">${p.parts.map(([n, x], i) => { const d = Math.min(.9999, num(x) / sum) * 2 * Math.PI, m = a + d / 2, P = t => (64 * Math.cos(t)).toFixed(2) + ' ' + (64 * Math.sin(t)).toFixed(2), s = `<path d="M0 0L${P(a)}A64 64 0 ${d > Math.PI ? 1 : 0} 1 ${P(a + d)}Z" class="dot" style="fill:${col(i)}"><title>${E(n)}: ${E(x)}${E(v.unit)}</title></path>`; a += d; return s; }).join('')}</svg><ul class="plain">${p.parts.map(([n, x], i) => `<li><i style="background:${col(i)}"></i>${E(n)} <b>${E(x)}${E(v.unit)}</b></li>`).join('')}</ul></figure>`; }).join('')}</div>`;
const process = v => `<ol class="steps">${v.steps.map(([t, d]) => `<li><b>${E(t)}</b><span>${E(d)}</span></li>`).join('')}</ol>`;
const map = v => `<div class="pies">${v.maps.map(m => `<figure><figcaption>${E(m.t)}</figcaption><svg viewBox="0 0 200 144" role="img" aria-label="Map, ${E(m.t)}"><rect width="200" height="144" class="land"/>${[...m.items].sort((a, b) => (a[5] === 'road') - (b[5] === 'road')).map(([n, x, y, w, h, k]) => {
  [x, y, w, h] = [x, y, w, h].map(z => Math.max(0, Math.min(100, num(z))) * 2);
  const tall = h > w * 1.6, cx = x + w / 2, cy = Math.min(y + h / 2, 138), ws = (n = String(n)).split(' '), two = !tall && ws.length > 1 && n.length * 5 > w;
  const wide = two ? Math.max(...ws.map(q => q.length)) : n.length, room = tall ? h : w, fs = Math.max(6.5, Math.min(9.5, room / (wide * .58))), lx = k === 'water' && !tall ? x + w * .12 : cx;
  return [`<rect x="${x}" y="${y}" width="${w}" height="${h}" class="m-${/^(water|road|green|building)$/.test(k) ? k : 'building'}"/>`, `<text x="${lx}" y="${cy + (two ? -2 : 3)}" style="font-size:${fs.toFixed(1)}px" text-anchor="middle" ${tall ? `transform="rotate(-90 ${cx} ${cy})"` : ''}>${two ? `<tspan x="${cx}">${E(ws[0])}</tspan><tspan x="${cx}" dy="10">${E(ws.slice(1).join(' '))}</tspan>` : E(n)}</text>`]; }).reduce((o, [r, t]) => [o[0] + r, o[1] + t], ['', '']).join('')}</svg></figure>`).join('')}</div><p class="sub">North is at the top.</p>`;
const one = v => { try { return ({ line, pie, process, map, bar, table: x => table(x.head, x.rows) })[v.kind](v); } catch { return '<p class="bad">This picture could not be drawn.</p>'; } };
self.VIS = t => (t.chart ? bar(t.chart) : '') + (t.vis ? one(t.vis) : '') + (t.vis2 ? one(t.vis2) : '');
// Checks a picture that Claude wrote, before it is shown.
const A = Array.isArray, OK = {
  bar: v => A(v.series) && A(v.rows) && v.rows.length > 1 && v.rows.every(r => A(r) && A(r[1]) && r[1].length === v.series.length),
  line: v => A(v.x) && v.x.length > 2 && A(v.series) && v.series.length && v.series.every(s => A(s?.v) && s.v.length === v.x.length),
  pie: v => A(v.pies) && v.pies.length && v.pies.every(p => A(p?.parts) && p.parts.length > 1 && p.parts.length < 6 && p.parts.every(A)),
  table: v => A(v.head) && A(v.rows) && v.rows.length > 1 && v.rows.every(r => A(r) && r.length === v.head.length),
  process: v => A(v.steps) && v.steps.length > 3 && v.steps.every(A),
  map: v => A(v.maps) && v.maps.length === 2 && v.maps.every(m => A(m?.items) && m.items.length > 2 && m.items.every(i => A(i) && i.length >= 5))
};
self.VISOK = v => !!OK[v?.kind]?.(v);
self.VISASK = {
  line: '"vis":{"kind":"line","unit":"","x":["5 or 6 years"],"series":[{"n":"name","v":[one number per year]}]} with 2 to 4 series whose lines cross or differ clearly',
  bar: '"vis":{"kind":"bar","unit":"%","series":["2 to 3 names"],"rows":[["category",[one number per series]]]} with 3 to 5 rows',
  pie: '"vis":{"kind":"pie","unit":"%","pies":[{"t":"year","parts":[["name",number]]}]} with 2 pies, the same 4 or 5 names in both, each adding up to 100',
  table: '"vis":{"kind":"table","head":["",""],"rows":[["",""]]} with 4 or 5 columns and 4 or 5 rows, all cells strings',
  process: '"vis":{"kind":"process","steps":[["stage","short detail"]]} with 6 to 9 stages of a man-made or natural process',
  map: '"vis":{"kind":"map","maps":[{"t":"year","items":[["name",x,y,width,height,"building|green|water|road"]]}]} with exactly 2 maps of the same place at two dates, 5 to 8 items each, no overlaps except where a road crosses water, on a grid 100 wide and 70 high with north at the top',
  mixed: '"vis":{"kind":"line","unit":"","x":["5 years"],"series":[{"n":"name","v":[numbers]}]},"vis2":{"kind":"table","head":["","",""],"rows":[["","",""]]} on two related things'
};
}
