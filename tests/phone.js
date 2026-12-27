// Installs the built phone app in Chrome, cuts the network and moves progress. Run: node tools/build-pwa.js && node tests/phone.js
// Needs Playwright. CHROME may name the browser to use.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '..', 'pwa'), TYPE = { js: 'text/javascript', html: 'text/html', png: 'image/png', woff2: 'font/woff2', webmanifest: 'application/manifest+json' };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]).replace('/IELTS-Trainer/', ''), f = path.join(root, u || 'index.html'); try { r.setHeader('content-type', TYPE[f.split('.').pop()] || 'text/plain'); r.end(fs.readFileSync(f)); } catch { r.statusCode = 404; r.end(); } }).listen(8124);
const HOME = 'http://localhost:8124/IELTS-Trainer/';
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME }), errs = [];
  const open = async () => { const c = await b.newContext({ viewport: { width: 390, height: 844 }, permissions: ['clipboard-read', 'clipboard-write'] }), p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); return [c, p]; };
  const [c, p] = await open(); await p.goto(HOME); await p.waitForFunction(() => navigator.serviceWorker.controller); 
  const A = async (a, v) => { await p.evaluate(([a, v]) => { const e = [...document.querySelectorAll('[data-a]')].find(x => x.dataset.a === a && (v === undefined || x.dataset.v === v)); if (!e) throw Error('no ' + a + ' ' + v); e.click(); }, [a, v]); await p.waitForTimeout(80); };
  const wide = async n => assert.ok(await p.evaluate(() => document.documentElement.scrollWidth) <= 390, n + ' is too wide');
  const cdp = await c.newCDPSession(p), { errors } = await cdp.send('Page.getAppManifest'); assert.deepEqual(errors, []);
  const inst = await cdp.send('Page.getInstallabilityErrors'); assert.deepEqual(inst.installabilityErrors.filter(e => e.errorId !== 'in-incognito'), []);
  await c.setOffline(true); await p.reload(); assert.ok(await p.$('.hero')); assert.ok(await p.evaluate(async () => (await document.fonts.load('600 16px Lexend')).length > 0));
  for (const h of ['learn', 'practise', 'tutor', 'progress', 'exam', 'mistakes']) { await p.goto(HOME + '#' + h); await p.waitForTimeout(80); await wide(h); }
  await p.goto(HOME + '#practise'); await p.waitForTimeout(80); await A('begin', 'listen0'); await p.fill('#g-0', 'Kessler'); await A('mark'); await A('quit');
  await p.goto(HOME + '#learn'); await p.waitForTimeout(80); await A('open', 'topic:work'); await A('begin', 'aloud:work'); for (let i = 0; i < 7; i++) await A('turn', '1'); await A('learned', 'work'); await A('quit');
  // The memory games
  const go = async h => { await p.goto(HOME + '#' + h); await p.waitForTimeout(80); await p.click(`nav a[href="#${h}"]`); await p.waitForTimeout(60); }, shot = n => process.env.SHOTS ? p.screenshot({ path: path.join(process.env.SHOTS, n + '.png') }) : 0;
  await go('learn'); await wide('learn with cards'); await shot('learn'); await A('open', 'topic:work'); await A('begin', 'build:work');
  const want = await p.evaluate(() => TOPICS[0].p.map(x => x[2].replace(/\*/g, '').split(' ')));
  for (let i = 0; i < 8; i++) { for (let j = 0; j < want[i].length; j++) { if (!i && j === 3) await shot('build'); await A('put', String(j)); } assert.ok(await p.$('.slots .y'), 'sentence ' + i); if (!i) await shot('built'); await wide('build'); await A('nextup', '1'); }
  assert.match(await p.textContent('h1'), /^8 of 8/); await A('quit');
  await go('learn'); await A('open', 'topic:work'); await A('begin', 'fast:work'); await A('pace', '3'); await A('run'); await shot('fast'); await p.waitForTimeout(3300); assert.ok(await p.$('[data-a=nextup]'), 'the time ran out'); await A('nextup', '0'); for (let i = 0; i < 7; i++) { await A('reveal'); await A('nextup', '1'); }
  assert.match(await p.textContent('h1'), /^7 of 8/); await A('begin', 'fast:slow'); await A('run'); await A('reveal'); await A('nextup', '1'); assert.match(await p.textContent('h1'), /^1 of 1/); await A('quit');
  await go('learn'); await A('open', 'topic:work'); await A('begin', 'own:work'); await p.fill('#own', 'I am in charge of a small team.'); await A('ownsave'); for (let i = 0; i < 7; i++) await A('nextup', '0'); await A('ownok'); await p.fill('#back', '{"fixes":[{"n":1,"right":"I am in charge of testing.","rule":"r"}]}'); await p.click('text=Use this answer'); await p.waitForTimeout(100); await A('quit');
  await go('learn'); await A('open', 'topic:work'); assert.match(await p.textContent('.phr'), /charge of testing/); await wide('topic'); await A('copypic', 'work'); assert.match(await p.evaluate(() => navigator.clipboard.readText()), /8 equal square panels[^]*orchestra/); await shot('topic'); await A('begin', 'aloud:work'); await A('cover'); assert.ok(await p.$('.gap')); await A('cover'); await shot('aloud'); await A('quit');
  // My stories, and one talk three times
  await go('learn'); await A('open', 'stories'); await wide('stories'); await shot('stories'); await A('open', 'story:film'); await p.fill('#n-0', 'A quiet science film'); await p.fill('#n-1', 'A lost pilot looks for home'); await A('helpme', 'film');
  assert.match(await p.evaluate(() => { const c = navigator.clipboard; return new Promise(ok => { document.querySelector('.hand button').click(); setTimeout(() => c.readText().then(ok), 60); }); }), /A quiet science film/);
  await p.fill('#back', JSON.stringify({ phrases: [{ p: 'a slow burner', m: 'a story that starts slowly', x: 'The film is *a slow burner* about a lost pilot.' }], ask: ['Who did you watch it with?'], write: 'Even a quiet film can raise serious questions.' })); await p.click('text=Use this answer'); await p.waitForTimeout(100); await A('keephelp', 'film'); await wide('story'); await shot('story');
  await A('begin', 'retell:my-film'); await A('talk'); await p.waitForTimeout(1200); await A('talk'); await p.fill('#ans', 'I see this film last year and '.repeat(6)); await A('checktalk'); await p.fill('#back', '{"errors":[{"wrong":"I see this film last year","right":"I saw this film last year","rule":"past"}],"phrases":[{"p":"a slow burner","m":"starts slowly"}]}'); await p.click('text=Use this answer'); await p.waitForTimeout(100); await wide('retell'); await shot('retell'); for (let i = 0; i < 3; i++) await A('round'); await A('quit');
  // Remove what this part saved, so the checks below count their own entries
  await p.evaluate(() => { const d = JSON.parse(localStorage['ielts-db']); for (const k of Object.keys(d)) if (/^(errors|mine|notes)|^cards\/m/.test(k)) delete d[k]; localStorage['ielts-db'] = JSON.stringify(d); }); await p.reload(); await p.waitForTimeout(100);
  // Marking through a Claude chat
  await p.goto(HOME + '#practise'); await p.waitForTimeout(80); await A('begin', 'T2'); await p.fill('#ans', 'word '.repeat(60)); await A('gradeW');
  await p.click('.hand >> text=1. Copy the request'); await p.waitForTimeout(80); assert.match(await p.evaluate(() => navigator.clipboard.readText()), /Return JSON only/);
  await wide('hand'); await p.screenshot({ path: path.join(__dirname, 'hand.png') });
  await p.fill('#back', 'half {'); await p.click('text=Use this answer'); assert.ok(await p.$('.hand .bad'));
  await p.fill('#back', 'Here it is: ' + JSON.stringify({ bands: { 'Task response': 6, 'Coherence and cohesion': 7, Vocabulary: 7, Grammar: 6 }, why: 'w', good: 'g', better: 'b', next: 'n', errors: [{ wrong: 'a informations', right: 'some information', rule: 'No plural.' }] })); await p.click('text=Use this answer'); await p.waitForTimeout(150);
  assert.equal(await p.textContent('.band'), '6.5'); await A('quit');
  // A role-play in Claude, with corrections brought back
  await p.goto(HOME + '#tutor'); await p.waitForTimeout(80); await A('chat', 'talk'); await p.fill('#back', 'FIX: I am agree -> I agree | Agree is a verb.'); await p.click('text=Save corrections'); await p.waitForTimeout(100);
  await p.goto(HOME + '#progress'); await p.waitForTimeout(80); await A('sendcode'); await p.waitForTimeout(150); const code = await p.evaluate(() => navigator.clipboard.readText()); assert.match(code, /^IELTS1\./);
  const saved = await p.evaluate(() => JSON.parse(localStorage['ielts-db'])); assert.equal(Object.keys(saved).filter(k => k.startsWith('errors/')).length, 2); assert.equal(Object.keys(saved).filter(k => k.startsWith('cards/')).length, 8);
  // Another phone takes it from a link, twice, without doubles
  const [, q] = await open(); await q.goto(HOME + '#sync=' + code); await q.waitForTimeout(700); assert.deepEqual(await q.evaluate(() => JSON.parse(localStorage['ielts-db'])), saved);
  await q.goto(HOME + '#sync=' + code); await q.waitForTimeout(700); assert.deepEqual(await q.evaluate(() => JSON.parse(localStorage['ielts-db'])), saved); assert.equal(await q.evaluate(() => location.hash), '');
  // A private GitHub repository, imitated here: it takes what the phone has, gives what Claude added, and keeps removed entries away
  const gh = { private: true, sha: 0, text: null, puts: 0, clash: 1 };
  const [g, w] = await open(); await g.route('https://api.github.com/**', async r => {
    const q = r.request(), cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'Authorization, Content-Type' }, send = (status, b) => r.fulfill({ status, headers: cors, contentType: 'application/json', body: JSON.stringify(b) });
    if (q.method() === 'OPTIONS') return send(204, {}); if (q.headers().authorization !== 'Bearer good') return send(401, {}); if (!q.url().endsWith('progress.json')) return send(200, { private: gh.private });
    if (q.method() === 'GET') return gh.text === null ? send(404, {}) : send(200, { sha: String(gh.sha), encoding: 'base64', content: Buffer.from(gh.text).toString('base64').replace(/(.{60})/g, '$1\n') });
    const b = q.postDataJSON(); if (gh.clash-- > 0 || (gh.text !== null && b.sha !== String(gh.sha))) return send(409, {}); gh.text = Buffer.from(b.content, 'base64').toString(); gh.sha++; gh.puts++; send(200, {});
  });
  await w.goto(HOME + '#sync=' + code); await w.waitForTimeout(700); await w.goto(HOME + '#progress'); await w.waitForTimeout(100);
  const link = async k => { await w.fill('#git-k', k); await w.click('[data-a=gitgo]'); await w.waitForTimeout(400); }, box = () => w.textContent('main');
  await link('wrong'); assert.match(await box(), /does not accept the key/); gh.private = false; await link('good'); assert.match(await box(), /is public/); assert.equal(gh.text, null); gh.private = true;
  await link('good'); assert.match(await box(), /Saved at/); assert.deepEqual(JSON.parse(gh.text), saved); if (process.env.SHOTS) await w.screenshot({ path: path.join(process.env.SHOTS, 'progress.png'), fullPage: true });
  const ed = JSON.parse(gh.text), log1 = Object.keys(ed).find(k => k.startsWith('log/')); ed['errors/claude1'] = { wrong: 'on the last year', right: 'last year — é', rule: 'No preposition.', box: 0, last: '', t: Date.now() }; gh.text = JSON.stringify(ed); gh.sha++;
  await w.evaluate(id => document.querySelector(`[data-a=del][data-v="${id}"]`).click(), log1); await w.click('[data-a=gitnow]'); await w.waitForTimeout(400);
  const here = await w.evaluate(() => JSON.parse(localStorage['ielts-db'])), there = JSON.parse(gh.text); assert.equal(here['errors/claude1'].right, 'last year — é'); assert.ok(!here[log1] && !there[log1]); assert.deepEqual(here, there);
  const n = gh.puts; await w.click('[data-a=gitnow]'); await w.waitForTimeout(300); assert.equal(gh.puts, n, 'nothing new, nothing written'); assert.ok(!gh.text.includes('good"')); assert.equal(await w.evaluate(() => document.documentElement.scrollWidth) <= 390, true);
  assert.deepEqual(errs, []); console.log('Phone app: installs, works offline, plays the games, marks through Claude, moves progress, saves to GitHub. Code length', code.length); await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
