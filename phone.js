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
  return { all: () => copy(d), merge(l) { for (const [p, x] of l) d[p] = copy(x); PACK.bury(d); fire(); }, changed: f => subs.push(f), doc: p => ({ async set(x) { d[p] = copy(x); fire(); }, async delete() { delete d[p]; if (!p.startsWith('gone/')) d['gone/' + p.replace('/', '-')] = { t: Date.now() }; fire(); }, onSnapshot(f) { watch(() => f(snap(p))); } }), collection: list };
})();

/* ---------- progress as a code ---------- */
const squeeze = async (bytes, S) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new S('deflate-raw'))).arrayBuffer());
const PACK = {
  async make(all) { const b = await squeeze(new TextEncoder().encode(JSON.stringify(all)), CompressionStream); let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return 'IELTS1.' + btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); },
  async open(code) {
    const m = /IELTS1\.([\w-]+)/.exec(code); if (!m) throw new Error('not a code');
    const b = Uint8Array.from(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)), all = JSON.parse(new TextDecoder().decode(await squeeze(b, DecompressionStream)));
    return PACK.clean(all);
  },
  clean: all => Object.fromEntries(Object.entries(all).filter(([p, x]) => /^(settings\/main|(log|errors|cards|mine|notes|gone)\/[\w-]{1,90})$/.test(p) && x && typeof x === 'object' && !Array.isArray(x))),
  age: x => +x.u || +x.t || 0,
  // gone/log-r1 marks that log/r1 was removed. Without it, the other version would bring the entry back.
  grave: p => p.slice(5).replace('-', '/'),
  bury: all => { for (const p of Object.keys(all)) if (p.startsWith('gone/')) { const q = PACK.grave(p); if (all[q] && PACK.age(all[q]) <= PACK.age(all[p])) delete all[q]; } return all; },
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

/* ---------- progress in a private GitHub repository ---------- */
// One file, progress.json, one entry a line. Both sides keep the newer state of each entry, so the app and Claude can both add to it.
const GIT = (() => {
  const KEY = 'ielts-git', API = 'https://api.github.com/repos/'; let c = null, note = '', bad = false, timer = 0, busy = null, told = () => {}, quiet = false;
  try { c = JSON.parse(localStorage.getItem(KEY)); } catch {}
  const call = async (path, o = {}) => {
    let r; try { r = await fetch(API + c.repo + path, { cache: 'no-store', ...o, headers: { Authorization: 'Bearer ' + c.key, Accept: 'application/vnd.github+json', ...(o.body ? { 'Content-Type': 'application/json' } : {}) } }); } catch { throw new Error('No connection. It will be saved later.'); }
    if (r.status === 401) throw new Error('GitHub does not accept the key. It may have expired: disconnect and make a new one.');
    return r;
  };
  const text = b => new TextDecoder().decode(Uint8Array.from(atob(b.replace(/\s/g, '')), x => x.charCodeAt(0)));
  const b64 = t => { const b = new TextEncoder().encode(t); let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(s); };
  const file = d => '{\n' + Object.keys(d).sort().map(k => JSON.stringify(k) + ': ' + JSON.stringify(d[k])).join(',\n') + '\n}\n';
  const read = async () => {
    const r = await call('/contents/progress.json'); if (r.status === 404) return { d: {} }; if (!r.ok) throw new Error('GitHub answered ' + r.status + '. Try again later.');
    const j = await r.json(); if (j.encoding !== 'base64') throw new Error('progress.json is too large to read.');
    try { return { sha: j.sha, d: PACK.clean(JSON.parse(text(j.content))) }; } catch { throw new Error('progress.json is damaged. Nothing was changed. Ask Claude in your project to repair it.'); }
  };
  const once = async () => {
    const { sha, d } = await read(), came = PACK.news(PACK.bury({ ...STORE.all() }), PACK.bury({ ...d }));
    quiet = true; try { if (came.length) STORE.merge(came); } finally { quiet = false; }
    const mine = STORE.all(), all = PACK.bury({ ...d, ...Object.fromEntries(PACK.news(d, mine)) }); if (sha && file(all) === file(d)) return true;
    const r = await call('/contents/progress.json', { method: 'PUT', body: JSON.stringify({ message: 'Progress from the phone app', content: b64(file(all)), ...(sha ? { sha } : {}) }) });
    if (r.status === 409 || r.status === 422) return false; if (!r.ok) throw new Error(r.status === 403 || r.status === 404 ? 'The key may not write to this repository. It needs Contents: Read and write.' : 'GitHub answered ' + r.status + '. Try again later.'); return true;
  };
  const sync = () => busy = busy || (async () => {
    if (!c) return; clearTimeout(timer);
    try { if (!await once() && !await once()) throw new Error('GitHub was busy. It will be saved later.'); bad = false; note = 'Saved at ' + new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) + '.'; } catch (e) { bad = true; note = e.message; }
  })().finally(() => { busy = null; told(); });
  return {
    state: () => ({ on: !!c, repo: c?.repo, note, bad }), sync,
    async connect(repo, key) {
      c = { repo, key }; note = ''; bad = false;
      try { const r = await call(''); if (!r.ok) throw new Error('This key cannot see ' + repo + '. Check the name, and that the key was made for this repository.'); if (!(await r.json()).private) throw new Error('This repository is public. Your notes are personal, so make it private first.'); } catch (e) { c = null; bad = true; note = e.message; return; }
      localStorage.setItem(KEY, JSON.stringify(c)); await sync();
    },
    off() { c = null; note = ''; localStorage.removeItem(KEY); clearTimeout(timer); },
    start(f) { told = f; STORE.changed(() => { if (!c || quiet) return; clearTimeout(timer); timer = setTimeout(sync, 15000); }); sync(); document.addEventListener('visibilitychange', () => { if (c) sync(); }); addEventListener('online', () => sync()); }
  };
})();
