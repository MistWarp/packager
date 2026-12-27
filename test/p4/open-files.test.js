import {isMistWarpFile, isProjectFile, sortFiles} from '../../src/p4/open-files';

const files = (...names) => names.map((name) => ({name}));

test('project and MistWarp files are recognized', () => {
  expect(['a.sb', 'a.SB2', 'a.sb3', 'a.mwp'].every(isProjectFile)).toBe(true);
  expect(['a.html', 'a.zip', 'sb3', 'a.sb4', 'a.mwp.txt'].some(isProjectFile)).toBe(false);
  expect(isMistWarpFile('Game.MWP')).toBe(true);
  expect(isMistWarpFile('Game.sb3')).toBe(false);
});

test('files are sorted by what can be done with them', () => {
  const action = (names, options) => sortFiles(files(...names), options).action;
  expect(action(['a.mwp'])).toBe('package');
  expect(action(['a.sb3', 'readme.txt'])).toBe('package');
  expect(action(['a.sb3', 'b.sb3'])).toBe('too-many');
  expect(action(['a.html'])).toBe('unpackage');
  expect(action(['a.zip', 'b.htm', 'c.sb3'])).toBe('unpackage');
  expect(action(['a.json'])).toBe('unknown');
  expect(action(['a.json'], {acceptSettings: true})).toBe('settings');
  expect(action(['a.txt'])).toBe('unknown');
  expect(action([])).toBe('unknown');
});

test('files that cannot be unpackaged are left out', () => {
  expect(sortFiles(files('a.zip', 'notes.txt', 'b.sb3')).files.map(({name}) => name)).toEqual(['a.zip', 'b.sb3']);
});
