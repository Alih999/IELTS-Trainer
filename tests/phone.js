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
  assert.deepEqual(errs, []); console.log('Phone app: installs, works offline, marks through Claude, moves progress. Code length', code.length); await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
