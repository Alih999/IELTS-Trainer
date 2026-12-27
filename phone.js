// The installed phone app has no Claude inside. This file gives it what Claude gives online:
// a place to save (this browser), and a way to carry a request to a Claude chat and the answer back.
// It also moves progress between the online version and the phone app.
const PHONE = !!window.PWA;
const STORE = (() => {
  const KEY = 'ielts-db'; let d = {}; try { d = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
  const subs = [], fire = () => { localStorage.setItem(KEY, JSON.stringify(d)); subs.forEach(f => f()); }, copy = x => JSON.parse(JSON.stringify(x));
  const snap = p => ({ id: p.split('/')[1], exists: p in d, data: () => copy(d[p]), metadata: { fromCache: false } });
  const watch = f => { subs.push(f); f(); };
  const list = name => { let key = null, dir = 1, max = Infinity; const q = { orderBy(k, o) { key = k; dir = o === 'desc' ? -1 : 1; return q; }, limit(n) { max = n; return q; }, onSnapshot(f) { watch(() => { let l = Object.keys(d).filter(p => p.startsWith(name + '/')).map(snap); if (key) l.sort((a, b) => dir * ((a.data()[key] || 0) - (b.data()[key] || 0))); f({ docs: l.slice(0, max), metadata: { fromCache: false } }); }); } }; return q; };
  return { doc: p => ({ async set(x) { d[p] = copy(x); fire(); }, async delete() { delete d[p]; fire(); }, onSnapshot(f) { watch(() => f(snap(p))); } }), collection: list };
})();

/* ---------- progress as a code ---------- */
const squeeze = async (bytes, S) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new S('deflate-raw'))).arrayBuffer());
const PACK = {
  async make(all) { const b = await squeeze(new TextEncoder().encode(JSON.stringify(all)), CompressionStream); let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return 'IELTS1.' + btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); },
  async open(code) {
    const m = /IELTS1\.([\w-]+)/.exec(code); if (!m) throw new Error('not a code');
    const b = Uint8Array.from(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)), all = JSON.parse(new TextDecoder().decode(await squeeze(b, DecompressionStream)));
    return Object.fromEntries(Object.entries(all).filter(([p, x]) => /^(settings\/main|(log|errors|cards|mine)\/[\w-]{1,80})$/.test(p) && x && typeof x === 'object' && !Array.isArray(x)));
  },
  // What the other version has and this one lacks, or has in a newer state.
  news: (mine, other) => Object.entries(other).filter(([p, x]) => !mine[p] || (+x.u || +x.t || 0) > (+mine[p].u || +mine[p].t || 0))
};

/* ---------- a request goes to a Claude chat, the answer comes back ---------- */
const HAND = (() => {
  let box = null;
  const el = (t, x, c) => { const e = document.createElement(t); if (x) e.textContent = x; if (c) e.className = c; return e; };
  // o: {title, prompt, back: text of the last button, read: fn(text) that returns a value or throws}
  return o => new Promise(done => {
    box?.remove(); const d = box = el('dialog', '', 'hand'), note = el('p', '', 'bad'), out = el('textarea', '', 'small'), id = 'back';
    note.setAttribute('role', 'status'); out.id = id; d.setAttribute('aria-label', o.title);
    const end = v => { d.close(); d.remove(); box = null; done(v); };
    const copy = el('button', '1. Copy the request', 'btn main'), go = el('a', '2. Open Claude', 'btn'), paste = el('button', 'Paste', 'btn'), use = el('button', o.back, 'btn main'), no = el('button', 'Cancel', 'btn');
    go.href = 'https://claude.ai/new'; go.target = '_blank'; go.rel = 'noopener';
    const mark = (t, ok) => { note.textContent = t; note.className = ok ? 'good' : 'bad'; };
    copy.onclick = () => navigator.clipboard.writeText(o.prompt).then(() => mark('Copied. Now open Claude, paste it and send it.', 1), () => mark('Copying was refused by the browser.'));
    paste.onclick = () => navigator.clipboard.readText().then(t => { out.value = t; }, () => mark('Press and hold in the box, then choose Paste.'));
    use.onclick = () => { try { end(o.read(out.value)); } catch (e) { mark(e.message); } }; no.onclick = () => end(null); d.oncancel = e => { e.preventDefault(); end(null); };
    const r1 = el('div', '', 'row'), r2 = el('div', '', 'row'), lab = el('label', o.third || "3. Copy Claude's whole answer and put it here"); r1.append(copy, go); lab.append(out); r2.append(paste, use, no);
    d.append(el('h2', o.title), el('p', o.text || 'The phone app has no Claude inside, so your Claude app does this part.'), r1, lab, note, r2);
    document.body.append(d); d.showModal();
  });
})();
const readJson = t => { const a = t.indexOf('{'), z = t.lastIndexOf('}'); if (a < 0 || z < a) throw new Error('That is not the whole answer. Copy all of it, from { to }.'); try { return JSON.parse(t.slice(a, z + 1)); } catch { throw new Error('That answer is not complete. Use the copy button under it in Claude.'); } };
