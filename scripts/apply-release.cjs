'use strict';
// Applies a release spec from .release/<version>.json to the working tree.
// Used by .github/workflows/release-publish.yml because app.js is too large
// to edit through the GitHub file API from outside the repository.
const fs = require('node:fs');
const path = require('node:path');
const NL = String.fromCharCode(10);
const root = path.resolve(__dirname, '..');
const specPath = process.argv[2];
if (!specPath) { console.error('Usage: node scripts/apply-release.cjs .release/<version>.json'); process.exit(1); }
const spec = JSON.parse(fs.readFileSync(path.join(root, specPath), 'utf8'));
const version = spec.version, build = spec.build, date = spec.date;
const digits = s => /^[0-9]+$/.test(s);
if (typeof version !== 'string' || version.split('.').length !== 3 || !version.split('.').every(digits)) throw new Error('Bad version: ' + version);
if (!Number.isSafeInteger(build)) throw new Error('Bad build: ' + build);
if (typeof date !== 'string' || !/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(date)) throw new Error('Bad date: ' + date);
if (!spec.title || !Array.isArray(spec.notes) || spec.notes.length !== 3) throw new Error('Spec needs a title and exactly 3 notes');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const write = (f, s) => fs.writeFileSync(path.join(root, f), s);
const Q = String.fromCharCode(34);

// 1. version.json
const current = JSON.parse(read('version.json'));
const prevVersion = current.version;
write('version.json', JSON.stringify({ build, version }) + NL);

// 2. app.js: build and version constants
let app = read('app.js');
if (app.includes('const NX_BUILD = ' + build + ';')) {
  console.log('app.js already at build ' + build);
} else {
  if (!app.includes('const NX_BUILD = ' + current.build + ';')) throw new Error('app.js NX_BUILD does not match version.json');
  if (!app.includes('const NX_VERSION = ' + Q + prevVersion + Q + ';')) throw new Error('app.js NX_VERSION does not match version.json');
  app = app.replace('const NX_BUILD = ' + current.build + ';', 'const NX_BUILD = ' + build + ';');
  app = app.replace('const NX_VERSION = ' + Q + prevVersion + Q + ';', 'const NX_VERSION = ' + Q + version + Q + ';');
  write('app.js', app);
}

// 3. changelog.js: new history entry and release day
let log = read('changelog.js');
if (!log.includes('[' + Q + version + Q + ',')) {
  const marker = 'const NX_CHANGELOG = [' + NL;
  if (!log.includes(marker)) throw new Error('NX_CHANGELOG marker missing');
  const entry = ' [' + Q + version + Q + ',' + Q + spec.title + Q + ',[' + NL + spec.notes.map(n => '  ' + JSON.stringify(n)).join(',' + NL) + NL + ' ]],' + NL;
  log = log.replace(marker, marker + entry);
}
if (!log.includes(Q + version + Q + ':' + Q + date + Q)) {
  const daysMarker = 'const NX_RELEASE_DAYS = {' + NL;
  if (!log.includes(daysMarker)) throw new Error('NX_RELEASE_DAYS marker missing');
  log = log.replace(daysMarker, daysMarker + ' ' + Q + version + Q + ':' + Q + date + Q + ',' + NL);
}
write('changelog.js', log);

// 4. index.html: bump every old release cache tag; refresh join dialog script too
let html = read('index.html');
html = html.split('?v=' + prevVersion + Q).join('?v=' + version + Q);
if (spec.alsoRefresh) for (const item of spec.alsoRefresh) {
  const file = item[0], from = item[1];
  const tag = file + '?v=' + from + Q;
  if (html.includes(tag)) html = html.split(tag).join(file + '?v=' + version + Q);
}
write('index.html', html);

// 5. tests/release-check.cjs: make the date and latest-batch checks follow version.json
let check = read('tests/release-check.cjs');
check = check.split(NL).map(line => {
  if (line.indexOf('changelog.includes') >= 0 && line.indexOf('version.version') >= 0) {
    return "{const rest=changelog.slice(changelog.indexOf('const NX_RELEASE_DAYS')).split(JSON.stringify(version.version)+':')[1]||'';const day=rest.trim().slice(1,11);assert.ok(day.length===10&&day.slice(4,5)==='-'&&day.slice(7,8)==='-'&&!isNaN(Date.parse(day)));}";
  }
  if (line.indexOf('assert.deepEqual(batch(rows,version.version)') >= 0) {
    return "assert.deepEqual(batch(rows,version.version).map(r=>r[0]),[version.version]);";
  }
  return line;
}).join(NL);
write('tests/release-check.cjs', check);

// 6. remove the trigger spec so it does not retrigger
fs.rmSync(path.join(root, specPath), { force: true });
console.log('Applied release ' + version + ' (build ' + build + ').');
