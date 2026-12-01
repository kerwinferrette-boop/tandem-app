// pwa-install-smoke.mjs
// Guards the "installable web app" setup added 2026-11-30.
//
// WHY: Dani saves Tandem to her iPhone home screen. Without a manifest and the iOS web-app
// tags, that icon is a plain Safari bookmark: it shares Safari's storage, and Safari's
// 7-day cap on script-writable storage for sites not visited wipes the saved Supabase
// session. She came back after 11 days and was signed out. As a standalone web app the
// icon has its own storage, whose day counter only advances on days it is used.
//
// Every assertion here is a way the setup can silently stop working while the page still
// loads fine — a missing tag or a 404 icon makes iOS fall back to a bookmark without any
// error anyone would see:
//   [P1] tandem.html <head> links a manifest, and the file it points at exists
//   [P2] the iOS tags are present: apple-mobile-web-app-capable=yes, apple-touch-icon file exists
//   [P3] the manifest parses; display is standalone/fullscreen
//   [P4] scope and start_url, resolved against the manifest's OWN url (it lives in /public/),
//        put the app root inside scope — a defaulted scope would be /public/ and exclude the app
//   [P5] every manifest icon exists, is a PNG whose pixel size matches its `sizes`, and is
//        opaque (iOS renders transparent icon pixels black); a 512 "any" and a maskable exist
//   [P6] the Netlify build copies public/ into the publish dir, so /public/... is served
//   [P7] the status bar is not black-translucent while the page lacks viewport-fit=cover
//        (a translucent bar would draw over the top of every view)
//   [P8] netlify.toml sets Content-Type application/manifest+json on the manifest's served path —
//        Netlify does not map .webmanifest and served it as application/octet-stream (live, db9c5b2)
//
// Run: node scripts/pwa-install-smoke.mjs

import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const html = readFileSync(path.join(root, 'tandem.html'), 'utf8');
const head = html.slice(0, html.indexOf('</head>'));
const fails = [];
const ok = (cond, msg) => { if (!cond) fails.push(msg); };

// Site layout as deployed: tandem.html -> /index.html, public/ -> /public/ (netlify.toml).
const SITE = 'https://site.invalid/';
const toRepo = (url) => {
  const u = new URL(url);
  if (u.origin !== new URL(SITE).origin) return null;
  return path.join(root, decodeURIComponent(u.pathname.replace(/^\//, '')));
};
const attr = (tag, name) => (tag.match(new RegExp(`\\b${name}\\s*=\\s*"([^"]*)"`, 'i')) || [])[1];
const tags = (re) => [...head.matchAll(re)].map((m) => m[0]);

// [P1]
const manifestTag = tags(/<link\b[^>]*rel\s*=\s*"manifest"[^>]*>/gi)[0];
ok(manifestTag, '[P1] no <link rel="manifest"> in <head>');
const manifestUrl = manifestTag ? new URL(attr(manifestTag, 'href'), SITE).href : null;
const manifestPath = manifestUrl && toRepo(manifestUrl);
ok(manifestPath && existsSync(manifestPath), `[P1] manifest href does not resolve to a repo file (${manifestUrl})`);

// [P2]
const meta = (name) => attr(tags(new RegExp(`<meta\\b[^>]*name\\s*=\\s*"${name}"[^>]*>`, 'gi'))[0] || '', 'content');
ok(meta('apple-mobile-web-app-capable') === 'yes', '[P2] apple-mobile-web-app-capable is not "yes"');
const touchTag = tags(/<link\b[^>]*rel\s*=\s*"apple-touch-icon"[^>]*>/gi)[0];
ok(touchTag, '[P2] no <link rel="apple-touch-icon">');
const touchPath = touchTag && toRepo(new URL(attr(touchTag, 'href'), SITE).href);
ok(touchPath && existsSync(touchPath), '[P2] apple-touch-icon href does not resolve to a repo file');

// PNG header: width/height at bytes 16-23, colour type at byte 25 (2 = RGB, 6 = RGBA).
function png(file) {
  const b = readFileSync(file);
  if (b.toString('latin1', 1, 4) !== 'PNG') return null;
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20), colourType: b[25] };
}
if (touchPath && existsSync(touchPath)) {
  const p = png(touchPath);
  ok(p && p.w === p.h && p.w >= 180, `[P2] apple-touch-icon must be a square PNG >= 180px (got ${p && `${p.w}x${p.h}`})`);
  ok(p && p.colourType === 2, '[P2] apple-touch-icon must be opaque RGB (iOS renders transparency black)');
}

// [P3]-[P5]
if (manifestPath && existsSync(manifestPath)) {
  let m;
  try { m = JSON.parse(readFileSync(manifestPath, 'utf8')); } catch (e) { fails.push(`[P3] manifest is not valid JSON: ${e.message}`); }
  if (m) {
    ok(['standalone', 'fullscreen'].includes(m.display), `[P3] manifest display is ${JSON.stringify(m.display)}, not standalone`);
    ok(m.name || m.short_name, '[P3] manifest has no name');

    const scope = new URL(m.scope ?? './', manifestUrl).href;
    const start = new URL(m.start_url ?? SITE, manifestUrl).href;
    ok(start.startsWith(scope), `[P4] start_url ${start} is outside scope ${scope}`);
    ok(SITE.startsWith(scope), `[P4] scope ${scope} does not contain the app root ${SITE}`);

    const icons = Array.isArray(m.icons) ? m.icons : [];
    ok(icons.some((i) => (i.purpose ?? 'any').split(/\s+/).includes('any') && i.sizes === '512x512'), '[P5] no 512x512 "any" icon');
    ok(icons.some((i) => (i.purpose ?? '').split(/\s+/).includes('maskable')), '[P5] no maskable icon');
    for (const icon of icons) {
      const file = toRepo(new URL(icon.src, manifestUrl).href);
      if (!file || !existsSync(file)) { fails.push(`[P5] icon ${icon.src} does not resolve to a repo file`); continue; }
      const p = png(file);
      const [w, h] = String(icon.sizes).split('x').map(Number);
      ok(p && p.w === w && p.h === h, `[P5] icon ${icon.src} declares ${icon.sizes} but is ${p ? `${p.w}x${p.h}` : 'not a PNG'}`);
      ok(p && p.colourType === 2, `[P5] icon ${icon.src} is not opaque RGB`);
    }
  }
}

// [P6]
const toml = readFileSync(path.join(root, 'netlify.toml'), 'utf8');
const publish = (toml.match(/^\s*publish\s*=\s*"([^"]+)"/m) || [])[1];
const command = (toml.match(/^\s*command\s*=\s*"((?:[^"\\]|\\.)*)"/m) || [])[1] || '';
ok(publish && new RegExp(`cp -r public ${publish}/`).test(command), `[P6] netlify build does not copy public/ into the publish dir "${publish}"`);

// [P7]
const barStyle = meta('apple-mobile-web-app-status-bar-style');
const coverFit = /viewport-fit\s*=\s*cover/.test(meta('viewport') || '');
ok(!(barStyle === 'black-translucent' && !coverFit), '[P7] black-translucent status bar without viewport-fit=cover draws over every view');

// [P8]
const servedManifest = manifestUrl ? new URL(manifestUrl).pathname : null;
const headerBlocks = toml.split(/^\s*\[\[headers\]\]\s*$/m).slice(1);
const manifestBlock = headerBlocks.find((b) => (b.match(/^\s*for\s*=\s*"([^"]+)"/m) || [])[1] === servedManifest);
ok(manifestBlock && /^\s*Content-Type\s*=\s*"application\/manifest\+json"/m.test(manifestBlock),
  `[P8] netlify.toml has no Content-Type = "application/manifest+json" header for ${servedManifest}`);

if (fails.length) {
  console.error(`pwa-install-smoke: ${fails.length} FAILURE(S)`);
  for (const f of fails) console.error('  ' + f);
  process.exit(1);
}
console.log('pwa-install-smoke: OK — manifest, iOS tags, icons (sizes + opacity), scope, and deploy path all hold');
