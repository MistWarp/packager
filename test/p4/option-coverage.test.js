import fs from 'fs';
import path from 'path';
import Packager from '@packager/packager/packager';
import {MAIN_FORMATS, OTHER_FORMATS} from '../../src/p4/formats';
import strings from '../../src/locales/en.json';

const folder = path.join(__dirname, '../../src/p4');
const read = (name) => fs.readFileSync(path.join(folder, name), 'utf8');
const pages = fs.readdirSync(folder).filter((name) => name.endsWith('.svelte')).map(read).join('\n');
const main = read('PackagerOptions.svelte');

const isGroup = (value) => value && typeof value === 'object' && !Array.isArray(value) && Object.keys(value).length;
const getPaths = (object, prefix = '') => Object.entries(object).flatMap(([key, value]) => (
  isGroup(value) ? getPaths(value, `${prefix}${key}.`) : [`${prefix}${key}`]
));

// Set by the page itself, never by a person.
const AUTOMATIC = ['csp', 'cloudVariables.projectId'];
// Files live in their own stores.
const RENAMED = {'loadingScreen.image': '$loadingScreenImage', 'cursor.custom': '$cursorIcon', 'app.icon': '{$icon}'};
const paths = getPaths(Packager.DEFAULT_OPTIONS()).filter((name) => !AUTOMATIC.includes(name));

test.each(paths)('%s can be changed on the page', (name) => {
  expect(pages).toContain(RENAMED[name] || `$options.${name}`);
});

test.each(paths)('%s can be reset', (name) => {
  const resets = Array.from(main.matchAll(/'([\w.]+)'/g), (match) => match[1]);
  const parts = name.split('.');
  const isReset = parts.some((_, index) => resets.includes(parts.slice(0, index + 1).join('.')));
  // The name, icon and format sit above the tabs and are part of "Reset all settings".
  expect(isReset || ['app.icon', 'app.windowTitle', 'target'].includes(name)).toBe(true);
});

test('every format the packager makes can be chosen', () => {
  expect([...MAIN_FORMATS, ...OTHER_FORMATS].map(({target}) => target).sort()).toEqual([
    'html', 'zip', 'zip-one-asset', 'webview-mac',
    'electron-win32', 'electron-win64', 'electron-win-arm', 'electron-mac',
    'electron-linux64', 'electron-linux-arm32', 'electron-linux-arm64',
    'nwjs-win32', 'nwjs-win64', 'nwjs-mac', 'nwjs-linux-x64'
  ].sort());
});

test('every message on the page exists', () => {
  const keys = Array.from(
    (pages + fs.readdirSync(folder).filter((name) => name.endsWith('.js')).map(read).join('\n'))
      .matchAll(/(?:\$_|_\.translate)\('([\w-]+)\.([\w-]+)'\)/g),
    ([, section, name]) => [section, name]
  );
  expect(keys.length).toBeGreaterThan(100);
  expect(keys.filter(([section, name]) => !(strings[section] && strings[section][name]))).toEqual([]);
});
