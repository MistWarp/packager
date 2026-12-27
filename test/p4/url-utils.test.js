import {parseProjectLink, extractProjectId, getTitleFromURL, isValidURL} from '../../src/p4/url-utils';

test('extractProjectId', () => {
  expect(extractProjectId('https://scratch.mit.edu/projects/104')).toBe('104');
});

test('getTitleFromURL', () => {
  expect(getTitleFromURL('https://example.github.io/path/Mario.sb3')).toBe('Mario');
  expect(getTitleFromURL('https://example.github.io/path/Mario.sb')).toBe('Mario');
  expect(getTitleFromURL('https://example.github.io/path/Mario.sb2')).toBe('Mario');
});

test('isValidURL', () => {
  expect(isValidURL('https://example.github.io')).toBe(true);
  expect(isValidURL('file:///etc/passwd')).toBe(false);
  expect(isValidURL('ihuwergji')).toBe(false);
});

test('parseProjectLink', () => {
  const id = {type: 'id', value: '104'};
  expect(parseProjectLink('104')).toEqual(id);
  expect(parseProjectLink(' #104 ')).toEqual(id);
  expect(parseProjectLink('https://scratch.mit.edu/projects/104/editor')).toEqual(id);
  expect(parseProjectLink('scratch.mit.edu/projects/104')).toEqual(id);
  expect(parseProjectLink('https://scratch.mit.edu/users/104').type).toBe('invalid');
  expect(parseProjectLink('https://mistwarp.org/project/abc').type).toBe('mistwarp');
  expect(parseProjectLink('https://example.com/a.sb3')).toEqual({type: 'url', value: 'https://example.com/a.sb3'});
  expect(parseProjectLink('https://notmistwarp.org/project/abc').type).toBe('url');
  // eslint-disable-next-line no-script-url
  expect(parseProjectLink('javascript:alert(1)').type).toBe('invalid');
  expect(parseProjectLink('').type).toBe('invalid');
});
