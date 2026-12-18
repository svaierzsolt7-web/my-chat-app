'use strict';
// Applies a release spec from .release/<version>.json to the working tree.
// Used by .github/workflows/release-publish.yml because app.js is too large
// to edit through the GitHub file API from outside the repository.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const specPath = process.argv[2];
if (!specPath) { console.error('Usage: node scripts/apply-release.cjs .release/<version>.json'); process.exit(1); }
const spec = JSON.parse(fs.readFileSync(path.join(root, specPath), 'utf8'));
const { version, build, date } = spec;
if (!/^\d+\.\d+\.\d+$/.test(version)) throw new Error('Bad version: ' + version);
if (!Number.isSafeInteger(build)) throw new Error('Bad build: ' + build);
if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('Bad date: ' + date);
if (!spec.title || !Array.isArray(spec.notes) || spec.notes.length !== 3) throw new Error('Spec needs a title and exactly 3 notes');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const write = (f, s) => fs.writeFileSync(path.join(root, f), s);

// 1. version.json
const current = JSON.parse(read('version.json'));
const prevVersion = current.version;
write('version.json', JSON.stringify({ build, version }) + '\n');

// 2. app.js: build and version constants
let app = read('app.js');
if (app.includes('const NX_BUILD = ' + build + ';')) {
  console.log('app.js already at build ' + build);
} else {
  if (!app.includes('const NX_BUILD = ' + current.build + ';')) throw new Error('app.js NX_BUILD does not match version.json');
  if (!app.includes('const NX_VERSION = "' + prevVersion + '";')) throw new Error('app.js NX_VERSION does not match version.json');
  app = app.replace('const NX_BUILD = ' + current.build + ';', 'const NX_BUILD = ' + build + ';');
  app = app.replace('const NX_VERSION = "' + prevVersion + '";', 'const NX_VERSION = "' + version + '";');
  write('app.js', app);
}

// 3. changelog.js: new history entry, release day, overview batch
let log = read('changelog.js');
if (!log.includes('["' + version + '",')) {
  const marker = 'const NX_CHANGELOG = [\n';
  if (!log.includes(marker)) throw new Error('NX_CHANGELOG marker missing');
  const entry = ' ["' + version + '","' + spec.title + '",[\n' + spec.notes.map(n => '  ' + JSON.stringify(n)).join(',\n') + '\n ]],\n';
  log = log.replace(marker, marker + entry);
}
if (!log.includes('"' + version + '":"' + date + '"')) {
  const daysMarker = 'const NX_RELEASE_DAYS = {\n';
  if (!log.includes(daysMarker)) throw new Error('NX_RELEASE_DAYS marker missing');
  log = log.replace(daysMarker, daysMarker + ' "' + version + '":"' + date + '",\n');
}
write('changelog.js', log);

// 4. index.html: bump every old release cache tag; refresh join dialog script too
let html = read('index.html');
html = html.split('?v=' + prevVersion + '"').join('?v=' + version + '"');
if (spec.alsoRefresh) for (const item of spec.alsoRefresh) {
  const [file, from] = item; // e.g. ["community-tools.js", "19.1.2"]
  const tag = file + '?v=' + from + '"';
  if (html.includes(tag)) html = html.split(tag).join(file + '?v=' + version + '"');
}
write('index.html', html);

// 5. tests/release-check.cjs: new expected date and latest batch
let check = read('tests/release-check.cjs');
check = check.replace(/assert\.ok\(changelog\.includes\('"'\+version\.version\+'":"\d{4}-\d{2}-\d{2}"'"'\)\);/, "assert.ok(changelog.includes('\"'+version.version+'\":\"" + date + "\"'));");
check = check.replace(/assert\.deepEqual\(batch\(rows,version\.version\)\.map\(r=>r\[0\]\),\['[^']+'\]\);/, "assert.deepEqual(batch(rows,version.version).map(r=>r[0]),['" + version + "']);");
write('tests/release-check.cjs', check);

// 6. remove the trigger spec so it does not retrigger
fs.rmSync(path.join(root, specPath), { force: true });
console.log('Applied release ' + version + ' (build ' + build + ').');
