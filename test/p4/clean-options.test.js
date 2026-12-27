import Packager from '@packager/packager/packager';
import cleanOptions from '../../src/p4/clean-options';

test('settings the page can save are kept', () => {
  const options = Packager.DEFAULT_OPTIONS();
  options.appearance.background = '#A1b2C3';
  options.cursor.type = 'none';
  options.cloudVariables.mode = '';
  options.custom.css = 'body { color: red; }';
  const expected = JSON.stringify(options);
  expect(JSON.stringify(cleanOptions(options, Packager.DEFAULT_OPTIONS()))).toBe(expected);
});

test('values that would add code or addresses to the page go back to the default', () => {
  const options = Packager.DEFAULT_OPTIONS();
  options.appearance.background = 'url(https://example.com/a.png)';
  options.appearance.accent = 'red}</style><script>alert(1)</script>';
  options.monitors.listColor = '#fff;}';
  options.cursor.type = 'url(https://example.com/a.png)';
  options.app.windowMode = 'other';
  expect(cleanOptions(options, Packager.DEFAULT_OPTIONS())).toEqual(Packager.DEFAULT_OPTIONS());
});
