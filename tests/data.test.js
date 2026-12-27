// Checks the lesson content. Run: node --test tests/data.test.js
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const src = ['data', 'topics', 'writing', 'skills', 'coach'].map(f => fs.readFileSync(path.join(__dirname, '..', f + '.js'), 'utf8')).join('\n');
const X = new Function(src + ';return { TOPICS, T1, T2, LETTERS, START, SKILL, MODES, COACH, WHY, CURE }')();
const words = t => t.split(/\s+/).length;
test('topics have eight phrases, each marked in its example', () => { for (const t of X.TOPICS) { assert.equal(t.p.length, 8, t.id); for (const p of t.p) assert.match(p[2], /^[^*]*\*[^*]+\*[^*]*(\*[^*]+\*[^*]*)*$/, p[0]); assert.ok(t.cue || t.role, t.id); } });
test('ids are unique', () => { for (const l of [X.TOPICS, X.T1, X.T2, X.LETTERS]) assert.equal(new Set(l.map(x => x.id)).size, l.length); });
test('model answers reach the word limit', () => { for (const x of [...X.T1, ...X.LETTERS]) assert.ok(words(x.model) >= 150, x.id); for (const x of X.T2) assert.ok(words(x.model) >= 250, x.id); });
test('pie charts add up to 100', () => { for (const p of X.T1.find(x => x.id === 'pie').task.vis.pies) assert.equal(p.parts.reduce((a, x) => a + x[1], 0), 100); });
test('starter questions can be answered', () => { for (const s of Object.values(X.START)) for (const q of s.questions) assert.ok(q.answers?.length || q.options[q.a], q.q); });
test('every reason for lost marks has advice', () => assert.deepEqual(Object.keys(X.WHY), Object.keys(X.CURE)));
