import Packager from '@packager/packager/packager';
import findInvalidTab from '../../src/p4/invalid-settings';

const withOptions = (change) => {
  const options = Packager.DEFAULT_OPTIONS();
  change(options);
  return options;
};

test('default settings are valid for every format', () => {
  for (const target of ['html', 'zip', 'electron-win32', 'webview-mac']) {
    expect(findInvalidTab(withOptions((o) => { o.target = target; }), true)).toBe(null);
  }
});

test('names the tab with the problem', () => {
  expect(findInvalidTab(withOptions((o) => { o.framerate = null; }), false)).toBe('playing');
  expect(findInvalidTab(withOptions((o) => { o.stageWidth = 0; }), false)).toBe('playing');
  expect(findInvalidTab(withOptions((o) => { o.cursor.type = 'custom'; o.cursor.center.x = -1; }), false)).toBe('controls');
  expect(findInvalidTab(withOptions((o) => { o.cloudVariables.cloudHost = 'example.com'; }), true)).toBe('cloud');
  expect(findInvalidTab(withOptions((o) => { o.target = 'zip'; o.app.version = ''; }), false)).toBe(null);
  expect(findInvalidTab(withOptions((o) => { o.target = 'nwjs-mac'; o.app.version = '1'; }), false)).toBe('app');
});

test('the server only matters when it is used', () => {
  const change = (o) => { o.cloudVariables.cloudHost = ''; };
  expect(findInvalidTab(withOptions(change), false)).toBe(null);
  expect(findInvalidTab(withOptions((o) => { change(o); o.cloudVariables.mode = 'local'; }), true)).toBe(null);
});
