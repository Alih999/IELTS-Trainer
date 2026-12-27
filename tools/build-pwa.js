// Builds the installable phone app into pwa/: the same files, plus a manifest and an offline worker. Run: node tools/build-pwa.js
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const root = path.join(__dirname, '..'), out = path.join(root, 'pwa');
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out);
const JS = ['data', 'topics', 'pictures', 'stories', 'icons', 'writing', 'skills', 'coach', 'vis', 'phone', 'app'].map(x => x + '.js');
const DIRS = ['fonts', 'icons', 'pictures'].filter(d => fs.existsSync(path.join(root, d)));
for (const f of [...JS, ...DIRS]) fs.cpSync(path.join(root, f), path.join(out, f), { recursive: true });
const face = (n, f, u) => `@font-face{font-family:${n};src:url(fonts/${f}-wght-normal.woff2) format("woff2");font-weight:100 900;font-display:swap;unicode-range:${u}}`;
const EXT = 'U+0100-02BA,U+1E00-1E9F,U+20A0-20C0', LAT = 'U+0000-00FF,U+2000-206F,U+20AC,U+2122,U+2190-2193';
const css = [['Lexend', 'lexend'], ['Figtree', 'figtree']].map(([n, f]) => face(n, f + '-latin-ext', EXT) + face(n, f + '-latin', LAT)).join('');
let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
html = html.replace(/<!--pwa--><link[^>]+>/, `<meta name="theme-color" content="#1b2559"><link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icons/icon-192.png"><link rel="apple-touch-icon" href="icons/icon-192.png">\n<script>window.PWA = 1;</script><style>${css}</style>`);
if (!html.includes('PWA = 1')) throw new Error('index.html lost its <!--pwa--> mark');
fs.writeFileSync(path.join(out, 'index.html'), html);
fs.writeFileSync(path.join(out, 'manifest.webmanifest'), JSON.stringify({ id: './', name: 'IELTS trainer', short_name: 'IELTS', description: 'Speaking, writing, reading and listening practice for IELTS', lang: 'en', start_url: './', scope: './', display: 'standalone', background_color: '#1b2559', theme_color: '#1b2559', icons: [192, 512].flatMap(n => ['any', 'maskable'].map(purpose => ({ src: `icons/icon-${n}.png`, sizes: `${n}x${n}`, type: 'image/png', purpose }))) }, null, 1));
const files = [...JS, ...DIRS.flatMap(d => fs.readdirSync(path.join(out, d)).filter(f => !/LICENSE|\.txt$/.test(f)).map(f => d + '/' + f))];
const h = crypto.createHash('sha1'); h.update(html); files.forEach(f => h.update(fs.readFileSync(path.join(out, f))));
const name = 'ielts-app-' + h.digest('hex').slice(0, 10);
fs.writeFileSync(path.join(out, 'sw.js'), `// Everything is saved on install, so the app opens with or without a signal. A new version is used at the next start.
const NAME = '${name}', FILES = ${JSON.stringify(['./', 'manifest.webmanifest', ...files])};
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('ielts-') && x !== NAME).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const q = e.request; if (q.method !== 'GET' || new URL(q.url).origin !== location.origin) return;
  e.respondWith(caches.open(NAME).then(c => c.match(q, { ignoreSearch: true }).then(r => r || (q.mode === 'navigate' ? c.match('./') : null) || fetch(q))));
});
`);
console.log(`pwa/ built: ${files.length + 2} files, ${name}`);
