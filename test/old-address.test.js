import {onRequest} from '../functions/_middleware';

global.Response = {redirect: (location, status) => ({location, status})};

const open = url => onRequest({next: () => 'page', request: {url}});

test('old addresses open the packager on mistwarp.org', () => {
  expect(open('https://packager.warp.mistium.com/?project_url=a%20b'))
    .toEqual({location: 'https://mistwarp.org/package/?project_url=a%20b', status: 302});
  expect(open('https://packager.mistwarp.org/').location).toBe('https://mistwarp.org/package/');
});

test('previews keep working', () => {
  expect(open('https://some-branch.packager.pages.dev/')).toBe('page');
});
